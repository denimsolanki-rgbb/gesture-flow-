import React, { useState } from 'react';
import {
  History,
  Trash2,
  CheckCircle2,
  XCircle,
  Filter,
  Sparkles,
  Search,
} from 'lucide-react';
import { GestureHistoryItem } from '../types';
import { GESTURE_METAS, ACTION_METAS } from '../utils/constants';

interface GestureHistoryPanelProps {
  history: GestureHistoryItem[];
  onClearHistory: () => void;
}

export const GestureHistoryPanel: React.FC<GestureHistoryPanelProps> = ({
  history,
  onClearHistory,
}) => {
  const [filterMode, setFilterMode] = useState<string>('ALL');

  const filteredHistory = history.filter((item) => {
    if (filterMode === 'ALL') return true;
    if (filterMode === 'SUCCESS') return item.success;
    if (filterMode === 'FAILED') return !item.success;
    return true;
  });

  const formatTime = (date: Date) => {
    const d = new Date(date);
    return d.toTimeString().split(' ')[0];
  };

  return (
    <div
      id="gesture-history-panel"
      className="relative flex flex-col overflow-hidden border border-[#1C1C1C] bg-[#EFECE6] p-5 shadow-sm min-h-[340px]"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1C1C1C]/15">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#8B4513]" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#8B4513]">
            FIG. 07 — CHRONOLOGICAL LOG
          </span>
          <span className="text-[10px] font-mono text-[#1C1C1C] bg-[#F9F7F2] px-2 py-0.5 border border-[#1C1C1C]/20">
            {history.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-[#F9F7F2] p-0.5 border border-[#1C1C1C]/20 text-[10px] font-mono uppercase">
            <button
              onClick={() => setFilterMode('ALL')}
              className={`px-2 py-0.5 transition-colors ${
                filterMode === 'ALL' ? 'bg-[#1C1C1C] text-[#F9F7F2] font-semibold' : 'text-[#1C1C1C]/60 hover:text-[#1C1C1C]'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterMode('SUCCESS')}
              className={`px-2 py-0.5 transition-colors ${
                filterMode === 'SUCCESS' ? 'bg-[#1C1C1C] text-[#F9F7F2] font-semibold' : 'text-[#1C1C1C]/60 hover:text-[#1C1C1C]'
              }`}
            >
              Success
            </button>
          </div>

          {history.length > 0 && (
            <button
              id="clear-history-btn"
              onClick={onClearHistory}
              className="p-1 text-[#1C1C1C]/60 hover:text-rose-700 bg-[#F9F7F2] border border-[#1C1C1C]/20 transition-colors"
              title="Clear History"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* History Log List */}
      <div className="my-3 flex-1 overflow-y-auto space-y-2 pr-1 max-h-64 scroll-smooth">
        {filteredHistory.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center p-4 text-[#1C1C1C]/40">
            <History className="h-8 w-8 mb-2 opacity-30" />
            <p className="text-xs font-serif italic">No gestures registered yet</p>
            <p className="text-[10px] uppercase font-mono tracking-wider text-[#1C1C1C]/40 mt-0.5">
              Recognized gestures stream here live
            </p>
          </div>
        ) : (
          filteredHistory.map((item) => {
            const gestureMeta = GESTURE_METAS.find((g) => g.type === item.gesture);
            const actionMeta = ACTION_METAS.find((a) => a.type === item.action);

            return (
              <div
                key={item.id}
                className="flex items-center justify-between p-2.5 bg-[#F9F7F2] border border-[#1C1C1C]/20 hover:border-[#1C1C1C]/60 transition-all text-xs"
              >
                {/* Left: Emoji + Gesture + Action */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-base flex-shrink-0">
                    {gestureMeta?.emoji || '✋'}
                  </span>
                  <div className="min-w-0 truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="font-serif font-bold italic text-sm text-[#1C1C1C] truncate">
                        {gestureMeta?.label || item.gesture}
                      </span>
                      <span className="text-[#1C1C1C]/40 font-mono">→</span>
                      <span className="text-[#8B4513] font-medium font-sans truncate">
                        {actionMeta?.label || item.action}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#1C1C1C]/60 font-mono">
                      {formatTime(item.timestamp)} • MODE: {item.mode}
                    </span>
                  </div>
                </div>

                {/* Right: Confidence & Status */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[10px] font-mono text-[#1C1C1C] bg-[#E5E1D8] px-2 py-0.5 border border-[#1C1C1C]/20">
                    {Math.round(item.confidence * 100)}%
                  </span>
                  {item.success ? (
                    <CheckCircle2 className="h-4 w-4 text-[#8B4513]" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-700" />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-2 border-t border-[#1C1C1C]/15 text-[10px] font-mono text-[#1C1C1C]/60 flex justify-between uppercase">
        <span>History records up to 50 recent gestures</span>
        <span>Auto-Persisted</span>
      </div>
    </div>
  );
};

