import React, { useEffect, useState } from 'react';
import { Sparkles, Check, AlertOctagon, ArrowRight, Zap } from 'lucide-react';
import { ActionType, GestureType } from '../types';
import { GESTURE_METAS, ACTION_METAS } from '../utils/constants';

interface ActionNotificationToastProps {
  lastEvent: {
    gesture: GestureType;
    action: ActionType;
    confidence: number;
    timestamp: number;
  } | null;
}

export const ActionNotificationToast: React.FC<ActionNotificationToastProps> = ({ lastEvent }) => {
  const [visible, setVisible] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(lastEvent);

  useEffect(() => {
    if (!lastEvent) return;

    setCurrentEvent(lastEvent);
    setVisible(true);

    const timer = setTimeout(() => {
      setVisible(false);
    }, 2200);

    return () => clearTimeout(timer);
  }, [lastEvent?.timestamp]);

  if (!visible || !currentEvent) return null;

  const gestureMeta = GESTURE_METAS.find((g) => g.type === currentEvent.gesture);
  const actionMeta = ACTION_METAS.find((a) => a.type === currentEvent.action);

  // Determine Category Color
  const isCancel = currentEvent.action === 'EMERGENCY_STOP' || currentEvent.action === 'REJECT';
  const isConfirm = currentEvent.action === 'CONFIRM' || currentEvent.action === 'PLAY_PAUSE';
  const isWarning = currentEvent.action === 'STOP' || currentEvent.action === 'DECREASE';

  const borderColor = isCancel
    ? 'border-rose-500/60 bg-rose-950/80 shadow-rose-500/20'
    : isConfirm
    ? 'border-emerald-500/60 bg-emerald-950/80 shadow-emerald-500/20'
    : isWarning
    ? 'border-amber-500/60 bg-amber-950/80 shadow-amber-500/20'
    : 'border-cyan-500/60 bg-slate-900/90 shadow-cyan-500/20';

  const badgeColor = isCancel
    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
    : isConfirm
    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
    : isWarning
    ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
    : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40';

  return (
    <div
      id="action-notification-toast"
      className="fixed bottom-6 right-6 z-50 pointer-events-none transition-all duration-300 transform translate-y-0 opacity-100"
    >
      <div
        className={`flex items-center gap-4 rounded-2xl border ${borderColor} p-4 backdrop-blur-2xl shadow-2xl min-w-[280px] max-w-sm`}
      >
        {/* Large Gesture Emoji */}
        <div className="text-3xl p-2 rounded-xl bg-slate-950/70 border border-slate-800 flex-shrink-0">
          {gestureMeta?.emoji || '✋'}
        </div>

        {/* Text Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">
              Gesture Recognized
            </span>
            <span className="text-[10px] font-mono font-bold text-slate-300">
              {Math.round(currentEvent.confidence * 100)}% Match
            </span>
          </div>

          <h4 className="text-sm font-extrabold text-slate-100 uppercase tracking-tight">
            {gestureMeta?.label || currentEvent.gesture}
          </h4>

          <div className="mt-1 flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Action:</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${badgeColor}`}>
              {actionMeta?.label || currentEvent.action}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
