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
      className="relative flex flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/80 p-5 backdrop-blur-xl shadow-xl min-h-[340px]"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Gesture History Log
          </span>
          <span className="text-[11px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800">
            {history.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Pills */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px]">
            <button
              onClick={() => setFilterMode('ALL')}
              className={`px-2 py-0.5 rounded-lg transition-colors ${
                filterMode === 'ALL' ? 'bg-slate-800 text-cyan-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterMode('SUCCESS')}
              className={`px-2 py-0.5 rounded-lg transition-colors ${
                filterMode === 'SUCCESS' ? 'bg-slate-800 text-emerald-300 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Success
            </button>
          </div>

          {history.length > 0 && (
            <button
              id="clear-history-btn"
              onClick={onClearHistory}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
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
          <div className="flex flex-col items-center justify-center h-48 text-center p-4 text-slate-500">
            <History className="h-8 w-8 mb-2 opacity-30" />
            <p className="text-xs">No gestures logged yet</p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Recognized gestures will appear here in real-time
            </p>
          </div>
        ) : (
          filteredHistory.map((item) => {
            const gestureMeta = GESTURE_METAS.find((g) => g.type === item.gesture);
            const actionMeta = ACTION_METAS.find((a) => a.type === item.action);

            return (
              <div
                key={item.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 transition-all text-xs"
              >
                {/* Left: Emoji + Gesture + Action */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-base flex-shrink-0">
                    {gestureMeta?.emoji || '✋'}
                  </span>
                  <div className="min-w-0 truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-200 truncate">
                        {gestureMeta?.label || item.gesture}
                      </span>
                      <span className="text-slate-500">→</span>
                      <span className="text-cyan-400 font-medium truncate">
                        {actionMeta?.label || item.action}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {formatTime(item.timestamp)} • Mode: {item.mode}
                    </span>
                  </div>
                </div>

                {/* Right: Confidence & Status */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {Math.round(item.confidence * 100)}%
                  </span>
                  {item.success ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <XCircle className="h-4 w-4 text-rose-400" />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div className="pt-2 border-t border-slate-800/80 text-[11px] text-slate-500 flex justify-between">
        <span>History records up to 50 recent gestures</span>
        <span>Auto-persisted</span>
      </div>
    </div>
  );
};
