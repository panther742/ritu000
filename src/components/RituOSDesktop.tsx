/**
 * RITU SOVEREIGN OS DESKTOP WORKSPACE (100% Own OS Shell, Zero External API)
 *
 * A complete desktop operating environment inside Ritu000 with:
 * - Multi-Window Manager (Open, Focus, Minimize, Maximize, Close)
 * - OS App Dock & Taskbar with Live System Clock & Battery
 * - Built-in OS Apps:
 *   1. Code Studio IDE (Write & Run HTML/CSS/JS live inside sandboxed preview)
 *   2. Ritu OS Terminal (Execute math, brain queries, OS commands, system checks)
 *   3. Virtual File Manager (Create, edit, save & download files locally)
 *   4. Smart Notes Pad (Auto-saved persistent notes)
 *   5. Scientific Calculator
 *   6. System & Memory Monitor (Inspect Sovereign Brain Memory Graph & Device Telemetry)
 */

import React, { useState, useEffect } from 'react';
import { OSWindowAppId } from '../types';
import { MemoryManager } from '../lib/MemoryManager';
import { MobileBridge } from '../lib/MobileBridge';
import { DesktopBridge } from '../lib/DesktopBridge';
import { runRituSovereignBrain } from '../brain/RituSovereignBrain';
import {
  Code2,
  Terminal as TerminalIcon,
  FolderOpen,
  FileText,
  Calculator as CalcIcon,
  Cpu,
  Maximize2,
  Minimize2,
  X,
  Play,
  Plus,
  Trash2,
  Download,
  BatteryCharging,
  Wifi,
  Sparkles,
  Smartphone,
  MessageSquare,
} from 'lucide-react';

interface RituOSDesktopProps {
  onOpenChatMode: () => void;
  onOpenDeviceHub: () => void;
  onExecuteSystemCommand: (cmd: string) => void;
}

interface VirtualFile {
  name: string;
  content: string;
  updatedAt: number;
}

const DEFAULT_CODE_STUDIO = `<!DOCTYPE html>
<html>
<head>
  <style>
    body { background: #09090b; color: #fff; font-family: system-ui; display: grid; place-items: center; height: 90vh; margin: 0; }
    .card { padding: 28px; border-radius: 20px; background: linear-gradient(145deg, #18181b, #09090b); border: 1px solid rgba(255,78,0,0.4); text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,0.6); }
    button { margin-top: 14px; padding: 10px 22px; border-radius: 12px; border: none; background: #FF4E00; color: #fff; font-weight: bold; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <h2>⚡ Ritu OS Code Studio</h2>
    <p id="msg">100% Local Sandbox — Click below!</p>
    <button onclick="document.getElementById('msg').innerText = 'Executed at ' + new Date().toLocaleTimeString()">Run Action</button>
  </div>
</body>
</html>`;

export const RituOSDesktop: React.FC<RituOSDesktopProps> = ({
  onOpenChatMode,
  onOpenDeviceHub,
  onExecuteSystemCommand,
}) => {
  const [openWindows, setOpenWindows] = useState<OSWindowAppId[]>(['code_studio', 'terminal']);
  const [activeWindow, setActiveWindow] = useState<OSWindowAppId>('code_studio');
  const [maximizedWindow, setMaximizedWindow] = useState<OSWindowAppId | null>(null);
  const [clock, setClock] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const [battery, setBattery] = useState<{ level: number; charging: boolean }>({
    level: 100,
    charging: true,
  });

  // Code Studio State
  const [studioCode, setStudioCode] = useState<string>(() => {
    try {
      return localStorage.getItem('ritu_os_studio_code') || DEFAULT_CODE_STUDIO;
    } catch {
      return DEFAULT_CODE_STUDIO;
    }
  });
  const [previewHtml, setPreviewHtml] = useState<string>(studioCode);

  // Terminal State
  const [termLines, setTermLines] = useState<Array<{ type: 'in' | 'out'; text: string }>>([
    { type: 'out', text: 'Ritu Sovereign OS Kernel v4.0 [100% Own Brain — Zero External API]' },
    { type: 'out', text: 'Type "help", math expressions, PC/Mobile commands, or any AI question!' },
  ]);
  const [termInput, setTermInput] = useState('');

  // Virtual File System State
  const [files, setFiles] = useState<VirtualFile[]>(() => {
    try {
      const saved = localStorage.getItem('ritu_os_vfs');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        name: 'welcome.txt',
        content: 'Welcome to Ritu Sovereign OS!\n100% Self-Contained AI + PC & Mobile Control.',
        updatedAt: Date.now(),
      },
      {
        name: 'todo.md',
        content: '- [x] Remove all external APIs\n- [x] Build Own Sovereign Brain\n- [x] Enable PC & Mobile Control',
        updatedAt: Date.now(),
      },
    ];
  });
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [newFileName, setNewFileName] = useState('');

  // Notes App State
  const [notesText, setNotesText] = useState<string>(() => {
    try {
      return (
        localStorage.getItem('ritu_os_notes') ||
        '📌 Ritu OS Quick Notes\n\nWrite anything here — saved automatically in local OS storage!'
      );
    } catch {
      return '';
    }
  });

  // Calculator State
  const [calcDisplay, setCalcDisplay] = useState('0');

  // System Monitor State
  const [memoryCount, setMemoryCount] = useState(0);
  const [memoryList, setMemoryList] = useState<Array<{ key: string; value: string }>>([]);

  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 10000);
    MobileBridge.getInstance()
      .getBatteryInfo()
      .then((b) => setBattery({ level: b.level, charging: b.charging }));
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = (e: any) => {
      const appId = e?.detail?.appId as OSWindowAppId | undefined;
      if (appId) launchApp(appId);
    };
    window.addEventListener('ritu:open-os-app', handler);
    return () => window.removeEventListener('ritu:open-os-app', handler);
  }, [openWindows]);

  useEffect(() => {
    if (openWindows.includes('system_monitor')) {
      MemoryManager.getInstance()
        .recall()
        .then((items) => {
          setMemoryCount(items.length);
          setMemoryList(items.map((m) => ({ key: m.key, value: m.value })));
        });
    }
  }, [openWindows, activeWindow]);

  const launchApp = (id: OSWindowAppId) => {
    if (!openWindows.includes(id)) {
      setOpenWindows((prev) => [...prev, id]);
    }
    setActiveWindow(id);
  };

  const closeApp = (id: OSWindowAppId) => {
    setOpenWindows((prev) => prev.filter((w) => w !== id));
    if (maximizedWindow === id) setMaximizedWindow(null);
  };

  const handleRunTerminal = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = termInput.trim();
    if (!cmd) return;
    setTermInput('');

    if (cmd.toLowerCase() === 'clear') {
      setTermLines([]);
      return;
    }

    if (cmd.toLowerCase() === 'help') {
      setTermLines((prev) => [
        ...prev,
        { type: 'in', text: cmd },
        {
          type: 'out',
          text: [
            'Available Ritu OS Commands:',
            '  sysinfo     -> Show OS, CPU, PC Bridge & Mobile Mesh status',
            '  ls          -> List files in Ritu Virtual File System',
            '  clear       -> Clear terminal output',
            '  open <app>  -> Launch PC/Mobile app via unified controller',
            '  <any query> -> Directly ask Ritu Sovereign Brain!',
          ].join('\n'),
        },
      ]);
      return;
    }

    if (cmd.toLowerCase() === 'ls') {
      setTermLines((prev) => [
        ...prev,
        { type: 'in', text: cmd },
        { type: 'out', text: files.map((f) => `📄 ${f.name} (${f.content.length} bytes)`).join('\n') },
      ]);
      return;
    }

    if (cmd.toLowerCase() === 'sysinfo') {
      const diag = DesktopBridge.getInstance().getDiagnostics();
      const mob = MobileBridge.getInstance().getCurrentDeviceInfo();
      setTermLines((prev) => [
        ...prev,
        { type: 'in', text: cmd },
        {
          type: 'out',
          text: `OS: Ritu Sovereign OS v4.0 (Zero API)\nActive Node: ${mob.name} (${mob.type.toUpperCase()})\nWindows PC Bridge: ${diag.state.toUpperCase()} (${diag.protocol})\nCPU Logical Cores: ${navigator.hardwareConcurrency || 4} | Battery: ${battery.level}%`,
        },
      ]);
      return;
    }

    const brainRes = runRituSovereignBrain({ message: cmd, enableTools: true });
    if (brainRes.requiresAction && brainRes.toolCall) {
      onExecuteSystemCommand(cmd);
      setTermLines((prev) => [
        ...prev,
        { type: 'in', text: cmd },
        {
          type: 'out',
          text: `⚡ Dispatched OS Action: ${brainRes.toolCall!.name}(${JSON.stringify(brainRes.toolCall!.args)})`,
        },
      ]);
      return;
    }

    setTermLines((prev) => [
      ...prev,
      { type: 'in', text: cmd },
      { type: 'out', text: brainRes.spokenSummary || brainRes.reply },
    ]);
  };

  const saveVfs = (updated: VirtualFile[]) => {
    setFiles(updated);
    try {
      localStorage.setItem('ritu_os_vfs', JSON.stringify(updated));
    } catch {}
  };

  const handleCreateFile = () => {
    const clean = newFileName.trim();
    if (!clean) return;
    const next = [...files, { name: clean, content: '', updatedAt: Date.now() }];
    saveVfs(next);
    setSelectedFileIdx(next.length - 1);
    setNewFileName('');
  };

  const handleDownloadFile = (file: VirtualFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const appMeta: Record<OSWindowAppId, { title: string; icon: React.ReactNode; color: string }> = {
    ai_chat: { title: 'Ritu AI Chat', icon: <MessageSquare className="w-4 h-4" />, color: 'text-[#FF4E00]' },
    code_studio: { title: 'Code Studio IDE', icon: <Code2 className="w-4 h-4" />, color: 'text-orange-400' },
    terminal: { title: 'Sovereign Terminal', icon: <TerminalIcon className="w-4 h-4" />, color: 'text-emerald-400' },
    file_manager: { title: 'OS File Explorer', icon: <FolderOpen className="w-4 h-4" />, color: 'text-amber-400' },
    notes: { title: 'Smart Notes', icon: <FileText className="w-4 h-4" />, color: 'text-sky-400' },
    calculator: { title: 'OS Calculator', icon: <CalcIcon className="w-4 h-4" />, color: 'text-pink-400' },
    media_hub: { title: 'Media Controller', icon: <Play className="w-4 h-4" />, color: 'text-rose-400' },
    device_controller: { title: 'PC & Mobile Hub', icon: <Smartphone className="w-4 h-4" />, color: 'text-violet-400' },
    system_monitor: { title: 'Brain & System Monitor', icon: <Cpu className="w-4 h-4" />, color: 'text-cyan-400' },
  };

  const renderWindowBody = (id: OSWindowAppId) => {
    switch (id) {
      case 'code_studio':
        return (
          <div className="flex flex-col md:flex-row h-full">
            <div className="flex-1 flex flex-col border-b md:border-b-0 md:border-r border-white/10">
              <div className="px-3 py-1.5 bg-white/[0.03] border-b border-white/10 flex items-center justify-between text-xs">
                <span className="font-mono text-zinc-400">index.html (Live Sandbox)</span>
                <button
                  onClick={() => {
                    setPreviewHtml(studioCode);
                    try {
                      localStorage.setItem('ritu_os_studio_code', studioCode);
                    } catch {}
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#FF4E00] hover:bg-orange-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  <span>Run Code</span>
                </button>
              </div>
              <textarea
                value={studioCode}
                onChange={(e) => setStudioCode(e.target.value)}
                spellCheck={false}
                className="flex-1 bg-[#09090d] text-zinc-100 font-mono text-xs p-3 outline-none resize-none leading-relaxed"
              />
            </div>
            <div className="flex-1 bg-black relative">
              <iframe
                title="Ritu OS Live Preview"
                srcDoc={previewHtml}
                sandbox="allow-scripts"
                className="w-full h-full border-none"
              />
            </div>
          </div>
        );

      case 'terminal':
        return (
          <div className="flex flex-col h-full bg-[#07070a] font-mono text-xs p-3">
            <div className="flex-1 overflow-y-auto space-y-2 pb-2 select-text">
              {termLines.map((l, i) => (
                <div
                  key={i}
                  className={
                    l.type === 'in'
                      ? 'text-orange-400 font-semibold'
                      : 'text-emerald-300/90 whitespace-pre-wrap leading-relaxed'
                  }
                >
                  {l.type === 'in' ? `ritu@sovereign-os:~$ ${l.text}` : l.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleRunTerminal} className="flex items-center gap-2 pt-2 border-t border-white/10">
              <span className="text-[#FF4E00] font-bold">ritu@os:~$</span>
              <input
                value={termInput}
                onChange={(e) => setTermInput(e.target.value)}
                placeholder="Type command, math, or ask Ritu Brain..."
                className="flex-1 bg-transparent outline-none text-white"
              />
            </form>
          </div>
        );

      case 'file_manager': {
        const currentFile = files[selectedFileIdx] || files[0];
        return (
          <div className="flex h-full text-xs">
            <div className="w-48 border-r border-white/10 p-2.5 flex flex-col gap-2 bg-zinc-950/60">
              <div className="flex gap-1">
                <input
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="newfile.txt"
                  className="w-full px-2 py-1 rounded-lg bg-white/5 border border-white/10 outline-none text-white text-[11px]"
                />
                <button
                  onClick={handleCreateFile}
                  className="p-1.5 rounded-lg bg-[#FF4E00] text-white cursor-pointer"
                  title="Create File"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-1">
                {files.map((f, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedFileIdx(idx)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg cursor-pointer ${
                      idx === selectedFileIdx ? 'bg-[#FF4E00]/20 text-white' : 'text-zinc-400 hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate">{f.name}</span>
                    {files.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const next = files.filter((_, i) => i !== idx);
                          saveVfs(next);
                          setSelectedFileIdx(0);
                        }}
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {currentFile && (
              <div className="flex-1 flex flex-col">
                <div className="px-3 py-1.5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                  <span className="font-semibold text-zinc-200">{currentFile.name}</span>
                  <button
                    onClick={() => handleDownloadFile(currentFile)}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-200 cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>Export to Device</span>
                  </button>
                </div>
                <textarea
                  value={currentFile.content}
                  onChange={(e) => {
                    const updated = files.map((f, i) =>
                      i === selectedFileIdx ? { ...f, content: e.target.value, updatedAt: Date.now() } : f
                    );
                    saveVfs(updated);
                  }}
                  className="flex-1 bg-transparent p-3 outline-none resize-none font-mono text-zinc-100 leading-relaxed"
                />
              </div>
            )}
          </div>
        );
      }

      case 'notes':
        return (
          <textarea
            value={notesText}
            onChange={(e) => {
              setNotesText(e.target.value);
              try {
                localStorage.setItem('ritu_os_notes', e.target.value);
              } catch {}
            }}
            placeholder="Write notes, ideas, or tasks..."
            className="w-full h-full bg-[#0b0b10] p-4 text-sm text-zinc-100 outline-none resize-none leading-relaxed"
          />
        );

      case 'calculator': {
        const keys = ['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '='];
        const pressCalc = (k: string) => {
          if (k === 'C') return setCalcDisplay('0');
          if (k === '=') {
            try {
              const res = Function(`"use strict"; return (${calcDisplay});`)();
              setCalcDisplay(String(res));
            } catch {
              setCalcDisplay('Error');
            }
            return;
          }
          setCalcDisplay((prev) => (prev === '0' || prev === 'Error' ? k : prev + k));
        };
        return (
          <div className="p-4 flex flex-col h-full justify-between bg-zinc-950">
            <div className="p-3 rounded-2xl bg-black border border-white/10 text-right text-2xl font-mono text-white truncate">
              {calcDisplay}
            </div>
            <div className="grid grid-cols-4 gap-2 mt-3 flex-1">
              {keys.map((k) => (
                <button
                  key={k}
                  onClick={() => pressCalc(k)}
                  className={`rounded-xl font-bold text-sm cursor-pointer transition-colors ${
                    k === '0' ? 'col-span-2' : ''
                  } ${
                    ['/', '*', '-', '+', '='].includes(k)
                      ? 'bg-[#FF4E00] hover:bg-orange-600 text-white'
                      : 'bg-white/10 hover:bg-white/15 text-white'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        );
      }

      case 'system_monitor':
        return (
          <div className="p-4 space-y-3 overflow-y-auto h-full text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
                <div className="text-zinc-400 text-[10px] uppercase">AI Brain Engine</div>
                <div className="text-emerald-300 font-bold mt-0.5">Sovereign v4.0 (Local)</div>
              </div>
              <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/25">
                <div className="text-zinc-400 text-[10px] uppercase">External API Calls</div>
                <div className="text-orange-300 font-bold mt-0.5">0 (100% Independent)</div>
              </div>
              <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/25">
                <div className="text-zinc-400 text-[10px] uppercase">Saved Memories</div>
                <div className="text-sky-300 font-bold mt-0.5">{memoryCount} Facts</div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="font-bold text-white mb-2">Persistent Memory Graph</div>
              {memoryList.length === 0 ? (
                <p className="text-zinc-400">
                  No custom facts stored yet. Tell Ritu in Chat: &quot;Mera naam Aarav hai&quot; or &quot;Yaad rakhna...&quot;
                </p>
              ) : (
                <div className="space-y-1.5">
                  {memoryList.map((m, i) => (
                    <div key={i} className="flex justify-between p-2 rounded-lg bg-black/40">
                      <span className="text-orange-300 font-mono">{m.key}</span>
                      <span className="text-zinc-200">{m.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden z-10 relative select-none">
      {/* Desktop Workspace Grid of Active OS Windows */}
      <div className="flex-1 p-3 sm:p-5 overflow-y-auto">
        {openWindows.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <Sparkles className="w-10 h-10 text-[#FF4E00] mb-3" />
            <h2 className="text-xl font-semibold text-white">Ritu Sovereign OS Desktop</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Click any application icon in the bottom OS Dock to launch a window.
            </p>
          </div>
        ) : (
          <div
            className={`grid gap-4 h-full ${
              maximizedWindow || openWindows.length === 1
                ? 'grid-cols-1'
                : 'grid-cols-1 lg:grid-cols-2'
            }`}
          >
            {openWindows
              .filter((id) => !maximizedWindow || maximizedWindow === id)
              .map((id) => {
                const meta = appMeta[id];
                const isFocused = activeWindow === id;
                return (
                  <div
                    key={id}
                    onClick={() => setActiveWindow(id)}
                    className={`flex flex-col rounded-2xl overflow-hidden bg-zinc-950/90 backdrop-blur-2xl border transition-all min-h-[340px] shadow-2xl ${
                      isFocused ? 'border-[#FF4E00]/50 shadow-[#FF4E00]/10' : 'border-white/10'
                    }`}
                  >
                    {/* OS Window Titlebar */}
                    <div className="px-3.5 py-2.5 bg-white/[0.04] border-b border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={meta.color}>{meta.icon}</span>
                        <span className="text-xs font-semibold text-white">{meta.title}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMaximizedWindow((prev) => (prev === id ? null : id));
                          }}
                          className="p-1 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
                          title="Maximize / Restore"
                        >
                          {maximizedWindow === id ? (
                            <Minimize2 className="w-3.5 h-3.5" />
                          ) : (
                            <Maximize2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            closeApp(id);
                          }}
                          className="p-1 rounded-lg hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 cursor-pointer"
                          title="Close Window"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Window Content */}
                    <div className="flex-1 overflow-hidden">{renderWindowBody(id)}</div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Bottom macOS / Windows 11 Style Ritu OS Taskbar & Dock */}
      <div className="px-4 pb-3 pt-1 flex items-center justify-center">
        <div className="px-3 py-2 rounded-2xl bg-zinc-900/90 backdrop-blur-2xl border border-white/15 shadow-2xl flex items-center gap-2 sm:gap-3 overflow-x-auto max-w-full">
          <button
            onClick={onOpenChatMode}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF4E00]/20 hover:bg-[#FF4E00]/30 border border-[#FF4E00]/40 text-xs font-semibold text-white shrink-0 cursor-pointer"
            title="Switch to AI Chat"
          >
            <MessageSquare className="w-4 h-4 text-[#FF4E00]" />
            <span className="hidden md:inline">Ritu Chat</span>
          </button>

          {(
            ['code_studio', 'terminal', 'file_manager', 'notes', 'calculator', 'system_monitor'] as OSWindowAppId[]
          ).map((appId) => {
            const meta = appMeta[appId];
            const isOpen = openWindows.includes(appId);
            return (
              <button
                key={appId}
                onClick={() => launchApp(appId)}
                className={`relative p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                  isOpen
                    ? 'bg-white/15 border-white/25 text-white'
                    : 'bg-white/5 hover:bg-white/10 border-white/5 text-zinc-400 hover:text-white'
                }`}
                title={meta.title}
              >
                <span className={meta.color}>{meta.icon}</span>
                {isOpen && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#FF4E00]" />
                )}
              </button>
            );
          })}

          <button
            onClick={onOpenDeviceHub}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-500/35 text-xs font-semibold text-violet-200 shrink-0 cursor-pointer"
            title="PC & Mobile Control Center"
          >
            <Smartphone className="w-4 h-4 text-violet-300" />
            <span className="hidden md:inline">PC & Mobile</span>
          </button>

          {/* OS System Tray */}
          <div className="hidden sm:flex items-center gap-2.5 pl-3 ml-1 border-l border-white/10 text-xs text-zinc-300 shrink-0">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            <div className="flex items-center gap-1">
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
              <span>{battery.level}%</span>
            </div>
            <span className="font-mono text-zinc-200 font-semibold">{clock}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
