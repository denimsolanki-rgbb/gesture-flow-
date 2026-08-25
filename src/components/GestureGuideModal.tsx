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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1C1C]/75 p-4 backdrop-blur-sm animate-fade-in"
    >
      <div
        id="guide-modal"
        className="relative flex h-[85vh] max-h-[700px] w-full max-w-4xl flex-col overflow-hidden border border-[#1C1C1C] bg-[#F9F7F2] text-[#1C1C1C] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1C1C1C]/20 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#EFECE6] border border-[#1C1C1C]/20 text-[#8B4513]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-mono uppercase font-bold tracking-widest text-[#8B4513] block">
                COMPENDIUM & LEXICON
              </span>
              <h2 className="text-lg font-serif font-bold text-[#1C1C1C]">Spatial Gesture Dictionary</h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#1C1C1C]/60 hover:text-[#1C1C1C] hover:bg-[#EFECE6] border border-transparent hover:border-[#1C1C1C]/20 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C1C1C]/15 bg-[#EFECE6]/50 px-6 py-3">
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            {['ALL', 'primary', 'directional', 'dynamic', 'bimanual'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 text-[10px] font-mono uppercase font-bold transition-colors ${
                  filterCategory === cat
                    ? 'bg-[#1C1C1C] text-[#F9F7F2]'
                    : 'text-[#1C1C1C]/70 hover:bg-[#EFECE6]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Search lexicon..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#F9F7F2] border border-[#1C1C1C]/30 text-xs font-serif text-[#1C1C1C] placeholder:italic pl-8 pr-3 py-1.5 focus:outline-none focus:border-[#8B4513] w-48"
            />
            <Search className="h-3.5 w-3.5 text-[#1C1C1C]/50 absolute left-2.5 top-1/2 -translate-y-1/2" />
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
                  className="p-4 bg-[#EFECE6] border border-[#1C1C1C]/20 hover:border-[#1C1C1C] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-3xl p-2 bg-[#F9F7F2] border border-[#1C1C1C]/15">
                        {g.emoji}
                      </span>
                      <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-[#F9F7F2] text-[#8B4513] border border-[#1C1C1C]/15 font-bold">
                        {g.category}
                      </span>
                    </div>

                    <h4 className="text-base font-serif font-bold text-[#1C1C1C] mb-0.5">{g.label}</h4>
                    <p className="text-xs font-serif italic text-[#1C1C1C]/75 leading-relaxed">{g.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#1C1C1C]/15 flex items-center justify-between text-xs">
                    <span className="text-[10px] font-mono text-[#1C1C1C]/60 uppercase">ACTIVE BINDING:</span>
                    <span className="font-mono font-bold text-[#F9F7F2] bg-[#1C1C1C] px-2 py-0.5 text-[10px] uppercase truncate max-w-[130px]">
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

