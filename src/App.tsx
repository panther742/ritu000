import React, { useState, useEffect, useRef } from 'react';
import { LiveSession } from './lib/LiveSession';
import { WakeWordEngine } from './lib/WakeWordEngine';
import {
  PERMANENT_RITU_VOICE,
  ensurePermanentSignatureVoiceSaved,
} from './lib/PermanentVoiceVault';
import {
  AudioLevels,
  ChatSessionThread,
  ConversationState,
  ReminderItem,
  RituState,
  ToolCallAction,
  TranscriptEntry,
  VoiceName,
  WeatherCardData,
} from './types';
import { RituHeader } from './components/RituHeader';
import { RituMicButton } from './components/RituMicButton';
import { RituWaveformBar } from './components/RituWaveformBar';
import { RituToolHUD } from './components/RituToolHUD';
import { RituVoiceModal } from './components/RituVoiceModal';
import { RituInfoModal } from './components/RituInfoModal';
import { RituDesktopControlPanel } from './components/RituDesktopControlPanel';
import { RituConfirmationModal } from './components/RituConfirmationModal';
import { RituTextCommandInput } from './components/RituTextCommandInput';
import { RituLiveTranscriptOverlay } from './components/RituLiveTranscriptOverlay';
import { RituChatWorkspace } from './components/RituChatWorkspace';
import { DesktopBridge } from './lib/DesktopBridge';
import { MobileBridge } from './lib/MobileBridge';
import { AlertCircle, RefreshCw, X } from 'lucide-react';

const THREADS_STORAGE_KEY = 'ritu_sovereign_chat_threads_v3';

function createEmptyThread(): ChatSessionThread {
  return {
    id: 'thread_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    title: 'New Conversation',
    updatedAt: Date.now(),
    messages: [],
  };
}

export default function App() {
  const [state, setState] = useState<RituState>('disconnected');
  const [conversationState, setConversationState] = useState<ConversationState>('DISCONNECTED');

  const [threads, setThreads] = useState<ChatSessionThread[]>(() => {
    if (typeof window === 'undefined') return [createEmptyThread()];
    try {
      const raw = localStorage.getItem(THREADS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [createEmptyThread()];
  });

  const [activeThreadId, setActiveThreadId] = useState<string>(() => threads[0]?.id || '');
  const activeThreadIdRef = useRef<string>(activeThreadId);
  activeThreadIdRef.current = activeThreadId;

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];
  const conversationMessages = activeThread?.messages || [];

  const [voice, setVoice] = useState<VoiceName>(() => ensurePermanentSignatureVoiceSaved());
  const [isMicAvailable, setIsMicAvailable] = useState<boolean>(true);
  const [audioLevels, setAudioLevels] = useState<AudioLevels>({
    input: 0,
    output: 0,
    frequencies: new Array(16).fill(0),
  });
  const [activeTool, setActiveTool] = useState<ToolCallAction | null>(null);
  const [weather, setWeather] = useState<WeatherCardData | null>(null);
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const [, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveInterimSpeech, setLiveInterimSpeech] = useState<string>('');

  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isChatDrawerOpen, setIsChatDrawerOpen] = useState(false);

  // Internal developer diagnostics route (?debug=bridge or #debug or Ctrl+Shift+D)
  // MUST NOT appear on normal home screen
  const [isDebugRoute, setIsDebugRoute] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return (
      params.get('debug') === 'bridge' ||
      params.get('debug') === 'true' ||
      window.location.hash === '#debug' ||
      window.location.pathname === '/debug'
    );
  });

  const liveSessionRef = useRef<LiveSession | null>(null);
  const wakeWordEngineRef = useRef<WakeWordEngine | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(THREADS_STORAGE_KEY, JSON.stringify(threads));
    } catch {}
  }, [threads]);

  // Background Desktop Bridge + Mobile Bridge Auto-Connect
  useEffect(() => {
    DesktopBridge.getInstance();
    MobileBridge.getInstance();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        setIsDebugRoute((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const session = new LiveSession({
      voice,
      onStateChange: (s) => {
        setState(s);
      },
      onConversationChange: (msgs, convState) => {
        setConversationState(convState);
        const currentId = activeThreadIdRef.current;
        setThreads((prev) =>
          prev.map((t) => {
            if (t.id !== currentId) return t;
            const firstUser = msgs.find((m) => m.sender === 'user');
            const derivedTitle = firstUser
              ? firstUser.text.slice(0, 34) + (firstUser.text.length > 34 ? '...' : '')
              : t.title;
            return {
              ...t,
              title: derivedTitle,
              updatedAt: Date.now(),
              messages: msgs,
            };
          })
        );
      },
      onLevelsChange: (levels) => {
        setAudioLevels(levels);
      },
      onToolActionChange: (action) => setActiveTool(action),
      onRemindersChange: (rems) => setReminders(rems),
      onWeatherChange: (w) => setWeather(w),
      onErrorChange: (err) => setErrorMessage(err),
      onTranscriptsChange: (tr) => {
        setTranscripts(tr);
      },
      onMicStatusChange: (isAvailable) => {
        setIsMicAvailable(isAvailable);
      },
      onInterimSpeechChange: (interim) => {
        setLiveInterimSpeech(interim);
      },
    });

    session.setConversationHistory(conversationMessages);
    liveSessionRef.current = session;

    const wakeEngine = new WakeWordEngine({
      onWakeWordDetected: async (commandAfterWakeWord) => {
        if (!liveSessionRef.current) return;
        setErrorMessage(null);
        try {
          // Stop WakeWordEngine synchronously first so Chrome releases Web Speech mic immediately!
          wakeWordEngineRef.current?.stop();
          const hasImmediateCmd = Boolean(commandAfterWakeWord && commandAfterWakeWord.trim());
          await liveSessionRef.current.connect(voice, !hasImmediateCmd);
          if (hasImmediateCmd && commandAfterWakeWord) {
            liveSessionRef.current?.sendTextMessage(commandAfterWakeWord, true);
          }
        } catch (e) {
          console.warn('[Ritu] Wake-word connect error:', e);
        }
      },
    });
    wakeWordEngineRef.current = wakeEngine;

    return () => {
      wakeEngine.destroy();
      session.destroy();
    };
  }, [voice]);

  useEffect(() => {
    if (!wakeWordEngineRef.current) return;
    if (state === 'disconnected') {
      wakeWordEngineRef.current.start();
    } else {
      wakeWordEngineRef.current.stop();
    }
  }, [state]);

  const handleToggleSession = async () => {
    if (!liveSessionRef.current) return;

    if (state === 'disconnected' || state === 'error') {
      setErrorMessage(null);
      // Synchronously release WakeWordEngine SpeechRecognition BEFORE starting active LiveSession STT!
      wakeWordEngineRef.current?.stop();
      await liveSessionRef.current.connect(voice);
    } else {
      liveSessionRef.current.disconnect();
    }
  };

  const handleSelectVoice = (_newVoice: VoiceName) => {
    const lockedVoice = ensurePermanentSignatureVoiceSaved();
    setVoice(lockedVoice);
    if (liveSessionRef.current) {
      liveSessionRef.current.setVoice(PERMANENT_RITU_VOICE);
    }
  };

  // Bottom bar command on main Orb home screen (speaks + shows floating live subtitle, or opens drawer if long code/explanation)
  const handleQuickCommand = async (cmdText: string) => {
    if (!liveSessionRef.current) return;
    await liveSessionRef.current.sendTextMessage(cmdText, true);
  };

  // Chat Drawer send (ChatGPT-style streaming text + Ritu's Personal Assistant Voice!)
  const handleSendDrawerMessage = async (
    text: string,
    attachedDoc?: { fileName: string; fileType: string; sizeBytes: number; content: string } | null
  ) => {
    if (!liveSessionRef.current) return;
    await liveSessionRef.current.sendTextMessage(text, true, attachedDoc || null);
  };

  const handleSelectThread = (id: string) => {
    const target = threads.find((t) => t.id === id);
    if (!target) return;
    activeThreadIdRef.current = id;
    setActiveThreadId(id);
    liveSessionRef.current?.setConversationHistory(target.messages);
  };

  const handleNewThread = () => {
    const fresh = createEmptyThread();
    activeThreadIdRef.current = fresh.id;
    setThreads((prev) => [fresh, ...prev]);
    setActiveThreadId(fresh.id);
    liveSessionRef.current?.setConversationHistory([]);
  };

  const handleDeleteThread = (id: string) => {
    setThreads((prev) => {
      const remaining = prev.filter((t) => t.id !== id);
      if (remaining.length === 0) {
        const fallback = createEmptyThread();
        activeThreadIdRef.current = fallback.id;
        setActiveThreadId(fallback.id);
        liveSessionRef.current?.setConversationHistory([]);
        return [fallback];
      }
      if (id === activeThreadIdRef.current) {
        activeThreadIdRef.current = remaining[0].id;
        setActiveThreadId(remaining[0].id);
        liveSessionRef.current?.setConversationHistory(remaining[0].messages);
      }
      return remaining;
    });
  };

  const handleSpeakMessage = (text: string) => {
    liveSessionRef.current?.speakMessageAloud(text);
  };

  const handleConfirmSecurityAction = async () => {
    if (activeTool && liveSessionRef.current) {
      const toolName = activeTool.name;
      const toolArgs = { ...activeTool.args, confirmedByUser: true };
      await liveSessionRef.current.executeToolDirectly(toolName, toolArgs);
      setActiveTool(null);
    }
  };

  const handleCancelSecurityAction = () => {
    setActiveTool(null);
  };

  const isLiveConnected =
    state === 'listening' ||
    state === 'user_speaking' ||
    state === 'thinking' ||
    state === 'speaking';

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050505] text-white flex flex-col font-sans select-none">
      {/* Atmospheric Background Glows (Exact Original AI Studio Aesthetic) */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#FF4E00] opacity-10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#4F46E5] opacity-20 blur-[150px] rounded-full" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-[#EC4899] opacity-10 blur-[100px] rounded-full" />
      </div>

      {/* Header Bar (Exact Original AI Studio Clean Header) */}
      <RituHeader
        state={state}
        currentVoice={voice}
        onOpenVoiceModal={() => setIsVoiceModalOpen(true)}
        onOpenInfoModal={() => setIsInfoModalOpen(true)}
        onToggleChatDrawer={() => setIsChatDrawerOpen((o) => !o)}
        isChatDrawerOpen={isChatDrawerOpen}
      />

      {/* Internal Developer Diagnostics Overlay - Only via ?debug=bridge or Ctrl+Shift+D */}
      {isDebugRoute && (
        <RituDesktopControlPanel
          activeTool={activeTool}
          onQuickCommand={handleQuickCommand}
          onClose={() => setIsDebugRoute(false)}
        />
      )}

      {/* Security Confirmation Modal */}
      <RituConfirmationModal
        pendingAction={activeTool}
        onConfirm={handleConfirmSecurityAction}
        onCancel={handleCancelSecurityAction}
      />

      {/* Error Alert Banner */}
      {errorMessage && (
        <div className="mx-4 mt-3 z-30 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200 flex items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <p className="text-xs font-medium truncate">{errorMessage}</p>
          </div>
          <button
            onClick={handleToggleSession}
            className="px-3 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Main Voice Canvas Container - Exact Original AI Studio Centered Voice Orb Layout */}
      <main className="relative flex-1 flex flex-col items-center justify-center py-6 px-4 z-10 overflow-y-auto">
        {/* Central Voice Orb Assembly */}
        <div className="my-auto flex flex-col items-center justify-center">
          <RituMicButton state={state} onToggleSession={handleToggleSession} />
        </div>

        {/* Realtime Audio Spectrum Equalizer Bar */}
        <RituWaveformBar state={state} audioLevels={audioLevels} />

        {/* Text / Quick Command Input Box */}
        <RituTextCommandInput
          onSendCommand={handleQuickCommand}
          isMicAvailable={isMicAvailable}
          isConnected={isLiveConnected}
        />
      </main>

      {/* YouTube Live-Chat Style Floating Transcript Overlay */}
      {!isChatDrawerOpen && (
        <RituLiveTranscriptOverlay
          messages={conversationMessages}
          conversationState={conversationState}
          liveInterimSpeech={liveInterimSpeech}
        />
      )}

      {/* Floating Action Cards & Reminders HUD */}
      <RituToolHUD weather={weather} reminders={reminders} />

      {/* Optional Slide-Over Full ChatGPT Drawer (Only opens when clicking the subtle Chat icon in header) */}
      {isChatDrawerOpen && (
        <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-xl flex flex-col animate-in fade-in duration-200">
          <div className="px-6 py-3.5 border-b border-white/10 flex items-center justify-between bg-zinc-950/90">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 bg-[#FF4E00] rounded-full shadow-[0_0_8px_#FF4E00]" />
              <span className="text-xs font-bold tracking-[0.25em] uppercase text-white/90">
                Ritu Chat
              </span>
            </div>
            <button
              onClick={() => setIsChatDrawerOpen(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Back to Voice Orb</span>
            </button>
          </div>

          <RituChatWorkspace
            messages={conversationMessages}
            conversationState={conversationState}
            state={state}
            threads={threads}
            activeThreadId={activeThread?.id || ''}
            onSelectThread={handleSelectThread}
            onNewThread={handleNewThread}
            onDeleteThread={handleDeleteThread}
            onSendMessage={handleSendDrawerMessage}
            onSpeakMessage={handleSpeakMessage}
            onSwitchToVoiceMode={() => setIsChatDrawerOpen(false)}
          />
        </div>
      )}

      {/* Voice Selection Modal */}
      <RituVoiceModal
        isOpen={isVoiceModalOpen}
        currentVoice={voice}
        onSelectVoice={handleSelectVoice}
        onClose={() => setIsVoiceModalOpen(false)}
      />

      {/* Information / Help Modal */}
      <RituInfoModal
        isOpen={isInfoModalOpen}
        onClose={() => setIsInfoModalOpen(false)}
      />
    </div>
  );
}
