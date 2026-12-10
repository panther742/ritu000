import React from 'react';
import { VoiceName } from '../types';
import { Volume2, Check, X, Sparkles, Lock } from 'lucide-react';

interface RituVoiceModalProps {
  isOpen: boolean;
  currentVoice: VoiceName;
  onSelectVoice: (voice: VoiceName) => void;
  onClose: () => void;
}

export const RituVoiceModal: React.FC<RituVoiceModalProps> = ({
  isOpen,
  onSelectVoice,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md p-6 rounded-3xl bg-[#0a0a0a] border border-white/10 shadow-2xl shadow-black">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#FF4E00]/20 text-[#FF4E00]">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white/90">Ritu Permanent Voice</h3>
              <p className="text-xs text-emerald-400 font-medium">
                Signature Voice Permanently Saved &amp; Locked ✓
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Single Permanently Locked Signature Voice Card */}
        <div className="py-5 space-y-3">
          <button
            onClick={() => {
              onSelectVoice('RituCute15');
              onClose();
            }}
            className="w-full flex items-center justify-between p-4 rounded-2xl border bg-[#FF4E00]/15 border-[#FF4E00]/50 text-white shadow-lg shadow-[#FF4E00]/10 transition-all duration-200 cursor-pointer text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-sm bg-[#FF4E00] text-white shadow-md shadow-[#FF4E00]/30">
                R
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-white">Ritu Signature Voice</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" />
                    Permanent
                  </span>
                </div>
                <p className="text-xs text-white/70 mt-1">
                  Kokoro-82M Neural Girl Voice (`hf_alpha` • 24kHz)
                </p>
                <p className="text-[11px] text-white/45 mt-0.5">
                  Same voice locked across Hindi, Hinglish &amp; English forever
                </p>
              </div>
            </div>

            <div className="w-7 h-7 rounded-full bg-[#FF4E00] text-white flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 stroke-[2.5]" />
            </div>
          </button>
        </div>

        {/* Footer Info */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/45">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#FF4E00]" />
            Saved permanently on device Vault + Neural Engine
          </span>
          <span className="text-emerald-400 font-semibold">Always Same Voice</span>
        </div>
      </div>
    </div>
  );
};
