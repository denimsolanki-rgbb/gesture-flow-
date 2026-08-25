import React, { useState } from 'react';
import { X, BookOpen, Layers, Sparkles, Search } from 'lucide-react';
import { GESTURE_METAS, ACTION_METAS } from '../utils/constants';
import { ControlMode, GestureMappingConfig } from '../types';

interface GestureGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeMode: ControlMode;
  mappings: GestureMappingConfig;
}

export const GestureGuideModal: React.FC<GestureGuideModalProps> = ({
  isOpen,
  onClose,
  activeMode,
  mappings,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const currentModeMappings = mappings[activeMode] || mappings.NAVIGATION;

  const filtered = GESTURE_METAS.filter((g) => {
    if (filterCategory !== 'ALL' && g.category !== filterCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return g.label.toLowerCase().includes(q) || g.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div
      id="guide-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-fade-in"
    >
      <div
        id="guide-modal"
        className="relative flex h-[85vh] max-h-[700px] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900/95 shadow-2xl backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Gesture Reference Dictionary</h2>
              <p className="text-xs text-slate-400">
                Visual guide to all 18 supported spatial gestures & default mappings
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/50 px-6 py-3">
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            {['ALL', 'primary', 'directional', 'dynamic', 'bimanual'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-medium capitalize transition-colors ${
                  filterCategory === cat
                    ? 'bg-slate-800 text-cyan-300 font-bold border border-slate-700'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Search gestures..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-xl pl-8 pr-3 py-1.5 focus:outline-none focus:border-cyan-500 w-44"
            />
            <Search className="h-3.5 w-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Gesture Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((g) => {
              const assignedAction = currentModeMappings[g.type] || 'NONE';
              const actionMeta = ACTION_METAS.find((a) => a.type === assignedAction);

              return (
                <div
                  key={g.type}
                  className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-3xl p-2 rounded-xl bg-slate-900 border border-slate-800">
                        {g.emoji}
                      </span>
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        {g.category}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-100 mb-0.5">{g.label}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{g.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500">Active Action:</span>
                    <span className="font-bold text-cyan-300 bg-cyan-950/70 border border-cyan-800/60 px-2 py-0.5 rounded-lg text-[11px] truncate max-w-[130px]">
                      {actionMeta?.label || assignedAction}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
