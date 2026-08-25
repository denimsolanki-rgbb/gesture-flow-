import React from 'react';
import { X, Keyboard, Sparkles, Command } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { key: 'Space', action: 'Play / Pause active media or auto-slideshow', category: 'Playback' },
  { key: 'Arrow Left', action: 'Previous track / previous slide / navigate left', category: 'Navigation' },
  { key: 'Arrow Right', action: 'Next track / next slide / navigate right', category: 'Navigation' },
  { key: 'Arrow Up', action: 'Scroll feed upward or increase volume', category: 'Control' },
  { key: 'Arrow Down', action: 'Scroll feed downward or decrease volume', category: 'Control' },
  { key: 'G', action: 'Toggle Gesture Recognition ON / OFF', category: 'System' },
  { key: 'C', action: 'Toggle Camera Device ON / OFF', category: 'System' },
  { key: 'S', action: 'Open Application Settings & Mapping editor', category: 'System' },
  { key: 'D', action: 'Toggle Developer Debug Diagnostics Drawer', category: 'System' },
  { key: 'Escape', action: 'Emergency Stop / Close active modal dialogues', category: 'System' },
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="shortcuts-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1C1C]/75 p-4 backdrop-blur-sm animate-fade-in"
    >
      <div
        id="shortcuts-modal"
        className="relative w-full max-w-lg overflow-hidden border border-[#1C1C1C] bg-[#F9F7F2] text-[#1C1C1C] p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1C1C1C]/20 pb-3">
          <div className="flex items-center gap-2.5">
            <Keyboard className="h-5 w-5 text-[#8B4513]" />
            <div>
              <span className="text-[9px] font-mono uppercase font-bold tracking-widest text-[#8B4513] block">
                SYSTEM BINDINGS
              </span>
              <h3 className="text-lg font-serif font-bold text-[#1C1C1C]">Hardware Keyboard Fallbacks</h3>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-[#1C1C1C]/60 hover:text-[#1C1C1C]">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="my-5 divide-y divide-[#1C1C1C]/10 max-h-96 overflow-y-auto pr-1">
          {SHORTCUTS.map((s, idx) => (
            <div key={idx} className="flex items-center justify-between py-2.5 text-xs">
              <span className="text-[#1C1C1C] font-serif">{s.action}</span>
              <kbd className="px-2.5 py-1 bg-[#EFECE6] border border-[#1C1C1C]/30 font-mono text-[#8B4513] font-bold shadow-xs text-[11px]">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-[#1C1C1C]/20 pt-3 text-[11px] font-mono text-[#1C1C1C]/60 flex items-center justify-between">
          <span className="uppercase text-[9px]">Global Hotkeys Active</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#1C1C1C] hover:bg-[#8B4513] text-[#F9F7F2] text-xs font-mono font-bold uppercase transition-colors"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};

