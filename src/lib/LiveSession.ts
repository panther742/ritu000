/**
 * LiveSession manages client-side communication with Ritu's Sovereign Brain,
 * orchestrating mic audio capture (AudioStreamer), audio output playback (AudioPlayer),
 * Web Speech STT/TTS, and function tool execution (ToolManager) with zero external API dependencies.
 */

import { AudioPlayer } from './AudioPlayer';
import { AudioStreamer } from './AudioStreamer';
import { MemoryManager } from './MemoryManager';
import { ToolManager } from './ToolManager';
import {
  runRituSovereignBrain,
  generateSovereignToolConfirmation,
} from '../brain/RituSovereignBrain';
import {
  AudioLevels,
  ConversationMessage,
  ConversationState,
  ReminderItem,
  RituState,
  ToolCallAction,
  TranscriptEntry,
  VoiceName,
  WeatherCardData,
} from '../types';

export class LiveSession {
  private ws: WebSocket | null = null;
  private streamer: AudioStreamer;
  private player: AudioPlayer;
  private toolManager: ToolManager;

  private state: RituState = 'disconnected';
  private conversationState: ConversationState = 'DISCONNECTED';
  private selectedVoice: VoiceName = 'RituCute15';
  private activeHtmlAudio: HTMLAudioElement | null = null;
  private activeToolAction: ToolCallAction | null = null;
  private reminders: ReminderItem[] = [];
  private latestWeather: WeatherCardData | null = null;
  private transcripts: TranscriptEntry[] = [];
  private conversationHistory: ConversationMessage[] = [];
  private currentRituMessageId: string | null = null;
  private currentPendingUserText: string = '';
  private speechRecognition: any = null;
  private errorMessage: string | null = null;
  private isMicAvailable: boolean = true;
  private httpVoiceSessionActive: boolean = false;

  // Callbacks for React state synchronization
  private onStateChange?: (state: RituState) => void;
  private onConversationChange?: (messages: ConversationMessage[], convState: ConversationState) => void;
  private onLevelsChange?: (levels: AudioLevels) => void;
  private onToolActionChange?: (action: ToolCallAction | null) => void;
  private onRemindersChange?: (reminders: ReminderItem[]) => void;
  private onWeatherChange?: (weather: WeatherCardData | null) => void;
  private onErrorChange?: (msg: string | null) => void;
  private onTranscriptsChange?: (transcripts: TranscriptEntry[]) => void;
  private onMicStatusChange?: (isAvailable: boolean) => void;

  private animFrameId: number | null = null;

  constructor(options?: {
    voice?: VoiceName;
    onStateChange?: (state: RituState) => void;
    onConversationChange?: (messages: ConversationMessage[], convState: ConversationState) => void;
    onLevelsChange?: (levels: AudioLevels) => void;
    onToolActionChange?: (action: ToolCallAction | null) => void;
    onRemindersChange?: (reminders: ReminderItem[]) => void;
    onWeatherChange?: (weather: WeatherCardData | null) => void;
    onErrorChange?: (msg: string | null) => void;
    onTranscriptsChange?: (transcripts: TranscriptEntry[]) => void;
    onMicStatusChange?: (isAvailable: boolean) => void;
  }) {
    if (options?.voice) this.selectedVoice = options.voice;
    this.onStateChange = options?.onStateChange;
    this.onConversationChange = options?.onConversationChange;
    this.onLevelsChange = options?.onLevelsChange;
    this.onToolActionChange = options?.onToolActionChange;
    this.onRemindersChange = options?.onRemindersChange;
    this.onWeatherChange = options?.onWeatherChange;
    this.onErrorChange = options?.onErrorChange;
    this.onTranscriptsChange = options?.onTranscriptsChange;
    this.onMicStatusChange = options?.onMicStatusChange;

    // Audio Streamer (Input)
    this.streamer = new AudioStreamer({
      onData: (base64Pcm) => {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(
            JSON.stringify({
              type: 'audio',
              data: base64Pcm,
            })
          );
        }
      },
      onSpeechStart: () => {
        if (this.state === 'listening') {
          this.updateState('user_speaking');
          this.updateConversationState('USER_SPEAKING');
        }
      },
      onSpeechEnd: () => {
        if (this.state === 'user_speaking') {
          this.finalizeSpokenUserTurn();
          this.updateState('thinking');
          this.updateConversationState('THINKING');
        }
      },
      onBargeIn: () => {
        console.log('[Ritu LiveSession] User barge-in interruption detected');
        this.player.stopAll();
        this.stopSpeaking();
        this.streamer.setSpeakingMode(false);
        this.markRituInterrupted();
        this.updateState('user_speaking');
        this.updateConversationState('USER_SPEAKING');

        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify({ type: 'interrupt' }));
        }
      },
    });

    // Audio Player (Output)
    this.player = new AudioPlayer({
      onPlaybackStateChange: (isPlaying) => {
        if (isPlaying) {
          this.streamer.setSpeakingMode(true);
          if (this.state !== 'disconnected' && this.state !== 'error') {
            this.updateState('speaking');
            this.updateConversationState('RITU_SPEAKING');
          }
        }
      },
      onPlaybackComplete: () => {
        this.streamer.setSpeakingMode(false);
        this.finalizeRituTurn();
        if ((this.ws && this.ws.readyState === WebSocket.OPEN) || this.httpVoiceSessionActive) {
          this.updateState('listening');
          this.updateConversationState('RESPONSE_COMPLETE');
          setTimeout(() => {
            if (this.state === 'listening') {
              this.updateConversationState('LISTENING');
            }
          }, 600);
        } else {
          this.updateState('disconnected');
          this.updateConversationState('DISCONNECTED');
        }
      },
    });

    // Tool Manager
    this.toolManager = new ToolManager({
      onAction: (action) => {
        this.activeToolAction = action;
        if (this.onToolActionChange) this.onToolActionChange(action);

        // Attach action summary to current active Ritu message if speaking/thinking
        if (action?.displaySummary && this.currentRituMessageId) {
          this.attachToolSummaryToRituMessage(this.currentRituMessageId, action.displaySummary);
        }
      },
      onReminderAdded: (reminder) => {
        this.reminders = [reminder, ...this.reminders];
        if (this.onRemindersChange) this.onRemindersChange(this.reminders);
      },
      onWeatherFetched: (weather) => {
        this.latestWeather = weather;
        if (this.onWeatherChange) this.onWeatherChange(weather);
      },
    });

    this.initUserSpeechRecognition();
  }

  /**
   * Client-side Web Speech recognition to capture user's spoken words for the transcript panel
   */
  private initUserSpeechRecognition(): void {
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      this.speechRecognition = new SpeechRecognition();
      this.speechRecognition.continuous = true;
      this.speechRecognition.interimResults = true;
      // Use en-IN / hi-IN for natural Indian accented English, Hinglish, Hindi, and Gujarati phonetic captures
      this.speechRecognition.lang = 'en-IN';

      this.speechRecognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const piece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += piece;
          } else {
            interimTranscript += piece;
          }
        }
        if (interimTranscript.trim()) {
          this.currentPendingUserText = interimTranscript.trim();
        }
        if (finalTranscript.trim()) {
          const spokenText = finalTranscript.trim();
          this.currentPendingUserText = '';
          this.sendTextMessage(spokenText, true);
        }
      };

      this.speechRecognition.onend = () => {
        // Keep recognition alive continuously while session is active (Jarvis/Siri hands-free loop)
        if (
          this.httpVoiceSessionActive ||
          (this.ws && this.ws.readyState === WebSocket.OPEN) ||
          this.state === 'listening' ||
          this.state === 'user_speaking'
        ) {
          setTimeout(() => {
            if (this.state === 'listening' || this.state === 'user_speaking') {
              try {
                this.speechRecognition.start();
              } catch (_) {}
            }
          }, 150);
        }
      };

      this.speechRecognition.onerror = (err: any) => {
        // Ignore aborted errors
        if (err?.error !== 'no-speech' && err?.error !== 'aborted') {
          console.warn('[Ritu UserSTT] STT notice:', err?.error);
        }
      };
    } catch (e) {
      console.warn('[Ritu UserSTT] SpeechRecognition not initialized:', e);
    }
  }

  private startUserSTT(): void {
    if (!this.speechRecognition) return;
    try {
      this.speechRecognition.start();
    } catch (_) {}
  }

  private stopUserSTT(): void {
    if (!this.speechRecognition) return;
    try {
      this.speechRecognition.stop();
    } catch (_) {}
  }

  private finalizeSpokenUserTurn(): void {
    const text = this.currentPendingUserText.trim();
    if (text) {
      this.addUserMessage(text);
      this.currentPendingUserText = '';
    }
  }

  /**
   * Connect to Ritu's persistent Jarvis/Siri-style Voice Assistant session
   */
  public async connect(voice?: VoiceName, greetOnConnect: boolean = true): Promise<void> {
    if (this.state === 'connecting' || this.state === 'listening' || this.state === 'speaking' || this.state === 'user_speaking' || this.state === 'thinking') {
      return;
    }

    if (voice) this.selectedVoice = voice;
    this.errorMessage = null;
    if (this.onErrorChange) this.onErrorChange(null);

    // Pre-unlock WebAudio output right inside the user tap gesture so Ritu's voice plays immediately on Mobile & Desktop!
    try {
      await this.player.init();
    } catch {}

    this.updateState('connecting');
    this.updateConversationState('THINKING');

    // On Vercel Serverless (*.vercel.app), skip WebSocket timeout and enter instant Jarvis/Siri Voice Assistant Mode!
    const isServerlessHost =
      typeof window !== 'undefined' &&
      (window.location.hostname.endsWith('.vercel.app') || window.location.protocol === 'file:');

    if (isServerlessHost) {
      await this.activateHttpVoiceSession(greetOnConnect);
      return;
    }

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live?voice=${encodeURIComponent(this.selectedVoice)}`;

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = async () => {
        console.log('[Ritu LiveSession] WebSocket connection opened');
      };

      this.ws.onmessage = async (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.type === 'connected') {
            console.log('[Ritu LiveSession] Session initialized with voice:', msg.voice);
            try {
              await this.startAudioStream();
              this.isMicAvailable = true;
              if (this.onMicStatusChange) this.onMicStatusChange(true);
              this.startUserSTT();
            } catch (micErr: any) {
              console.warn('[Ritu LiveSession] Microphone not available, running in Text & Voice Output Mode:', micErr?.message || micErr);
              this.isMicAvailable = false;
              if (this.onMicStatusChange) this.onMicStatusChange(false);
            }
            this.updateState('listening');
            this.updateConversationState('LISTENING');
            this.startVisualizerLoop();
            if (greetOnConnect) {
              const wakeLine = 'Hey! Main Ritu hoon — bolo abhi kya kaam hai?';
              await this.streamCompletedRituMessage(wakeLine);
              this.addTranscript('ritu', wakeLine);
              this.speakTextResponse(wakeLine, () => {
                if (this.state !== 'disconnected' && this.state !== 'error') {
                  this.updateState('listening');
                  this.updateConversationState('LISTENING');
                  this.startUserSTT();
                }
              });
            }
          } else if (msg.type === 'audio' && msg.data) {
            // Received 24kHz PCM chunk from Ritu
            this.streamer.setSpeakingMode(true);
            if (this.state !== 'speaking') {
              this.updateState('speaking');
              this.updateConversationState('RITU_SPEAKING');
            }
            this.ensureActiveRituMessage();
            await this.player.playChunk(msg.data);
          } else if (msg.type === 'transcription' && msg.text) {
            if (msg.speaker === 'ritu' || !msg.speaker) {
              this.appendRituStreamingText(msg.text);
            } else if (msg.speaker === 'user') {
              this.addUserMessage(msg.text);
            }
            this.addTranscript(msg.speaker || 'ritu', msg.text);
          } else if (msg.type === 'sovereign_response' && msg.text) {
            await this.streamCompletedRituMessage(
              msg.text,
              undefined,
              msg.reasoningSteps,
              msg.suggestedFollowUps
            );
            this.addTranscript('ritu', msg.text);
            // If server streams 24kHz PCM `audio` chunks over WebSocket, AudioPlayer plays them directly!
            if (!msg.serverStreamsAudio) {
              this.speakTextResponse(
                msg.spokenText || msg.text,
                () => {
                  if (this.state !== 'disconnected' && this.state !== 'error') {
                    this.updateState('listening');
                    this.updateConversationState('LISTENING');
                  }
                }
              );
            }
          } else if (msg.type === 'turn_complete') {
            // Model finished generating turn
            this.player.notifyTurnComplete();
          } else if (msg.type === 'interrupted') {
            console.log('[Ritu LiveSession] Model acknowledged interruption');
            this.player.stopAll();
            this.stopSpeaking();
            this.streamer.setSpeakingMode(false);
            this.markRituInterrupted();
            this.updateState('listening');
            this.updateConversationState('LISTENING');
          } else if (msg.type === 'tool_call' && msg.functionCalls) {
            this.updateState('thinking');
            this.updateConversationState('THINKING');
            await this.handleToolCalls(msg.functionCalls);
          } else if (msg.type === 'error') {
            console.error('[Ritu LiveSession] Server error:', msg.message);
            this.setError(msg.message || 'Ritu session encountered an error');
            this.disconnect(true);
          }
        } catch (err: any) {
          console.error('[Ritu LiveSession] Message handle error:', err);
        }
      };

      this.ws.onerror = () => {
        console.log('[Ritu LiveSession] Switching seamlessly to Serverless HTTP + Kokoro-82M Neural Voice Session');
        if (!this.httpVoiceSessionActive) {
          this.activateHttpVoiceSession(greetOnConnect);
        }
      };

      this.ws.onclose = () => {
        if (this.state === 'connecting' && !this.httpVoiceSessionActive) {
          this.activateHttpVoiceSession(greetOnConnect);
          return;
        }
        console.log('[Ritu LiveSession] WebSocket closed');
        if (!this.httpVoiceSessionActive && this.state !== 'disconnected' && this.state !== 'error') {
          this.disconnect();
        }
      };
    } catch (err: any) {
      console.warn('[Ritu LiveSession] Falling back to Serverless HTTP Voice Session:', err?.message || err);
      await this.activateHttpVoiceSession(greetOnConnect);
    }
  }

  /**
   * Serverless Cloud Voice Mode (for Vercel Production):
   * Keeps the live Voice Orb active with mic visualizer + STT + `/api/command` + `/api/tts` Kokoro-82M neural voice!
   */
  private async activateHttpVoiceSession(greetOnConnect: boolean = true): Promise<void> {
    this.httpVoiceSessionActive = true;
    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onerror = null;
      this.ws.onclose = null;
      try {
        this.ws.close();
      } catch {}
      this.ws = null;
    }

    try {
      await this.startAudioStream();
      this.isMicAvailable = true;
      if (this.onMicStatusChange) this.onMicStatusChange(true);
      this.startUserSTT();
    } catch (micErr: any) {
      console.warn('[Ritu LiveSession] Mic unavailable in cloud session, text + neural voice output active:', micErr?.message || micErr);
      this.isMicAvailable = false;
      if (this.onMicStatusChange) this.onMicStatusChange(false);
    }

    this.updateState('listening');
    this.updateConversationState('LISTENING');
    this.startVisualizerLoop();

    // Jarvis/Siri instant voice wake-up greeting so user immediately knows Ritu is awake & listening!
    if (greetOnConnect) {
      const wakeLine = 'Hey! Main Ritu hoon — bolo abhi kya kaam hai?';
      await this.streamCompletedRituMessage(wakeLine);
      this.addTranscript('ritu', wakeLine);
      this.speakTextResponse(wakeLine, () => {
        if (this.httpVoiceSessionActive) {
          this.updateState('listening');
          this.updateConversationState('LISTENING');
          this.startUserSTT();
        }
      });
    }
  }

  /**
   * Disconnect the active voice session
   */
  public disconnect(preserveError = false): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    this.httpVoiceSessionActive = false;
    this.stopUserSTT();
    this.streamer.stop();
    this.player.stopAll();
    this.stopSpeaking();

    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onerror = null;
      this.ws.onclose = null;
      if (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING) {
        this.ws.close();
      }
      this.ws = null;
    }

    this.activeToolAction = null;
    if (this.onToolActionChange) this.onToolActionChange(null);

    this.finalizeRituTurn();

    if (!preserveError && this.state !== 'error') {
      this.updateState('disconnected');
      this.updateConversationState('DISCONNECTED');
    }
  }

  /**
   * Set voice personality
   */
  public setVoice(voice: VoiceName): void {
    this.selectedVoice = voice;
    if (this.state !== 'disconnected' && this.state !== 'error') {
      this.disconnect();
      setTimeout(() => {
        this.connect(voice);
      }, 300);
    }
  }

  public getState(): RituState {
    return this.state;
  }

  public getConversationState(): ConversationState {
    return this.conversationState;
  }

  public getConversationHistory(): ConversationMessage[] {
    return this.conversationHistory;
  }

  public clearConversation(): void {
    this.conversationHistory = [];
    this.currentRituMessageId = null;
    this.currentPendingUserText = '';
    this.notifyConversationChange();
  }

  /**
   * Execute tool directly (e.g., from quick UI command or security confirmation)
   */
  public async executeToolDirectly(name: string, args: Record<string, any>): Promise<any> {
    const callId = 'cmd_' + Date.now();
    return await this.toolManager.executeTool(name, args, callId);
  }

  public setConversationHistory(messages: ConversationMessage[]): void {
    this.conversationHistory = [...messages];
    this.currentRituMessageId = null;
    this.notifyConversationChange();
  }

  /**
   * Executes a typed or spoken message through Ritu's Sovereign Brain (Zero External API)
   * Shares exact same intent detection, MemoryManager, ToolManager, DesktopBridge, and feminine response logic.
   */
  public async sendTextMessage(
    text: string,
    shouldSpeak: boolean = false,
    attachedDocument?: { fileName: string; fileType: string; sizeBytes: number; content: string } | null
  ): Promise<void> {
    const cleanText = text.trim();
    if (!cleanText) return;

    const wasConnected =
      this.state === 'listening' ||
      this.state === 'user_speaking' ||
      this.state === 'speaking' ||
      this.state === 'thinking';

    const displayUserText = attachedDocument
      ? `📎 [${attachedDocument.fileName}]\n${cleanText}`
      : cleanText;

    // 1. Add user message to transcript and history
    this.addUserMessage(displayUserText);
    this.addTranscript('user', displayUserText);
    this.updateState('thinking');
    this.updateConversationState('THINKING');

    try {
      const memManager = MemoryManager.getInstance();
      const allMemories = await memManager.recall();
      const memoryPayload = allMemories.map((m) => ({
        key: m.key,
        value: m.value,
        category: m.category,
      }));

      let data: any = null;
      try {
        // 2. Call Sovereign Brain server API
        const res = await fetch('/api/command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: cleanText,
            history: this.conversationHistory.slice(-10),
            memories: memoryPayload,
            attachedDocument: attachedDocument || null,
          }),
        });
        if (res.ok) {
          data = await res.json();
        }
      } catch {
        // Offline / pure client fallback: run the exact same Sovereign Brain directly in browser!
        data = runRituSovereignBrain({
          message: cleanText,
          history: this.conversationHistory.slice(-10),
          memories: memoryPayload,
          attachedDocument: attachedDocument || null,
          enableTools: true,
        });
      }

      if (data?.learnedMemory?.key && data?.learnedMemory?.value) {
        await memManager.remember({
          key: data.learnedMemory.key,
          value: data.learnedMemory.value,
          category: data.learnedMemory.category || 'user_fact',
        });
      }

      let rituReply = '';
      let spokenSummary = '';
      let toolActionSummary: string | undefined = undefined;
      const reasoningSteps: string[] | undefined = data?.reasoningSteps;
      const suggestedFollowUps: string[] | undefined = data?.suggestedFollowUps;

      if (data?.requiresAction && data?.toolCall) {
        const toolCall = data.toolCall;
        const callId = toolCall.id || 'call_' + Date.now();

        const toolResult = await this.toolManager.executeTool(toolCall.name, toolCall.args || {}, callId);
        toolActionSummary = this.activeToolAction?.displaySummary;

        try {
          const respondRes = await fetch('/api/command/respond', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: cleanText,
              toolCall,
              toolResult,
            }),
          });
          const respondData = await respondRes.json();
          rituReply = respondData.reply;
          spokenSummary = respondData.spokenSummary || rituReply;
        } catch {
          rituReply = generateSovereignToolConfirmation(toolCall, toolResult);
          spokenSummary = rituReply;
        }
      } else {
        rituReply = data?.reply || 'Haan, samajh gayi!';
        spokenSummary = data?.spokenSummary || rituReply;
      }

      // 5. Stream Ritu's response smoothly like ChatGPT
      await this.streamCompletedRituMessage(
        rituReply,
        toolActionSummary,
        reasoningSteps,
        suggestedFollowUps
      );
      this.addTranscript('ritu', rituReply);

      // 6. Vocalize Ritu's response aloud if in Live Voice session or explicitly requested
      if (shouldSpeak || wasConnected) {
        this.startVisualizerLoop();
        this.speakTextResponse(
          spokenSummary,
          () => {
            if (wasConnected || this.httpVoiceSessionActive) {
              this.updateState('listening');
              this.updateConversationState('LISTENING');
              this.startUserSTT();
            } else {
              if (this.animFrameId !== null) {
                cancelAnimationFrame(this.animFrameId);
                this.animFrameId = null;
              }
              this.updateState('disconnected');
              this.updateConversationState('DISCONNECTED');
            }
          },
          data?.audioUrl
        );
      } else {
        this.updateState('disconnected');
        this.updateConversationState('DISCONNECTED');
      }
    } catch (err: any) {
      console.error('[Ritu Sovereign Session Error]', err);
      const errorMsg = 'Maaf kijiye, thoda issue aaya. Aap dobara puchiye, main turant solve kar deti hoon!';
      this.addCompletedRituMessage(errorMsg);
      this.addTranscript('ritu', errorMsg);

      if (wasConnected) {
        this.updateState('listening');
        this.updateConversationState('LISTENING');
      } else {
        this.updateState('disconnected');
        this.updateConversationState('DISCONNECTED');
      }
    }
  }

  /**
   * Smooth ChatGPT-style token streaming effect for rich readability
   */
  private async streamCompletedRituMessage(
    fullText: string,
    toolActionSummary?: string,
    reasoningSteps?: string[],
    suggestedFollowUps?: string[]
  ): Promise<void> {
    this.finalizeRituTurn();

    const msgId = 'msg_ritu_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const initialMsg: ConversationMessage = {
      id: msgId,
      sender: 'ritu',
      text: '',
      timestamp: Date.now(),
      isStreaming: true,
      status: 'speaking',
      toolActionSummary: toolActionSummary || this.activeToolAction?.displaySummary,
      reasoningSteps,
      suggestedFollowUps,
    };

    this.currentRituMessageId = msgId;
    this.conversationHistory = [...this.conversationHistory, initialMsg];
    this.notifyConversationChange();

    const tokens = fullText.split(/(\s+)/);
    const stepSize = Math.max(2, Math.ceil(tokens.length / 35));
    let built = '';

    for (let i = 0; i < tokens.length; i += stepSize) {
      built += tokens.slice(i, i + stepSize).join('');
      const currentBuilt = built;
      this.conversationHistory = this.conversationHistory.map((m) =>
        m.id === msgId ? { ...m, text: currentBuilt, isStreaming: i + stepSize < tokens.length } : m
      );
      this.notifyConversationChange();
      await new Promise((r) => setTimeout(r, 14));
    }

    this.currentRituMessageId = null;
    this.conversationHistory = this.conversationHistory.map((m) =>
      m.id === msgId
        ? { ...m, text: fullText, isStreaming: false, status: 'completed' }
        : m
    );
    this.notifyConversationChange();
  }

  /**
   * Adds an already completed Ritu message bubble with optional action badge
   */
  public addCompletedRituMessage(
    text: string,
    toolActionSummary?: string,
    reasoningSteps?: string[],
    suggestedFollowUps?: string[]
  ): void {
    this.finalizeRituTurn();

    const rituMsg: ConversationMessage = {
      id: 'msg_ritu_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      sender: 'ritu',
      text,
      timestamp: Date.now(),
      isStreaming: false,
      status: 'completed',
      toolActionSummary: toolActionSummary || this.activeToolAction?.displaySummary,
      reasoningSteps,
      suggestedFollowUps,
    };

    this.conversationHistory = [...this.conversationHistory, rituMsg];
    this.notifyConversationChange();
  }

  /**
   * Speaks a message on demand (used by ChatGPT-style Read Aloud button)
   */
  public speakMessageAloud(text: string): void {
    const clean = text
      .replace(/```[\s\S]*?```/g, ' Code block chat mein diya gaya hai. ')
      .replace(/[#*`>_~]/g, '')
      .trim();
    this.speakTextResponse(clean);
  }

  public stopSpeaking(): void {
    this.player.stopAll();
    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.pause();
        this.activeHtmlAudio.currentTime = 0;
      } catch {}
      this.activeHtmlAudio = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Speaks EVERY response through Ritu's 100% Local 24kHz ONNX Neural Voice Engine (`/api/tts`),
   * routed through AudioPlayer (Web Audio API + real AnalyserNode spectrum!) so the voice is
   * 100% IDENTICAL across every greeting, long explanation, code summary, and tool action!
   */
  private speakTextResponse(text: string, onEndCallback?: () => void, _unusedAudioUrl?: string): void {
    if (typeof window === 'undefined') {
      if (onEndCallback) onEndCallback();
      return;
    }

    this.stopSpeaking();

    const runNeuralVoice = async () => {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voice: this.selectedVoice || 'RituCute15',
          }),
        });

        if (!res.ok) {
          throw new Error(`TTS HTTP ${res.status}`);
        }

        const wavArrayBuffer = await res.arrayBuffer();
        if (wavArrayBuffer.byteLength <= 44) {
          throw new Error('Empty WAV buffer');
        }

        // Strip 44-byte WAV header and convert 24kHz PCM16 bytes to Base64 for gapless AudioPlayer + real waveform spectrum!
        const pcmBytes = new Uint8Array(wavArrayBuffer, 44);
        let binary = '';
        const chunkStep = 8192;
        for (let i = 0; i < pcmBytes.length; i += chunkStep) {
          binary += String.fromCharCode.apply(
            null,
            Array.from(pcmBytes.subarray(i, Math.min(i + chunkStep, pcmBytes.length)))
          );
        }
        const base64Pcm = btoa(binary);

        this.updateState('speaking');
        this.updateConversationState('RITU_SPEAKING');
        this.streamer.setSpeakingMode(true);

        const durationMs = Math.max(400, (pcmBytes.length / 2 / 24000) * 1000);
        await this.player.playChunk(base64Pcm);
        this.player.notifyTurnComplete();

        setTimeout(() => {
          this.streamer.setSpeakingMode(false);
          if (onEndCallback) onEndCallback();
        }, durationMs + 120);
      } catch (err) {
        console.warn('[Ritu Neural Voice] Falling back to offline WebSpeech:', err);
        this.speakViaWebSpeech(text, onEndCallback);
      }
    };

    runNeuralVoice();
  }

  private speakViaWebSpeech(text: string, onEndCallback?: () => void): void {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      if (onEndCallback) onEndCallback();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const cleanSpeech = text
        .replace(/```[\s\S]*?```/g, ' Maine pura code chat mein likh diya hai. ')
        .replace(/https?:\/\/\S+/g, ' link ')
        .replace(/\p{Extended_Pictographic}/gu, ' ')
        .replace(/[\uFE00-\uFE0F\u200D\u2600-\u27BF\u2300-\u23FF\u2B00-\u2BFF]/g, ' ')
        .replace(/[*#_`~>|•«»"“”‘’]/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleanSpeech);

      // Voice persona pitch & rate tuning — RituCute15 = sweet, bright 15-year-old girl voice!
      if (this.selectedVoice === 'RituCute15') {
        utterance.pitch = 1.42; // Sweet, bright 15yo girl pitch
        utterance.rate = 1.12;  // Youthful, lively teen speaking cadence
      } else if (this.selectedVoice === 'Kore') {
        utterance.pitch = 1.28;
        utterance.rate = 1.1;
      } else if (this.selectedVoice === 'Zephyr') {
        utterance.pitch = 1.24;
        utterance.rate = 1.08;
      } else if (this.selectedVoice === 'Aoede') {
        utterance.pitch = 1.2;
        utterance.rate = 1.05;
      } else {
        utterance.pitch = 0.95;
        utterance.rate = 1.02;
      }

      const voices = window.speechSynthesis.getVoices();
      const isMalePersona = ['Puck', 'Charon', 'Fenrir'].includes(this.selectedVoice);

      // Rank Indian Hindi/English sweet feminine neural voices highest (Swara, Neerja, Heera, Google हिन्दी, Samantha, Aria, Zira)
      const scoredVoices = voices.map((v) => {
        const name = v.name.toLowerCase();
        const lang = v.lang.toLowerCase();
        let score = 0;

        if (!isMalePersona) {
          if (name.includes('swara') || name.includes('neerja') || name.includes('heera')) score += 50;
          if (name.includes('google हिन्दी') || (name.includes('google') && lang.startsWith('hi'))) score += 45;
          if (lang === 'hi-in' || lang === 'en-in') score += 30;
          if (name.includes('aria') || name.includes('jenny') || name.includes('samantha') || name.includes('zira') || name.includes('female')) score += 20;
          if (name.includes('natural') || name.includes('online')) score += 15;
          if (name.includes('male') || name.includes('david') || name.includes('ravi') || name.includes('prabhat') || name.includes('madhur')) score -= 60;
        } else {
          if (name.includes('prabhat') || name.includes('madhur') || name.includes('ravi') || name.includes('david') || name.includes('male')) score += 40;
          if (lang === 'hi-in' || lang === 'en-in') score += 20;
        }
        return { voice: v, score };
      });

      scoredVoices.sort((a, b) => b.score - a.score);
      if (scoredVoices.length > 0 && scoredVoices[0].score > 0) {
        utterance.voice = scoredVoices[0].voice;
      }

      this.updateState('speaking');
      this.updateConversationState('RITU_SPEAKING');
      this.streamer.setSpeakingMode(true);

      let finished = false;
      const done = () => {
        if (!finished) {
          finished = true;
          this.streamer.setSpeakingMode(false);
          if (onEndCallback) onEndCallback();
        }
      };

      utterance.onend = done;
      utterance.onerror = done;

      // Safety timeout in case browser does not fire speech events
      const estimatedDurationMs = Math.max(1500, Math.min(12000, cleanSpeech.length * 75));
      setTimeout(() => {
        done();
      }, estimatedDurationMs);

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('[Ritu SpeechSynthesis error]', e);
      if (onEndCallback) onEndCallback();
    }
  }

  /**
   * Creates a new USER conversation message bubble
   */
  private addUserMessage(text: string): void {
    // Finalize any in-progress Ritu message before adding user message
    this.finalizeRituTurn();

    const userMsg: ConversationMessage = {
      id: 'msg_user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      sender: 'user',
      text,
      timestamp: Date.now(),
      status: 'completed',
    };

    this.conversationHistory = [...this.conversationHistory, userMsg];
    this.notifyConversationChange();
  }

  /**
   * Ensures an active RITU message bubble exists for the current turn
   */
  private ensureActiveRituMessage(): void {
    if (this.currentRituMessageId) {
      const existing = this.conversationHistory.find((m) => m.id === this.currentRituMessageId);
      if (existing) return;
    }

    const rituMsg: ConversationMessage = {
      id: 'msg_ritu_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      sender: 'ritu',
      text: '',
      timestamp: Date.now(),
      isStreaming: true,
      status: 'speaking',
      toolActionSummary: this.activeToolAction?.displaySummary,
    };

    this.currentRituMessageId = rituMsg.id;
    this.conversationHistory = [...this.conversationHistory, rituMsg];
    this.notifyConversationChange();
  }

  /**
   * Stream / append response text to current active Ritu message bubble
   */
  private appendRituStreamingText(chunk: string): void {
    this.ensureActiveRituMessage();
    if (!this.currentRituMessageId) return;

    this.conversationHistory = this.conversationHistory.map((msg) => {
      if (msg.id === this.currentRituMessageId) {
        return {
          ...msg,
          text: (msg.text ? msg.text + ' ' : '') + chunk.trim(),
          isStreaming: true,
          status: 'speaking',
        };
      }
      return msg;
    });

    this.notifyConversationChange();
  }

  private attachToolSummaryToRituMessage(messageId: string, summary: string): void {
    this.conversationHistory = this.conversationHistory.map((msg) => {
      if (msg.id === messageId) {
        return {
          ...msg,
          toolActionSummary: summary,
        };
      }
      return msg;
    });
    this.notifyConversationChange();
  }

  /**
   * Marks current active Ritu turn as completed
   */
  private finalizeRituTurn(): void {
    if (!this.currentRituMessageId) return;

    const id = this.currentRituMessageId;
    this.currentRituMessageId = null;

    this.conversationHistory = this.conversationHistory.map((msg) => {
      if (msg.id === id) {
        return {
          ...msg,
          isStreaming: false,
          status: 'completed',
          // If text was empty (e.g. tool-only or audio without textual part), display a friendly status
          text: msg.text || (msg.toolActionSummary ? msg.toolActionSummary : 'Done'),
        };
      }
      return msg;
    });

    this.notifyConversationChange();
  }

  /**
   * Marks current active Ritu message as interrupted by user barge-in
   */
  private markRituInterrupted(): void {
    if (!this.currentRituMessageId) return;

    const id = this.currentRituMessageId;
    this.currentRituMessageId = null;

    this.conversationHistory = this.conversationHistory.map((msg) => {
      if (msg.id === id) {
        return {
          ...msg,
          isStreaming: false,
          status: 'interrupted',
          text: msg.text ? msg.text + ' [Interrupted]' : '[Interrupted]',
        };
      }
      return msg;
    });

    this.notifyConversationChange();
  }

  private notifyConversationChange(): void {
    if (this.onConversationChange) {
      this.onConversationChange([...this.conversationHistory], this.conversationState);
    }
  }

  private async startAudioStream(): Promise<void> {
    await this.streamer.start();
  }

  private async handleToolCalls(functionCalls: Array<{ id: string; name: string; args: Record<string, any> }>): Promise<void> {
    const responses = [];

    for (const call of functionCalls) {
      const response = await this.toolManager.executeTool(call.name, call.args || {}, call.id);
      responses.push({
        id: call.id,
        name: call.name,
        response,
      });
    }

    // Send tool responses back to model
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'tool_response',
          responses,
        })
      );
    }
  }

  private startVisualizerLoop(): void {
    const updateLevels = () => {
      if (this.state === 'disconnected' || this.state === 'error') return;

      const inputLevels = this.isMicAvailable ? this.streamer.getLevels() : { level: 0, frequencies: new Array(16).fill(0) };
      let outputLevels = this.player.getLevels();

      // If Ritu is speaking via HD MP3 clip or Web Speech synthesis, animate energetic waveform levels!
      if (this.state === 'speaking' && outputLevels.level < 0.05) {
        const t = Date.now() / 90;
        const syntheticFreqs = Array.from({ length: 16 }, (_, idx) =>
          Math.max(0.15, Math.min(0.95, 0.45 + 0.35 * Math.sin(t + idx * 0.65) + 0.15 * Math.cos(t * 1.7 - idx)))
        );
        const avg = syntheticFreqs.reduce((a, b) => a + b, 0) / 16;
        outputLevels = { level: avg, frequencies: syntheticFreqs };
      }

      if (this.onLevelsChange) {
        this.onLevelsChange({
          input: inputLevels.level,
          output: outputLevels.level,
          frequencies: this.state === 'speaking' ? outputLevels.frequencies : inputLevels.frequencies,
        });
      }

      this.animFrameId = requestAnimationFrame(updateLevels);
    };

    updateLevels();
  }

  private addTranscript(speaker: 'user' | 'ritu', text: string): void {
    const newEntry: TranscriptEntry = {
      id: 'tr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      speaker,
      text,
      timestamp: Date.now(),
    };
    this.transcripts = [newEntry, ...this.transcripts.slice(0, 19)];
    if (this.onTranscriptsChange) {
      this.onTranscriptsChange(this.transcripts);
    }
  }

  private updateState(newState: RituState): void {
    if (this.state !== newState) {
      this.state = newState;
      if (this.onStateChange) {
        this.onStateChange(newState);
      }
    }
  }

  private updateConversationState(newConvState: ConversationState): void {
    if (this.conversationState !== newConvState) {
      this.conversationState = newConvState;
      this.notifyConversationChange();
    }
  }

  private setError(msg: string): void {
    this.errorMessage = msg;
    if (this.onErrorChange) {
      this.onErrorChange(msg);
    }
    this.updateState('error');
    this.updateConversationState('DISCONNECTED');
  }

  public destroy(): void {
    this.disconnect();
    this.player.destroy();
  }
}

