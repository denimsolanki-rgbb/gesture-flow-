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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-fade-in"
    >
      <div
        id="shortcuts-modal"
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Keyboard className="h-5 w-5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100">Keyboard Fallback Shortcuts</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="my-5 divide-y divide-slate-800/80 max-h-96 overflow-y-auto pr-1">
          {SHORTCUTS.map((s, idx) => (
            <div key={idx} className="flex items-center justify-between py-2.5 text-xs">
              <span className="text-slate-300 font-medium">{s.action}</span>
              <kbd className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 font-mono text-cyan-300 font-bold shadow-sm">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-800 pt-3 text-[11px] text-slate-400 flex items-center justify-between">
          <span>All shortcuts are active globally across the interface</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
