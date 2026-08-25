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
      className="relative overflow-hidden border border-[#1C1C1C] bg-[#EFECE6] p-5 shadow-sm flex flex-col justify-between"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1C1C1C]/15">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#8B4513]">
            FIG. 02 — RECOGNITION STATE
          </span>
        </div>

        <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 bg-[#F9F7F2] text-[#1C1C1C] border border-[#1C1C1C]/20">
          MODE: {activeMode}
        </span>
      </div>

      {/* Main Gesture Display */}
      <div className="my-4 flex items-center gap-4">
        {/* Large Gesture Emoji/Icon Orb */}
        <div
          className={`relative flex h-16 w-16 flex-shrink-0 items-center justify-center bg-[#F9F7F2] text-3xl shadow-inner transition-all duration-300 ${
            confidencePct >= 85
              ? 'border-2 border-[#8B4513] shadow-md scale-105'
              : confidencePct >= 65
              ? 'border border-[#1C1C1C]'
              : 'border border-[#1C1C1C]/40 opacity-80'
          }`}
        >
          {currentGesture !== 'NONE' ? meta.emoji : '✋'}
          {confidencePct >= 85 && (
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full bg-[#8B4513] opacity-75"></span>
              <span className="relative inline-flex h-2.5 w-2.5 bg-[#8B4513]"></span>
            </span>
          )}
        </div>

        {/* Gesture Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-serif font-bold italic text-[#1C1C1C] truncate">
              {currentGesture !== 'NONE' ? meta.label : 'Awaiting Pose...'}
            </h3>
            {isConfident && (
              <CheckCircle2 className="h-4 w-4 text-[#8B4513] flex-shrink-0" />
            )}
          </div>
          <p className="text-xs text-[#1C1C1C]/70 line-clamp-1 mt-0.5 font-sans">
            {currentGesture !== 'NONE' ? meta.description : 'Place hand inside camera frame to track'}
          </p>
        </div>
      </div>

      {/* Confidence & Stability Meters */}
      <div className="space-y-3.5 pt-2.5 border-t border-[#1C1C1C]/10">
        {/* Dynamic Visual Confidence Gauge (Micro-interaction Bar) */}
        <div id="confidence-gauge" className="space-y-1.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles
                className={`h-3.5 w-3.5 transition-colors duration-300 ${
                  confidencePct >= 80 ? 'text-[#8B4513] animate-pulse' : 'text-[#1C1C1C]/40'
                }`}
              />
              <span className="text-[11px] uppercase tracking-wider text-[#1C1C1C]/80 font-sans font-semibold">
                AI Confidence Gauge
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span
                className={`text-[9px] font-mono uppercase px-1.5 py-0.5 border transition-all duration-300 ${
                  confidencePct >= 85
                    ? 'bg-[#8B4513] text-[#F9F7F2] border-[#8B4513] font-bold shadow-sm'
                    : confidencePct >= 65
                    ? 'bg-[#E5E1D8] text-[#1C1C1C] border-[#1C1C1C]/30'
                    : 'bg-[#F9F7F2] text-[#1C1C1C]/50 border-[#1C1C1C]/15'
                }`}
              >
                {confidencePct >= 85
                  ? 'Locked In'
                  : confidencePct >= 65
                  ? 'Evaluating'
                  : currentGesture !== 'NONE'
                  ? 'Acquiring'
                  : 'Idle'}
              </span>
              <span
                className={`font-mono font-bold text-xs tracking-tight ${
                  confidencePct >= 85
                    ? 'text-[#8B4513]'
                    : confidencePct >= 60
                    ? 'text-[#1C1C1C]'
                    : 'text-[#1C1C1C]/50'
                }`}
              >
                {confidencePct}%
              </span>
            </div>
          </div>

          {/* Micro-interaction Progress Track with Threshold Marker & Dynamic Fill */}
          <div className="relative h-3 w-full bg-[#E5E1D8] border border-[#1C1C1C]/30 p-0.5 overflow-hidden shadow-inner">
            {/* Background Sub-grid Ticks for Technical Metric Look */}
            <div className="absolute inset-0 flex justify-between px-1 pointer-events-none opacity-20">
              <div className="w-px h-full bg-[#1C1C1C]" />
              <div className="w-px h-full bg-[#1C1C1C]" />
              <div className="w-px h-full bg-[#1C1C1C]" />
              <div className="w-px h-full bg-[#1C1C1C]" />
              <div className="w-px h-full bg-[#1C1C1C]" />
            </div>

            {/* Threshold marker at 80% (Execution Lock-in Point) */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-[#8B4513] z-10 opacity-70"
              style={{ left: '80%' }}
              title="Execution Threshold: 80%"
            />

            {/* Live Fill Bar with Micro-Interaction Animation */}
            <div
              className={`h-full transition-all duration-150 ease-out relative ${
                confidencePct >= 85
                  ? 'bg-gradient-to-r from-[#1C1C1C] via-[#8B4513] to-[#A0522D]'
                  : confidencePct >= 65
                  ? 'bg-[#1C1C1C]'
                  : 'bg-[#1C1C1C]/60'
              }`}
              style={{ width: `${Math.max(confidencePct, 0)}%` }}
            >
              {/* Leading Sparkle Shimmer when active */}
              {confidencePct > 15 && (
                <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-[#F9F7F2] opacity-80 animate-pulse" />
              )}
            </div>
          </div>

          {/* Scale Labels */}
          <div className="flex justify-between text-[8px] font-mono text-[#1C1C1C]/50 uppercase tracking-tighter pt-0.5">
            <span>0%</span>
            <span className="text-[#1C1C1C]/70">50% Base</span>
            <span className="text-[#8B4513] font-bold">80% Threshold</span>
            <span>100%</span>
          </div>
        </div>

        {/* Stability Hold Progress Bar (Real-Time Pre-Execution Buffer) */}
        <div>
          <div className="flex justify-between text-xs font-medium mb-1">
            <span className="text-[11px] uppercase tracking-wider text-[#1C1C1C]/70 font-sans">
              Execution Buffer
            </span>
            <span className="font-mono text-[#1C1C1C]/80 text-xs">
              {Math.round(stabilityProgress * 100)}%
            </span>
          </div>
          <div className="h-1.5 w-full bg-[#E5E1D8] border border-[#1C1C1C]/20 overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                stabilityProgress >= 0.95
                  ? 'bg-[#8B4513] animate-pulse'
                  : 'bg-[#8B4513]/80'
              }`}
              style={{ width: `${Math.round(stabilityProgress * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Target Action Callout */}
      <div className="mt-4 pt-3 border-t border-[#1C1C1C]/15 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-[#1C1C1C]/70 uppercase tracking-wider">
          <Zap className="h-3.5 w-3.5 text-[#8B4513]" />
          <span>Mapped Action:</span>
        </div>
        <span className="text-xs font-mono font-bold uppercase tracking-wide text-[#F9F7F2] bg-[#1C1C1C] border border-[#1C1C1C] px-2.5 py-1">
          {actionMeta.label}
        </span>
      </div>
    </div>
  );
};

