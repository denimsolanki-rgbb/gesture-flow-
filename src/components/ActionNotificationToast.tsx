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

  return (
    <div
      id="action-notification-toast"
      className="fixed bottom-6 right-6 z-50 pointer-events-none transition-all duration-300 transform translate-y-0 opacity-100"
    >
      <div
        className="flex items-center gap-4 bg-[#F9F7F2] text-[#1C1C1C] border border-[#1C1C1C] p-4 shadow-xl min-w-[290px] max-w-sm"
      >
        {/* Large Gesture Emoji */}
        <div className="text-3xl p-2.5 bg-[#EFECE6] border border-[#1C1C1C]/20 flex-shrink-0">
          {gestureMeta?.emoji || '✋'}
        </div>

        {/* Text Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 border-b border-[#1C1C1C]/15 pb-1 mb-1">
            <span className="text-[9px] uppercase font-mono font-bold tracking-widest text-[#8B4513]">
              EVENT REGISTERED
            </span>
            <span className="text-[9px] font-mono font-bold text-[#1C1C1C]/70">
              {Math.round(currentEvent.confidence * 100)}% CONF.
            </span>
          </div>

          <h4 className="text-sm font-serif font-bold text-[#1C1C1C] tracking-tight truncate">
            {gestureMeta?.label || currentEvent.gesture}
          </h4>

          <div className="mt-1 flex items-center gap-1.5">
            <span className="text-[11px] font-mono text-[#1C1C1C]/60">ACTION:</span>
            <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 bg-[#1C1C1C] text-[#F9F7F2]">
              {actionMeta?.label || currentEvent.action}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

