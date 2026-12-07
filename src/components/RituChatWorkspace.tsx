import React, { useState, useRef, useEffect } from 'react';
import {
  ChatSessionThread,
  ConversationMessage,
  ConversationState,
  RituState,
} from '../types';
import {
  Send,
  Plus,
  MessageSquare,
  Trash2,
  Copy,
  Check,
  Volume2,
  Mic,
  Brain,
  Code2,
  Calculator,
  Sparkles,
  Globe,
  BookOpen,
  ChevronDown,
  ChevronUp,
  PanelLeftClose,
  PanelLeftOpen,
  Zap,
  Paperclip,
  Download,
  X,
} from 'lucide-react';
import { AttachedDocumentContext } from '../brain/DocumentAnalyzer';

interface RituChatWorkspaceProps {
  messages: ConversationMessage[];
  conversationState: ConversationState;
  state: RituState;
  threads: ChatSessionThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onNewThread: () => void;
  onDeleteThread: (id: string) => void;
  onSendMessage: (text: string, attachedDoc?: AttachedDocumentContext | null) => void;
  onSpeakMessage: (text: string) => void;
  onSwitchToVoiceMode: () => void;
}

/**
 * Rich Markdown + Code Block Renderer (100% Own Renderer, Zero Heavy Deps)
 */
const MarkdownContent: React.FC<{ content: string }> = ({ content }) => {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  // Split by fenced code blocks ```lang ... ```
  const segments = content.split(/(```[\s\S]*?```)/g);

  const handleCopyCode = (code: string, idx: number) => {
    navigator.clipboard?.writeText(code);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const renderInline = (line: string) => {
    // Handle inline `code` and **bold** and *italic*
    const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return (
          <code
            key={i}
            className="px-1.5 py-0.5 mx-0.5 rounded-md bg-white/10 text-orange-300 font-mono text-[12.5px] border border-white/10"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={i} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return (
          <em key={i} className="italic text-white/85">
            {part.slice(1, -1)}
          </em>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-3 text-[14.5px] leading-7 text-zinc-100 select-text">
      {segments.map((seg, idx) => {
        if (seg.startsWith('```') && seg.endsWith('```')) {
          const inner = seg.slice(3, -3);
          const firstNewline = inner.indexOf('\n');
          const lang = firstNewline !== -1 ? inner.slice(0, firstNewline).trim() || 'code' : 'code';
          const codeBody = firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner;

          return (
            <div
              key={idx}
              className="my-3 rounded-2xl overflow-hidden bg-[#0c0c0f] border border-white/10 shadow-lg"
            >
              <div className="flex items-center justify-between px-4 py-2 bg-white/[0.04] border-b border-white/10 text-xs text-zinc-400">
                <span className="font-mono uppercase tracking-wider text-[11px] text-orange-400 font-semibold">
                  {lang}
                </span>
                <button
                  onClick={() => handleCopyCode(codeBody, idx)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-white/10 text-zinc-300 transition-colors cursor-pointer"
                >
                  {copiedIdx === idx ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy code</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 overflow-x-auto text-[13px] leading-6 font-mono text-zinc-100">
                <code>{codeBody}</code>
              </pre>
            </div>
          );
        }

        const lines = seg.split('\n');
        return (
          <div key={idx} className="space-y-2">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className="h-1" />;

              if (trimmed === '---') {
                return <hr key={lIdx} className="border-white/10 my-3" />;
              }
              if (trimmed.startsWith('#### ')) {
                return (
                  <h4 key={lIdx} className="text-sm font-bold text-orange-300 pt-2">
                    {renderInline(trimmed.slice(5))}
                  </h4>
                );
              }
              if (trimmed.startsWith('### ')) {
                return (
                  <h3 key={lIdx} className="text-base sm:text-lg font-bold text-white pt-2">
                    {renderInline(trimmed.slice(4))}
                  </h3>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h2 key={lIdx} className="text-lg sm:text-xl font-bold text-white pt-2">
                    {renderInline(trimmed.slice(3))}
                  </h2>
                );
              }
              if (trimmed.startsWith('> ')) {
                return (
                  <blockquote
                    key={lIdx}
                    className="border-l-2 border-[#FF4E00] pl-3.5 py-1 my-1 text-zinc-300 italic bg-white/[0.02] rounded-r-lg"
                  >
                    {renderInline(trimmed.slice(2))}
                  </blockquote>
                );
              }
              if (/^[-*•]\s+/.test(trimmed)) {
                return (
                  <div key={lIdx} className="flex items-start gap-2.5 pl-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF4E00] mt-2.5 shrink-0" />
                    <div className="flex-1">{renderInline(trimmed.replace(/^[-*•]\s+/, ''))}</div>
                  </div>
                );
              }
              const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
              if (numMatch) {
                return (
                  <div key={lIdx} className="flex items-start gap-2.5 pl-1">
                    <span className="text-xs font-bold text-[#FF4E00] bg-[#FF4E00]/15 px-1.5 py-0.5 rounded-md mt-0.5 shrink-0">
                      {numMatch[1]}
                    </span>
                    <div className="flex-1">{renderInline(numMatch[2])}</div>
                  </div>
                );
              }

              return <p key={lIdx}>{renderInline(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
};

const ReasoningBadge: React.FC<{ steps?: string[] }> = ({ steps }) => {
  const [open, setOpen] = useState(false);
  if (!steps || steps.length === 0) return null;

  return (
    <div className="mb-2">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
      >
        <Brain className="w-3 h-3 text-[#FF4E00]" />
        <span>Ritu Own Brain Reasoning ({steps.length} steps)</span>
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      {open && (
        <div className="mt-1.5 p-2.5 rounded-xl bg-black/40 border border-white/10 text-[11px] text-zinc-400 font-mono space-y-1">
          {steps.map((s, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <span className="text-[#FF4E00]">→</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const RituChatWorkspace: React.FC<RituChatWorkspaceProps> = ({
  messages,
  conversationState,
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  onSendMessage,
  onSpeakMessage,
  onSwitchToVoiceMode,
}) => {
  const [input, setInput] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [isDictating, setIsDictating] = useState(false);
  const [attachedDoc, setAttachedDoc] = useState<AttachedDocumentContext | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, conversationState]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setAttachedDoc({
        fileName: file.name,
        fileType: file.type || 'text/plain',
        sizeBytes: file.size,
        content: content.slice(0, 120000),
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportChat = () => {
    if (messages.length === 0) return;
    const md = messages
      .map((m) => `### ${m.sender === 'user' ? '🧑 You' : '🤖 Ritu AI'}\n\n${m.text}\n`)
      .join('\n---\n\n');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Ritu-Chat-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSend = () => {
    const clean = input.trim() || (attachedDoc ? `Analyze and summarize ${attachedDoc.fileName}` : '');
    if (!clean) return;
    onSendMessage(clean, attachedDoc);
    setInput('');
    setAttachedDoc(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVoiceDictation = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onSwitchToVoiceMode();
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      setIsDictating(true);
      rec.onresult = (ev: any) => {
        const spoken = ev.results?.[0]?.[0]?.transcript || '';
        if (spoken) {
          setInput((prev) => (prev ? prev + ' ' + spoken : spoken));
        }
      };
      rec.onend = () => setIsDictating(false);
      rec.onerror = () => setIsDictating(false);
      rec.start();
    } catch {
      setIsDictating(false);
    }
  };

  const copyMessage = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 1800);
  };

  const starterCards = [
    {
      icon: <Code2 className="w-4 h-4 text-[#FF4E00]" />,
      title: 'Write Complete Code',
      subtitle: 'HTML/JS Calculator ya React To-Do App',
      prompt: 'Calculator ka complete HTML aur JavaScript code likho',
    },
    {
      icon: <Calculator className="w-4 h-4 text-emerald-400" />,
      title: 'Solve Equations & Math',
      subtitle: 'Algebra, percentages & unit conversions',
      prompt: 'Solve x^2 - 5x + 6 = 0 step by step',
    },
    {
      icon: <BookOpen className="w-4 h-4 text-sky-400" />,
      title: 'Deep World Knowledge',
      subtitle: 'Science, Quantum Physics, ISRO & AI',
      prompt: 'Quantum Physics aur Black Hole ko aasaan Hinglish mein samjhao',
    },
    {
      icon: <Globe className="w-4 h-4 text-pink-400" />,
      title: 'Smart Tasks & Planning',
      subtitle: 'Emails, study roadmaps & reminders',
      prompt: 'Full-Stack aur AI master karne ka step-by-step roadmap banao',
    },
  ];

  const lastMessage = messages[messages.length - 1];
  const latestSuggestions =
    lastMessage?.sender === 'ritu' && !lastMessage.isStreaming
      ? lastMessage.suggestedFollowUps || []
      : [];

  return (
    <div className="flex-1 flex overflow-hidden z-10 relative">
      {/* Left Collapsible ChatGPT-Style Sidebar */}
      <aside
        className={`${
          isSidebarOpen ? 'w-64 md:w-72 border-r border-white/10' : 'w-0'
        } transition-all duration-300 overflow-hidden bg-zinc-950/80 backdrop-blur-2xl flex flex-col shrink-0 hidden sm:flex`}
      >
        <div className="p-3.5 flex items-center justify-between gap-2 border-b border-white/10">
          <button
            onClick={onNewThread}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#FF4E00] to-orange-600 hover:from-[#ff5c14] hover:to-orange-500 text-white text-xs font-semibold shadow-lg shadow-[#FF4E00]/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Collapse Sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Own Brain Status Pill */}
        <div className="mx-3.5 mt-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-emerald-300 truncate">
              100% Own Brain Active
            </div>
            <div className="text-[10px] text-emerald-200/60 truncate">
              Zero External API • Self-Contained
            </div>
          </div>
        </div>

        {/* Saved Conversations List */}
        <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
          <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
            Conversations
          </div>
          {threads.map((t) => {
            const active = t.id === activeThreadId;
            return (
              <div
                key={t.id}
                onClick={() => onSelectThread(t.id)}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs cursor-pointer transition-all ${
                  active
                    ? 'bg-white/10 text-white font-medium border border-white/10'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MessageSquare
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-[#FF4E00]' : 'text-zinc-500'
                    }`}
                  />
                  <span className="truncate">{t.title}</span>
                </div>
                {threads.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteThread(t.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-rose-500/20 hover:text-rose-400 transition-all cursor-pointer"
                    title="Delete chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Switch to Live Voice Orb & Export Chat */}
        <div className="p-3 border-t border-white/10 space-y-2">
          {messages.length > 0 && (
            <button
              onClick={handleExportChat}
              className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-zinc-300 font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Export Chat (.md)</span>
            </button>
          )}
          <button
            onClick={onSwitchToVoiceMode}
            className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-zinc-200 font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Mic className="w-3.5 h-3.5 text-[#FF4E00]" />
            <span>Open Live Voice Orb</span>
          </button>
        </div>
      </aside>

      {/* Main ChatGPT-Style Conversation Stream */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Sidebar reopen button if collapsed */}
        {!isSidebarOpen && (
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="hidden sm:flex absolute top-3 left-3 z-20 p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            title="Open Chat History"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        )}

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
          {messages.length === 0 ? (
            /* Empty Welcome State (ChatGPT Hero) */
            <div className="max-w-3xl mx-auto h-full flex flex-col items-center justify-center text-center py-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF4E00] to-pink-600 p-[1px] shadow-[0_0_40px_rgba(255,78,0,0.35)] mb-5">
                <div className="w-full h-full rounded-2xl bg-zinc-950 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-[#FF4E00]" />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-orange-300 font-medium mb-3">
                <Zap className="w-3 h-3 text-[#FF4E00]" />
                <span>Ritu Sovereign Brain v3.0 • Zero External API</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white mb-2.5">
                Namaste! Aaj kya aasaan banayein?
              </h1>
              <p className="text-sm text-zinc-400 max-w-xl mb-8 leading-relaxed">
                Mera khud ka in-house brain Coding, Math, Science, India/World Knowledge, Emails,
                Planning aur System Commands sab kuch bina kisi external API ke solve karta hai.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl text-left">
                {starterCards.map((card, i) => (
                  <button
                    key={i}
                    onClick={() => onSendMessage(card.prompt)}
                    className="p-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#FF4E00]/40 transition-all group cursor-pointer flex items-start gap-3"
                  >
                    <div className="p-2.5 rounded-xl bg-white/5 group-hover:scale-105 transition-transform shrink-0">
                      {card.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white group-hover:text-orange-300 transition-colors">
                        {card.title}
                      </div>
                      <div className="text-xs text-zinc-400 mt-0.5 truncate">{card.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Messages Thread */
            <div className="max-w-3xl mx-auto space-y-6 pb-6">
              {messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF4E00] to-pink-600 flex items-center justify-center text-xs font-bold text-white shrink-0 mt-1 shadow-md shadow-[#FF4E00]/20">
                        R
                      </div>
                    )}

                    <div
                      className={`max-w-[90%] sm:max-w-[85%] ${
                        isUser
                          ? 'px-4 py-3 rounded-2xl rounded-tr-sm bg-[#FF4E00]/20 border border-[#FF4E00]/35 text-white'
                          : 'flex-1 min-w-0'
                      }`}
                    >
                      {isUser ? (
                        <p className="text-[14.5px] leading-relaxed whitespace-pre-wrap select-text">
                          {msg.text}
                        </p>
                      ) : (
                        <div>
                          <ReasoningBadge steps={msg.reasoningSteps} />

                          {msg.toolActionSummary && (
                            <div className="mb-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-emerald-300 font-medium">
                              <Zap className="w-3 h-3" />
                              <span>{msg.toolActionSummary}</span>
                            </div>
                          )}

                          <MarkdownContent content={msg.text} />

                          {/* Action toolbar under Ritu message */}
                          {!msg.isStreaming && msg.text && (
                            <div className="flex items-center gap-2 mt-2.5 pt-1 text-zinc-500">
                              <button
                                onClick={() => copyMessage(msg.id, msg.text)}
                                className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/5 hover:text-zinc-200 text-xs transition-colors cursor-pointer"
                                title="Copy response"
                              >
                                {copiedMsgId === msg.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span className="text-emerald-400">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>

                              <button
                                onClick={() => onSpeakMessage(msg.text)}
                                className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/5 hover:text-zinc-200 text-xs transition-colors cursor-pointer"
                                title="Listen to Ritu"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>Listen</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {conversationState === 'THINKING' &&
                (!lastMessage || lastMessage.sender === 'user') && (
                  <div className="flex items-center gap-3.5">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF4E00] to-pink-600 flex items-center justify-center text-xs font-bold text-white shrink-0 animate-pulse">
                      R
                    </div>
                    <div className="px-4 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-zinc-300 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#FF4E00] animate-ping" />
                      <span>Ritu apna brain chala rahi hai...</span>
                    </div>
                  </div>
                )}

              {/* Suggested Follow-Up Chips */}
              {latestSuggestions.length > 0 && (
                <div className="pt-2 pl-11 flex flex-wrap gap-2">
                  {latestSuggestions.map((sug, idx) => (
                    <button
                      key={idx}
                      onClick={() => onSendMessage(sug)}
                      className="px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-[#FF4E00]/15 border border-white/10 hover:border-[#FF4E00]/40 text-xs text-zinc-300 hover:text-white transition-all cursor-pointer"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Bottom ChatGPT-Style Composer */}
        <div className="px-4 sm:px-6 pb-4 pt-2 bg-gradient-to-t from-[#050505] via-[#050505]/95 to-transparent">
          <div className="max-w-3xl mx-auto">
            {attachedDoc && (
              <div className="mb-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FF4E00]/15 border border-[#FF4E00]/35 text-xs text-orange-200">
                <Paperclip className="w-3.5 h-3.5 text-[#FF4E00]" />
                <span className="font-medium truncate max-w-[240px]">{attachedDoc.fileName}</span>
                <span className="text-[10px] text-orange-300/70">
                  ({Math.max(1, Math.round(attachedDoc.sizeBytes / 1024))} KB)
                </span>
                <button
                  type="button"
                  onClick={() => setAttachedDoc(null)}
                  className="p-0.5 rounded-md hover:bg-white/10 text-orange-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.json,.csv,.js,.ts,.tsx,.py,.html,.css,.sql,.cpp,.java,.log"
              onChange={handleFileUpload}
              className="hidden"
            />

            <div className="relative flex items-end gap-2 p-2 rounded-3xl bg-zinc-900/90 border border-white/15 focus-within:border-[#FF4E00]/60 shadow-2xl shadow-black/70 backdrop-blur-xl transition-all">
              <button
                type="button"
                onClick={onNewThread}
                className="sm:hidden p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-zinc-300 shrink-0 cursor-pointer"
                title="New Chat"
              >
                <Plus className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-all cursor-pointer shrink-0"
                title="Attach File (.txt, .csv, .json, .py, .js, .md)"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ask Ritu anything, attach a file, ya 'Seekho: X -> Y' se naya rule sikhayein..."
                className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder-zinc-500 py-2.5 px-2 resize-none max-h-40 leading-relaxed"
              />

              <button
                type="button"
                onClick={handleVoiceDictation}
                className={`p-2.5 rounded-2xl transition-all cursor-pointer shrink-0 ${
                  isDictating
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white'
                }`}
                title="Speak into Chat"
              >
                <Mic className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleSend}
                disabled={!input.trim() && !attachedDoc}
                className={`p-2.5 rounded-2xl transition-all shrink-0 cursor-pointer ${
                  input.trim() || attachedDoc
                    ? 'bg-gradient-to-r from-[#FF4E00] to-orange-600 text-white shadow-[0_0_16px_rgba(255,78,0,0.45)] active:scale-95'
                    : 'bg-white/5 text-zinc-600 cursor-not-allowed'
                }`}
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center mt-2 text-[11px] text-zinc-500">
              Ritu Sovereign OS v4.1 • 100% Khudka Self-Learning Brain (Zero API) • File Analyzer + Custom Teaching Active
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
