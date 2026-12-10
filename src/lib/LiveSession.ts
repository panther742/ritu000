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
  toSpokenSummary,
} from '../brain/RituSovereignBrain';
import instantVoiceManifestRaw from '../brain/instantVoiceManifest.json';
import {
  PERMANENT_RITU_VOICE,
  ensurePermanentSignatureVoiceSaved,
  getPermanentVoiceClip,
  savePermanentVoiceClip,
} from './PermanentVoiceVault';

const INSTANT_VOICE_MANIFEST = instantVoiceManifestRaw as Record<string, string>;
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
  private sttSilenceTimer: any = null;
  private lastDispatchedSttText: string = '';
  private speechRecognition: any = null;
  private isSttRunning: boolean = false;
  private sttWatchdogInterval: any = null;
  private liveInterimCallback?: (interimText: string) => void;
  private speakEndTimer: any = null;
  private errorMessage: string | null = null;
  private isMicAvailable: boolean = true;
  private httpVoiceSessionActive: boolean = false;
  private clientTtsCache: Map<string, ArrayBuffer> = new Map();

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
    onInterimSpeechChange?: (interimText: string) => void;
  }) {
    this.selectedVoice = ensurePermanentSignatureVoiceSaved();
    this.onStateChange = options?.onStateChange;
    this.onConversationChange = options?.onConversationChange;
    this.onLevelsChange = options?.onLevelsChange;
    this.onToolActionChange = options?.onToolActionChange;
    this.onRemindersChange = options?.onRemindersChange;
    this.onWeatherChange = options?.onWeatherChange;
    this.onErrorChange = options?.onErrorChange;
    this.onTranscriptsChange = options?.onTranscriptsChange;
    this.onMicStatusChange = options?.onMicStatusChange;
    this.liveInterimCallback = options?.onInterimSpeechChange;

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
          const pending = this.currentPendingUserText.trim();
          if (pending) {
            // Instant dispatch the moment mic silence is detected — zero dead-end!
            this.dispatchRecognizedSpeech(pending);
          } else {
            this.updateState('listening');
            this.updateConversationState('LISTENING');
          }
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
        this.startUserSTT();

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
    this.warmServerVoiceEngine();
  }

  /**
   * 1. Instantly preloads top static CDN `/voice-clips/*.wav` into RAM (~20ms CDN edge fetch, ZERO serverless compute!)
   * 2. Sends 1 tiny background ping to `/api/health?verifyVoice=1` so the serverless Kokoro-82M WASM function
   *    is ALSO warm for any custom dynamic sentences later!
   */
  private warmServerVoiceEngine(): void {
    if (typeof window === 'undefined') return;
    setTimeout(async () => {
      const topStaticPhrases = [
        'Hey! Main Ritu hoon — bolo abhi kya kaam hai?',
        'Hey! Bolo abhi kya kaam hai?',
        'Hii! Main sun rahi hoon, batao kya help karoon?',
        'Namaste! Kaisa chal raha hai din? Bolo kya karna hai.',
        'Hello! Ready hoon, batao kya niptana hai aaj?',
      ];
      await Promise.all(
        topStaticPhrases.map(async (phrase) => {
          const cacheKey = `${PERMANENT_RITU_VOICE}:${phrase}`;
          const savedVaultBuf = await getPermanentVoiceClip(cacheKey);
          if (savedVaultBuf) {
            this.clientTtsCache.set(cacheKey, savedVaultBuf);
            return;
          }
          const cdnUrl = INSTANT_VOICE_MANIFEST[phrase];
          if (!cdnUrl) return;
          try {
            const res = await fetch(cdnUrl);
            if (res.ok) {
              const buf = await res.arrayBuffer();
              if (buf.byteLength > 44) {
                this.clientTtsCache.set(cacheKey, buf);
                savePermanentVoiceClip(cacheKey, buf);
              }
            }
          } catch {}
        })
      );
      // Warm serverless Kokoro-82M WASM in background for dynamic replies without blocking UI
      fetch('/api/health?verifyVoice=1').catch(() => {});
    }, 50);
  }

  /**
   * Deduplicated, ultra-fast speech dispatcher:
   * Immediately stops Ritu if she is speaking (instant barge-in), clears live interim preview,
   * and executes `sendTextMessage` in <1ms!
   */
  private dispatchRecognizedSpeech(rawText: string): void {
    const clean = rawText.trim();
    if (!clean) return;

    if (this.sttSilenceTimer) {
      clearTimeout(this.sttSilenceTimer);
      this.sttSilenceTimer = null;
    }
    this.currentPendingUserText = '';
    if (this.liveInterimCallback) this.liveInterimCallback('');

    if (clean.toLowerCase() === this.lastDispatchedSttText.toLowerCase()) {
      return;
    }
    this.lastDispatchedSttText = clean;
    setTimeout(() => {
      if (this.lastDispatchedSttText.toLowerCase() === clean.toLowerCase()) {
        this.lastDispatchedSttText = '';
      }
    }, 1500);

    // If Ritu was speaking when user spoke, immediately cut her audio & respond to the new question!
    if (this.state === 'speaking') {
      this.stopSpeaking();
      this.streamer.setSpeakingMode(false);
    }

    this.sendTextMessage(clean, true);
  }

  /**
   * Client-side Web Speech recognition — tuned for ultra-fast Hindi/Hinglish/English listening & 280ms instant response!
   */
  private initUserSpeechRecognition(): void {
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      this.speechRecognition = new SpeechRecognition();
      this.speechRecognition.continuous = true;
      this.speechRecognition.interimResults = true;
      this.speechRecognition.maxAlternatives = 3;
      // en-IN captures Hindi, Hinglish, English, and Gujarati phonetics accurately
      this.speechRecognition.lang = 'en-IN';

      this.speechRecognition.onstart = () => {
        this.isSttRunning = true;
      };

      this.speechRecognition.onresult = (event: any) => {
        // Echo guard: ignore tiny ambient noise while Ritu herself is actively speaking unless user speaks >= 2 words (barge-in)
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalTranscript += piece;
          } else {
            interimTranscript += piece;
          }
        }

        if (this.state === 'speaking') {
          const combined = (finalTranscript || interimTranscript).trim();
          const wordCount = combined.split(/\s+/).filter(Boolean).length;
          // Allow intentional barge-in ("ruko", "stop", "acha suno", etc.), ignore single-syllable speaker bleed
          if (wordCount < 2 && !/^(stop|ruko|bas|wait|suno|ritu|hey)$/i.test(combined)) {
            return;
          }
          // Intentional barge-in! Stop Ritu immediately so she listens cleanly
          this.stopSpeaking();
          this.streamer.setSpeakingMode(false);
          this.updateState('user_speaking');
          this.updateConversationState('USER_SPEAKING');
        }

        if (this.sttSilenceTimer) {
          clearTimeout(this.sttSilenceTimer);
          this.sttSilenceTimer = null;
        }

        if (finalTranscript.trim()) {
          this.dispatchRecognizedSpeech(finalTranscript.trim());
          return;
        }

        if (interimTranscript.trim()) {
          const pending = interimTranscript.trim();
          this.currentPendingUserText = pending;
          if (this.liveInterimCallback) this.liveInterimCallback(pending);
          if (this.state === 'listening') {
            this.updateState('user_speaking');
            this.updateConversationState('USER_SPEAKING');
          }

          // Ultra-snappy 280ms silence endpoint — responds IMMEDIATELY when user finishes speaking!
          this.sttSilenceTimer = setTimeout(() => {
            const readyText = this.currentPendingUserText.trim();
            if (readyText) {
              this.dispatchRecognizedSpeech(readyText);
            }
          }, 280);
        }
      };

      this.speechRecognition.onend = () => {
        this.isSttRunning = false;
        // If any unspoken interim words remained when browser closed the utterance, dispatch immediately!
        const leftover = this.currentPendingUserText.trim();
        if (leftover && this.state !== 'disconnected') {
          this.dispatchRecognizedSpeech(leftover);
        }

        // Instant 40ms auto-restart so there is ZERO dead gap in listening!
        const sessionShouldListen =
          this.httpVoiceSessionActive ||
          (this.ws && this.ws.readyState === WebSocket.OPEN) ||
          this.state === 'listening' ||
          this.state === 'user_speaking' ||
          this.state === 'thinking';

        if (sessionShouldListen && this.state !== 'disconnected' && this.state !== 'error') {
          setTimeout(() => {
            if (this.state !== 'disconnected' && this.state !== 'error' && this.state !== 'speaking') {
              this.startUserSTT();
            }
          }, 40);
        }
      };

      this.speechRecognition.onerror = (err: any) => {
        this.isSttRunning = false;
        if (err?.error === 'not-allowed' || err?.error === 'service-not-allowed') {
          this.isMicAvailable = false;
          if (this.onMicStatusChange) this.onMicStatusChange(false);
          return;
        }
        // Recover immediately from 'no-speech', 'network', or 'audio-capture' hiccups
        if (err?.error !== 'aborted' && this.state !== 'disconnected') {
          setTimeout(() => {
            if (this.state !== 'disconnected' && this.state !== 'speaking') {
              this.startUserSTT();
            }
          }, 80);
        }
      };
    } catch (e) {
      console.warn('[Ritu UserSTT] SpeechRecognition not initialized:', e);
    }
  }

  private startSttWatchdog(): void {
    if (this.sttWatchdogInterval) return;
    this.sttWatchdogInterval = setInterval(() => {
      const shouldBeListening =
        (this.httpVoiceSessionActive || (this.ws && this.ws.readyState === WebSocket.OPEN)) &&
        (this.state === 'listening' || this.state === 'user_speaking');
      if (shouldBeListening && !this.isSttRunning && this.isMicAvailable) {
        this.startUserSTT();
      }
    }, 900);
  }

  private stopSttWatchdog(): void {
    if (this.sttWatchdogInterval) {
      clearInterval(this.sttWatchdogInterval);
      this.sttWatchdogInterval = null;
    }
  }

  private startUserSTT(): void {
    if (!this.speechRecognition || this.isSttRunning) return;
    try {
      this.speechRecognition.start();
      this.isSttRunning = true;
    } catch (_) {}
  }

  private stopUserSTT(): void {
    if (this.sttSilenceTimer) {
      clearTimeout(this.sttSilenceTimer);
      this.sttSilenceTimer = null;
    }
    if (this.liveInterimCallback) this.liveInterimCallback('');
    if (!this.speechRecognition) return;
    try {
      this.speechRecognition.stop();
    } catch (_) {}
    this.isSttRunning = false;
  }

  /**
   * Connect to Ritu's persistent Jarvis/Siri-style Voice Assistant session
   */
  public async connect(_voice?: VoiceName, greetOnConnect: boolean = true): Promise<void> {
    if (this.state === 'connecting' || this.state === 'listening' || this.state === 'speaking' || this.state === 'user_speaking' || this.state === 'thinking') {
      return;
    }

    this.selectedVoice = ensurePermanentSignatureVoiceSaved();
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
              this.startSttWatchdog();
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
      this.startSttWatchdog();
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
    this.stopSttWatchdog();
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
   * Permanently locked signature voice (`RituCute15` -> Kokoro-82M `hf_alpha`)
   */
  public setVoice(_voice: VoiceName): void {
    this.selectedVoice = ensurePermanentSignatureVoiceSaved();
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
   * INSTANT (<1ms!) Local Sovereign Brain Execution + Parallel Neural Voice Synthesis!
   * Runs `runRituSovereignBrain` directly in-memory so "hy", questions, code, and commands
   * appear on screen INSTANTLY with ZERO network wait, while `/api/tts` starts in parallel!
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

    // 1. Add user message to transcript and history immediately
    const priorHistory = this.conversationHistory.slice(-10);
    this.addUserMessage(displayUserText);
    this.addTranscript('user', displayUserText);
    this.updateState('thinking');
    this.updateConversationState('THINKING');

    try {
      // Pre-unlock WebAudio immediately inside user gesture so audio plays with zero browser suspension delay
      if (shouldSpeak || wasConnected) {
        this.player.init().catch(() => {});
      }

      const memManager = MemoryManager.getInstance();
      const allMemories = memManager.recallSync();
      const memoryPayload = allMemories.map((m) => ({
        key: m.key,
        value: m.value,
        category: m.category,
      }));

      // 2. INSTANT 0ms In-Memory Sovereign Brain Execution (No `/api/command` HTTP round-trip!)
      const data = runRituSovereignBrain({
        message: cleanText,
        history: priorHistory,
        memories: memoryPayload,
        attachedDocument: attachedDocument || null,
        enableTools: true,
      });

      if (data?.learnedMemory?.key && data?.learnedMemory?.value) {
        memManager.remember({
          key: data.learnedMemory.key,
          value: data.learnedMemory.value,
          category: data.learnedMemory.category || 'user_fact',
        }).catch(() => {});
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

        // Instant local tool confirmation (0ms instead of extra `/api/command/respond` HTTP round-trip!)
        rituReply = generateSovereignToolConfirmation(toolCall, toolResult);
        if (toolCall.name === 'sendWhatsApp') {
          const who = toolCall.args?.recipientName || 'unke';
          spokenSummary = `${who} ke liye WhatsApp message ache se likh kar ready kar diya hai.`;
        } else if (toolCall.name === 'sendInstagram') {
          const who = toolCall.args?.recipientName || 'unke';
          spokenSummary = `${who} ka Instagram D M khol diya hai aur message likh kar copy kar diya hai, bas paste karke send kar do.`;
        } else {
          spokenSummary = toSpokenSummary(rituReply);
        }
      } else {
        rituReply = data?.reply || 'Haan, samajh gayi!';
        spokenSummary = data?.spokenSummary || toSpokenSummary(rituReply);
      }

      // 3. Fire Neural Voice TTS IMMEDIATELY in parallel (do NOT wait for typing animation!)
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
      }

      // 4. Render reply INSTANTLY for short messages (<= 180 chars like "hy", greetings, confirmations),
      //    or ultra-snappy 4ms fast stream for long code/guides!
      await this.streamCompletedRituMessage(
        rituReply,
        toolActionSummary,
        reasoningSteps,
        suggestedFollowUps
      );
      this.addTranscript('ritu', rituReply);

      if (!shouldSpeak && !wasConnected) {
        this.updateState('disconnected');
        this.updateConversationState('DISCONNECTED');
      }
    } catch (err: any) {
      console.error('[Ritu Sovereign Session Error]', err);
      const errorMsg = 'Thoda issue aaya — ek baar phir se bhej do!';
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
   * 100% INSTANT message rendering — zero artificial typing delay so EVERY answer
   * (short or long) appears on screen in <1ms the moment the user hits Enter or finishes speaking!
   */
  private async streamCompletedRituMessage(
    fullText: string,
    toolActionSummary?: string,
    reasoningSteps?: string[],
    suggestedFollowUps?: string[]
  ): Promise<void> {
    this.addCompletedRituMessage(fullText, toolActionSummary, reasoningSteps, suggestedFollowUps);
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
    if (this.speakEndTimer) {
      clearTimeout(this.speakEndTimer);
      this.speakEndTimer = null;
    }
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
   * Speaks EVERY response through Ritu's PERMANENTLY LOCKED 24kHz Kokoro-82M `hf_alpha` Neural Voice:
   * 1. Browser RAM Cache (0ms)
   * 2. Permanent Device IndexedDB Vault (`ritu_permanent_voice_vault_v1`, ~2ms — persists forever across reloads!)
   * 3. Static CDN `/voice-clips/*.wav` (~25ms edge CDN fetch — exact `hf_alpha` WAV)
   * 4. Dynamic `/api/tts` Kokoro-82M `hf_alpha` synthesis (with auto-retry so Ritu's voice NEVER drifts!)
   */
  private speakTextResponse(text: string, onEndCallback?: () => void, _unusedAudioUrl?: string): void {
    if (typeof window === 'undefined') {
      if (onEndCallback) onEndCallback();
      return;
    }

    this.stopSpeaking();

    const runNeuralVoice = async () => {
      try {
        const trimmed = text.trim();
        if (!trimmed) {
          if (onEndCallback) onEndCallback();
          return;
        }
        const voiceName = PERMANENT_RITU_VOICE;
        const cacheKey = `${voiceName}:${trimmed}`;
        let wavArrayBuffer = this.clientTtsCache.get(cacheKey) || null;

        // Fast Path 1.5: Permanent Device IndexedDB Vault (same exact `hf_alpha` WAV saved permanently on device!)
        if (!wavArrayBuffer) {
          wavArrayBuffer = await getPermanentVoiceClip(cacheKey);
          if (wavArrayBuffer) {
            this.clientTtsCache.set(cacheKey, wavArrayBuffer);
          }
        }

        // Fast Path 2: Pre-synthesized static CDN clip (exact Kokoro-82M `hf_alpha` WAV, 0ms serverless wait!)
        if (!wavArrayBuffer && INSTANT_VOICE_MANIFEST[trimmed]) {
          try {
            const cdnRes = await fetch(INSTANT_VOICE_MANIFEST[trimmed]);
            if (cdnRes.ok) {
              const cdnBuf = await cdnRes.arrayBuffer();
              if (cdnBuf.byteLength > 44) {
                wavArrayBuffer = cdnBuf;
                this.clientTtsCache.set(cacheKey, cdnBuf);
                savePermanentVoiceClip(cacheKey, cdnBuf);
              }
            }
          } catch {}
        }

        // Path 3: Dynamic `/api/tts` Kokoro-82M `hf_alpha` synthesis (with 1 instant retry before any offline fallback!)
        if (!wavArrayBuffer) {
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const res = await fetch('/api/tts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  text: trimmed,
                  voice: PERMANENT_RITU_VOICE,
                }),
              });

              if (res.ok) {
                const fetchedBuf = await res.arrayBuffer();
                if (fetchedBuf.byteLength > 44) {
                  wavArrayBuffer = fetchedBuf;
                  break;
                }
              }
            } catch (fetchErr) {
              if (attempt === 1) throw fetchErr;
            }
          }

          if (!wavArrayBuffer || wavArrayBuffer.byteLength <= 44) {
            throw new Error('Neural TTS unavailable after retry');
          }

          if (this.clientTtsCache.size >= 80) {
            const oldestKey = this.clientTtsCache.keys().next().value;
            if (oldestKey) this.clientTtsCache.delete(oldestKey);
          }
          this.clientTtsCache.set(cacheKey, wavArrayBuffer);
          savePermanentVoiceClip(cacheKey, wavArrayBuffer);
        }

        this.updateState('speaking');
        this.updateConversationState('RITU_SPEAKING');
        this.streamer.setSpeakingMode(true);

        const durationMs = await this.player.playWavArrayBuffer(wavArrayBuffer);
        this.player.notifyTurnComplete();

        this.speakEndTimer = setTimeout(() => {
          this.speakEndTimer = null;
          this.streamer.setSpeakingMode(false);
          if (onEndCallback) onEndCallback();
        }, Math.max(120, durationMs) + 30);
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

      // Permanently locked offline female voice tuning (natural Indian Female cadence, never male or chipmunk)
      utterance.pitch = 1.08;
      utterance.rate = 1.0;

      const voices = window.speechSynthesis.getVoices();

      // Rank Indian Hindi/English feminine voices highest (Swara, Neerja, Heera, Google हिन्दी)
      const scoredVoices = voices.map((v) => {
        const name = v.name.toLowerCase();
        const lang = v.lang.toLowerCase();
        let score = 0;

        if (name.includes('swara') || name.includes('neerja') || name.includes('heera')) score += 50;
        if (name.includes('google हिन्दी') || (name.includes('google') && lang.startsWith('hi'))) score += 45;
        if (lang === 'hi-in' || lang === 'en-in') score += 30;
        if (name.includes('aria') || name.includes('jenny') || name.includes('samantha') || name.includes('zira') || name.includes('female')) score += 20;
        if (name.includes('natural') || name.includes('online')) score += 15;
        if (name.includes('male') || name.includes('david') || name.includes('ravi') || name.includes('prabhat') || name.includes('madhur')) score -= 80;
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

