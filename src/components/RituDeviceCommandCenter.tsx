/**
 * RITU UNIVERSAL PC & MOBILE CONTROL HUB (100% Zero External API)
 *
 * Gives the user 1-click & natural command control over:
 * 1. PC / Windows Desktop (Apps, Folders, Volume Slider, Media Transport, Keyboard/Mouse, Screenshot, 1-Click Bridge Agent Download)
 * 2. Mobile / Android & iOS (Phone Dialer, WhatsApp, SMS, Maps Navigation, Flashlight/Torch, Vibrate, Wake Lock, Share, Location)
 * 3. Cross-Device Live Sync Mesh (View connected PC & Mobile sessions on `/api/devices` & send remote commands between them!)
 */

import React, { useState, useEffect } from 'react';
import { BridgeDiagnostics, ConnectedDeviceNode } from '../types';
import { DesktopBridge } from '../lib/DesktopBridge';
import { MobileBridge } from '../lib/MobileBridge';
import {
  Monitor,
  Smartphone,
  Volume2,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  VolumeX,
  Folder,
  Camera,
  Phone,
  MessageCircle,
  MapPin,
  Flashlight,
  Vibrate,
  Maximize,
  Share2,
  Download,
  RefreshCw,
  CheckCircle2,
  Wifi,
  Terminal,
  FileText,
  Calculator,
  Compass,
  Code2,
  Music,
  Send,
  Lock,
} from 'lucide-react';

interface RituDeviceCommandCenterProps {
  onExecuteCommand: (naturalCmd: string) => void;
}

export const RituDeviceCommandCenter: React.FC<RituDeviceCommandCenterProps> = ({
  onExecuteCommand,
}) => {
  const [tab, setTab] = useState<'all' | 'pc' | 'mobile' | 'mesh'>('all');
  const [pcDiag, setPcDiag] = useState<BridgeDiagnostics>(() =>
    DesktopBridge.getInstance().getDiagnostics()
  );
  const [devices, setDevices] = useState<ConnectedDeviceNode[]>(() =>
    MobileBridge.getInstance().getConnectedDevices()
  );
  const [volume, setVolume] = useState<number>(65);
  const [phoneInput, setPhoneInput] = useState('');
  const [waMessage, setWaMessage] = useState('Namaste from Ritu Sovereign OS!');
  const [mapsDest, setMapsDest] = useState('');
  const [pcTypeInput, setPcTypeInput] = useState('');
  const [actionToast, setActionToast] = useState<string | null>(null);

  const desktopBridge = DesktopBridge.getInstance();
  const mobileBridge = MobileBridge.getInstance();

  useEffect(() => {
    const unsubDiag = desktopBridge.onDiagnosticsChange((d) => setPcDiag(d));
    const unsubDev = mobileBridge.onDevicesChange((list) => setDevices(list));
    return () => {
      unsubDiag();
      unsubDev();
    };
  }, []);

  const showNotice = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3200);
  };

  const runMobileDirect = async (action: string, args: Record<string, any> = {}) => {
    const res = await mobileBridge.executeMobileAction(action, args);
    showNotice(res.message);
  };

  const isPcConnected = pcDiag.state === 'connected';

  const pcApps = [
    { name: 'Notepad', cmd: 'Open Notepad', icon: <FileText className="w-4 h-4 text-amber-400" /> },
    { name: 'Chrome', cmd: 'Open Chrome', icon: <Compass className="w-4 h-4 text-sky-400" /> },
    { name: 'VS Code', cmd: 'Open VS Code', icon: <Code2 className="w-4 h-4 text-blue-400" /> },
    { name: 'Calculator', cmd: 'Open Calculator', icon: <Calculator className="w-4 h-4 text-emerald-400" /> },
    { name: 'Spotify', cmd: 'Open Spotify', icon: <Music className="w-4 h-4 text-green-400" /> },
    { name: 'Terminal', cmd: 'Open Terminal', icon: <Terminal className="w-4 h-4 text-orange-400" /> },
    { name: 'Downloads', cmd: 'Open Downloads folder', icon: <Folder className="w-4 h-4 text-yellow-400" /> },
    { name: 'Documents', cmd: 'Open Documents folder', icon: <Folder className="w-4 h-4 text-pink-400" /> },
  ];

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 z-10 select-none">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Hero Banner */}
        <div className="p-5 rounded-3xl bg-gradient-to-r from-zinc-900/95 via-zinc-900/80 to-zinc-950 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xl">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF4E00]/15 border border-[#FF4E00]/30 text-[11px] font-bold text-orange-300 mb-2">
              <span>⚡ Universal OS Hardware Controller • Zero API</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              PC + Mobile Command Center
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1">
              Control Windows Desktop apps, media, volume, folders, AND Mobile calls, WhatsApp, Torch, Vibration, Maps & Cross-Device Mesh from one OS.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-black/50 p-1.5 rounded-2xl border border-white/10 self-start">
            {(
              [
                { id: 'all', label: 'All Controls' },
                { id: 'pc', label: 'PC / Windows' },
                { id: 'mobile', label: 'Mobile OS' },
                { id: 'mesh', label: `Sync (${devices.length})` },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#FF4E00] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Action Feedback Toast */}
        {actionToast && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 text-xs font-medium flex items-center gap-2.5 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{actionToast}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ==========================================
              SECTION 1: PC / WINDOWS DESKTOP CONTROL
             ========================================== */}
          {(tab === 'all' || tab === 'pc') && (
            <div className="p-5 rounded-3xl bg-zinc-950/85 border border-white/10 space-y-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-orange-500/15 text-[#FF4E00]">
                    <Monitor className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">PC / Windows Control</h2>
                    <div className="flex items-center gap-1.5 text-[11px] mt-0.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isPcConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                        }`}
                      />
                      <span className={isPcConnected ? 'text-emerald-300' : 'text-amber-300'}>
                        {isPcConnected
                          ? `Native Bridge Connected (${pcDiag.pingLatencyMs ?? 1}ms)`
                          : 'Browser Mode (Run Local Bridge on PC for Native EXE Control)'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      desktopBridge.wakeDesktopBridge();
                      showNotice('Attempting to wake local Windows Bridge (ws://127.0.0.1:49215)...');
                    }}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white cursor-pointer"
                    title="Reconnect PC Bridge"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <a
                    href="/api/bridge/download-script"
                    download="ritu-desktop-bridge.py"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF4E00]/20 hover:bg-[#FF4E00]/30 border border-[#FF4E00]/40 text-orange-200 text-xs font-semibold"
                    title="Download Local Python PC Bridge (Zero API)"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PC Agent</span>
                  </a>
                </div>
              </div>

              {/* PC Quick App & Folder Launcher */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2.5">
                  Launch PC Apps & Folders
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {pcApps.map((app) => (
                    <button
                      key={app.name}
                      onClick={() => {
                        onExecuteCommand(app.cmd);
                        showNotice(`Dispatched PC Command: ${app.cmd}`);
                      }}
                      className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 flex items-center gap-2 text-xs font-medium text-zinc-200 transition-all cursor-pointer"
                    >
                      {app.icon}
                      <span className="truncate">{app.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* PC Media & Master Volume */}
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-300 flex items-center gap-1.5">
                    <Volume2 className="w-4 h-4 text-[#FF4E00]" />
                    System Volume ({volume}%)
                  </span>
                  <button
                    onClick={() => {
                      onExecuteCommand(`Set volume ${volume}%`);
                      showNotice(`PC Volume set to ${volume}%`);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#FF4E00] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-full accent-[#FF4E00] cursor-pointer"
                />

                {/* Media Transport Buttons */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() => onExecuteCommand('Previous song')}
                    className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-200 cursor-pointer"
                    title="Previous Track"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onExecuteCommand('Play karo')}
                    className="flex-1 py-2 rounded-xl bg-[#FF4E00]/20 hover:bg-[#FF4E00]/30 border border-[#FF4E00]/40 flex items-center justify-center text-[#FF4E00] cursor-pointer"
                    title="Play / Resume"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onExecuteCommand('Stop karo')}
                    className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-200 cursor-pointer"
                    title="Pause Media"
                  >
                    <Pause className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onExecuteCommand('Next song')}
                    className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-200 cursor-pointer"
                    title="Next Track"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onExecuteCommand('Mute karo')}
                    className="flex-1 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 flex items-center justify-center text-rose-300 cursor-pointer"
                    title="Mute Audio"
                  >
                    <VolumeX className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Remote Keyboard Type & Screenshot */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex gap-1.5">
                  <input
                    value={pcTypeInput}
                    onChange={(e) => setPcTypeInput(e.target.value)}
                    placeholder="Type text into active PC window..."
                    className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                  />
                  <button
                    onClick={() => {
                      if (!pcTypeInput.trim()) return;
                      onExecuteCommand(`type "${pcTypeInput.trim()}"`);
                      showNotice(`Sent keystrokes to PC: "${pcTypeInput.trim()}"`);
                      setPcTypeInput('');
                    }}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                  >
                    Type
                  </button>
                </div>
                <button
                  onClick={() => {
                    onExecuteCommand('Take screenshot');
                    showNotice('Triggered PC Screenshot capture!');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5 text-[#FF4E00]" />
                  <span>Screenshot</span>
                </button>
              </div>
            </div>
          )}

          {/* ==========================================
              SECTION 2: MOBILE (ANDROID & iOS) CONTROL
             ========================================== */}
          {(tab === 'all' || tab === 'mobile') && (
            <div className="p-5 rounded-3xl bg-zinc-950/85 border border-white/10 space-y-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-violet-500/15 text-violet-400">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Mobile Control (Android & iOS)
                    </h2>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Direct Hardware APIs, Calls, WhatsApp, Maps, Torch, Vibration & PWA Mode
                    </p>
                  </div>
                </div>
              </div>

              {/* Hardware Action Grid */}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2.5">
                  Hardware & OS Toggles
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => runMobileDirect('toggleFlashlight')}
                    className="p-3 rounded-xl bg-white/[0.04] hover:bg-amber-500/15 border border-white/10 flex items-center gap-2 text-xs font-medium text-zinc-200 cursor-pointer"
                  >
                    <Flashlight className="w-4 h-4 text-amber-400" />
                    <span>Torch / LED</span>
                  </button>

                  <button
                    onClick={() => runMobileDirect('vibrateDevice')}
                    className="p-3 rounded-xl bg-white/[0.04] hover:bg-violet-500/15 border border-white/10 flex items-center gap-2 text-xs font-medium text-zinc-200 cursor-pointer"
                  >
                    <Vibrate className="w-4 h-4 text-violet-400" />
                    <span>Vibrate Phone</span>
                  </button>

                  <button
                    onClick={() => runMobileDirect('toggleWakeLock')}
                    className="p-3 rounded-xl bg-white/[0.04] hover:bg-emerald-500/15 border border-white/10 flex items-center gap-2 text-xs font-medium text-zinc-200 cursor-pointer"
                  >
                    <Lock className="w-4 h-4 text-emerald-400" />
                    <span>Keep Awake</span>
                  </button>

                  <button
                    onClick={() => runMobileDirect('toggleFullscreen')}
                    className="p-3 rounded-xl bg-white/[0.04] hover:bg-sky-500/15 border border-white/10 flex items-center gap-2 text-xs font-medium text-zinc-200 cursor-pointer"
                  >
                    <Maximize className="w-4 h-4 text-sky-400" />
                    <span>Fullscreen OS</span>
                  </button>

                  <button
                    onClick={() => runMobileDirect('getCurrentLocation')}
                    className="p-3 rounded-xl bg-white/[0.04] hover:bg-rose-500/15 border border-white/10 flex items-center gap-2 text-xs font-medium text-zinc-200 cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-rose-400" />
                    <span>GPS Location</span>
                  </button>

                  <button
                    onClick={() =>
                      runMobileDirect('shareContent', {
                        title: 'Ritu Sovereign OS',
                        text: 'Using my own Zero-API AI OS!',
                      })
                    }
                    className="p-3 rounded-xl bg-white/[0.04] hover:bg-pink-500/15 border border-white/10 flex items-center gap-2 text-xs font-medium text-zinc-200 cursor-pointer"
                  >
                    <Share2 className="w-4 h-4 text-pink-400" />
                    <span>Native Share</span>
                  </button>
                </div>
              </div>

              {/* Phone Dialer + WhatsApp + SMS Composer */}
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Instant Call, WhatsApp & SMS
                </div>
                <input
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="Enter phone number (e.g. +919876543210)"
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
                <input
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder="Message text for WhatsApp / SMS..."
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white outline-none"
                />
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    onClick={() => runMobileDirect('makePhoneCall', { phoneNumber: phoneInput })}
                    className="py-2 px-3 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </button>
                  <button
                    onClick={() =>
                      runMobileDirect('sendWhatsApp', {
                        phoneNumber: phoneInput,
                        message: waMessage,
                      })
                    }
                    className="py-2 px-3 rounded-xl bg-green-600/80 hover:bg-green-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                  <button
                    onClick={() =>
                      runMobileDirect('sendSMS', {
                        phoneNumber: phoneInput,
                        message: waMessage,
                      })
                    }
                    className="py-2 px-3 rounded-xl bg-sky-600/80 hover:bg-sky-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>SMS</span>
                  </button>
                </div>
              </div>

              {/* Maps Navigation Launcher */}
              <div className="flex gap-2">
                <input
                  value={mapsDest}
                  onChange={(e) => setMapsDest(e.target.value)}
                  placeholder="Navigate to city, place, or address..."
                  className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white outline-none"
                />
                <button
                  onClick={() =>
                    runMobileDirect('openMapsNavigation', {
                      destination: mapsDest || 'Ahmedabad',
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#FF4E00] hover:bg-orange-600 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Maps</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ==========================================
            SECTION 3: CROSS-DEVICE SYNC MESH (PC <-> MOBILE)
           ========================================== */}
        {(tab === 'all' || tab === 'mesh') && (
          <div className="p-5 rounded-3xl bg-zinc-950/85 border border-white/10 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <Wifi className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Live Cross-Device Mesh (Open Same URL on PC & Mobile!)
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Jab aap Ritu OS ko apne PC aur Mobile dono browser mein kholte hain, dono devices automatic sync ho jate hain aur ek-dusre ko remote control kar sakte hain!
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {devices.length === 0 ? (
                <div className="text-xs text-zinc-400 p-3">Connecting to Ritu Device Mesh...</div>
              ) : (
                devices.map((dev) => (
                  <div
                    key={dev.id}
                    className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {dev.deviceType === 'mobile' ? (
                        <Smartphone className="w-5 h-5 text-violet-400 shrink-0" />
                      ) : (
                        <Monitor className="w-5 h-5 text-[#FF4E00] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{dev.name}</div>
                        <div className="text-[11px] text-zinc-400 truncate">
                          {dev.platform} • Battery: {dev.batteryLevel ?? 100}%
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        mobileBridge.sendCrossDeviceCommand(dev.id, 'vibrateDevice', {
                          pattern: [300, 100, 300],
                        });
                        showNotice(`Sent Ping / Vibrate signal to ${dev.name}!`);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-[11px] font-semibold cursor-pointer shrink-0"
                    >
                      Ping
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
