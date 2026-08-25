import React from 'react';
import {
  Hand,
  Sparkles,
  Zap,
  Activity,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Layers,
} from 'lucide-react';
import {
  ActionType,
  ControlMode,
  GestureMappingConfig,
  GestureRecognitionResult,
  GestureType,
} from '../types';
import { GESTURE_METAS, ACTION_METAS } from '../utils/constants';

interface CurrentGestureCardProps {
  gestureResult: GestureRecognitionResult | null;
  activeMode: ControlMode;
  mappings: GestureMappingConfig;
  stabilityProgress: number;
  lastExecutedAction: ActionType | null;
}

export const CurrentGestureCard: React.FC<CurrentGestureCardProps> = ({
  gestureResult,
  activeMode,
  mappings,
  stabilityProgress,
  lastExecutedAction,
}) => {
  const currentGesture = gestureResult?.gesture || 'NONE';
  const meta = GESTURE_METAS.find((g) => g.type === currentGesture) || {
    type: 'NONE' as GestureType,
    label: 'No Gesture Detected',
    emoji: '✋',
    description: 'Keep your hand within the camera frame',
    category: 'primary' as const,
  };

  const modeMappings = mappings[activeMode] || mappings.NAVIGATION;
  const mappedAction = modeMappings[currentGesture] || 'NONE';
  const actionMeta = ACTION_METAS.find((a) => a.type === mappedAction) || {
    type: 'NONE' as ActionType,
    label: 'No Action Assigned',
    description: '',
    iconName: 'Slash',
  };

  const confidencePct = gestureResult ? Math.round(gestureResult.confidence * 100) : 0;
  const isConfident = gestureResult?.isConfident ?? false;

  return (
    <div
      id="current-gesture-card"
      className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/80 p-5 backdrop-blur-xl shadow-xl flex flex-col justify-between"
    >
      {/* Background Accent */}
      <div className="absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Current Gesture State
          </span>
        </div>

        <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-950 text-slate-400 border border-slate-800">
          Mode: {activeMode}
        </span>
      </div>

      {/* Main Gesture Display */}
      <div className="my-4 flex items-center gap-4">
        {/* Large Gesture Emoji/Icon Orb */}
        <div className="relative flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 border border-slate-700/80 shadow-lg text-3xl">
          {currentGesture !== 'NONE' ? meta.emoji : '✋'}
          {currentGesture !== 'NONE' && (
            <div className="absolute -inset-0.5 rounded-2xl bg-cyan-500/20 blur-sm pointer-events-none" />
          )}
        </div>

        {/* Gesture Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 truncate">
              {currentGesture !== 'NONE' ? meta.label : 'Waiting for Hand...'}
            </h3>
            {isConfident && (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
            )}
          </div>
          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
            {currentGesture !== 'NONE' ? meta.description : 'Place hand inside camera frame to track'}
          </p>
        </div>
      </div>

      {/* Confidence & Stability Meters */}
      <div className="space-y-3 pt-2">
        {/* Confidence Meter */}
        <div>
          <div className="flex justify-between text-xs font-medium mb-1">
            <span className="text-slate-400">Recognition Confidence</span>
            <span
              className={`font-mono font-bold ${
                confidencePct >= 85
                  ? 'text-emerald-400'
                  : confidencePct >= 70
                  ? 'text-cyan-400'
                  : 'text-amber-400'
              }`}
            >
              {confidencePct}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                confidencePct >= 85
                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-400'
                  : confidencePct >= 70
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-400'
                  : 'bg-gradient-to-r from-amber-500 to-orange-400'
              }`}
              style={{ width: `${confidencePct}%` }}
            />
          </div>
        </div>

        {/* Stability Hold Progress Bar */}
        <div>
          <div className="flex justify-between text-xs font-medium mb-1">
            <span className="text-slate-400">Stability Hold Buffer</span>
            <span className="font-mono text-slate-300 text-xs">
              {Math.round(stabilityProgress * 100)}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-400 transition-all duration-100"
              style={{ width: `${Math.round(stabilityProgress * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Target Action Callout */}
      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Zap className="h-3.5 w-3.5 text-amber-400" />
          <span>Mapped Action:</span>
        </div>
        <span className="text-xs font-bold text-cyan-300 bg-cyan-950/70 border border-cyan-800/80 px-2.5 py-1 rounded-lg">
          {actionMeta.label}
        </span>
      </div>
    </div>
  );
};
