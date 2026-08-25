import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  Award,
  Zap,
  Clock,
  Activity,
  CheckCircle2,
  PieChart,
} from 'lucide-react';
import { GestureStats, GestureType } from '../types';
import { GESTURE_METAS } from '../utils/constants';

interface GestureStatsCardProps {
  stats: GestureStats;
}

export const GestureStatsCard: React.FC<GestureStatsCardProps> = ({ stats }) => {
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      const sec = Math.floor((Date.now() - stats.sessionStartTime) / 1000);
      setElapsedSec(sec);
    }, 1000);
    return () => clearInterval(timer);
  }, [stats.sessionStartTime]);

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}m ${sec < 10 ? '0' : ''}${sec}s`;
  };

  const successRate =
    stats.totalDetected > 0
      ? Math.round((stats.successfulExecuted / stats.totalDetected) * 100)
      : 100;

  // Find most frequent gesture
  let topGesture: GestureType = 'OPEN_PALM';
  let topCount = 0;
  (Object.entries(stats.gestureDistribution) as [GestureType, number][]).forEach(([g, count]) => {
    if (count > topCount && g !== 'NONE') {
      topCount = count;
      topGesture = g;
    }
  });

  const topGestureMeta = GESTURE_METAS.find((g) => g.type === topGesture);

  return (
    <div
      id="gesture-stats-card"
      className="relative overflow-hidden border border-[#1C1C1C] bg-[#EFECE6] p-5 shadow-sm flex flex-col justify-between"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1C1C1C]/15">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#8B4513]" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#8B4513]">
            FIG. 08 — SESSION TELEMETRY
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#1C1C1C] font-mono bg-[#F9F7F2] px-2.5 py-0.5 border border-[#1C1C1C]/20">
          <Clock className="h-3.5 w-3.5 text-[#8B4513]" />
          <span>SESSION: {formatDuration(elapsedSec)}</span>
        </div>
      </div>

      {/* Grid of 4 Key Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
        {/* Metric 1: Total Gestures */}
        <div className="p-3 bg-[#F9F7F2] border border-[#1C1C1C]/20">
          <span className="text-[10px] font-mono uppercase text-[#1C1C1C]/60 block mb-0.5">Total Registered</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-[#1C1C1C] font-mono">
              {stats.totalDetected}
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase text-[#8B4513]">Tracked gestures</span>
        </div>

        {/* Metric 2: Recognition Success Rate */}
        <div className="p-3 bg-[#F9F7F2] border border-[#1C1C1C]/20">
          <span className="text-[10px] font-mono uppercase text-[#1C1C1C]/60 block mb-0.5">Success Rate</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-[#1C1C1C] font-mono">
              {successRate}%
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase text-[#8B4513]">Confidence verified</span>
        </div>

        {/* Metric 3: Average Confidence */}
        <div className="p-3 bg-[#F9F7F2] border border-[#1C1C1C]/20">
          <span className="text-[10px] font-mono uppercase text-[#1C1C1C]/60 block mb-0.5">Avg Precision</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-[#1C1C1C] font-mono">
              {Math.round(stats.avgConfidence * 100)}%
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase text-[#8B4513]">Geometric score</span>
        </div>

        {/* Metric 4: FPS & Latency */}
        <div className="p-3 bg-[#F9F7F2] border border-[#1C1C1C]/20">
          <span className="text-[10px] font-mono uppercase text-[#1C1C1C]/60 block mb-0.5">Pipeline Rate</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-[#1C1C1C] font-mono">
              {stats.currentFps}
            </span>
            <span className="text-xs font-mono text-[#1C1C1C]/50">FPS</span>
          </div>
          <span className="text-[10px] font-mono uppercase text-[#8B4513]">
            ~{stats.cameraLatency || 18}ms delay
          </span>
        </div>
      </div>

      {/* Top Gesture Highlight */}
      <div className="pt-3 border-t border-[#1C1C1C]/15 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-[#8B4513]" />
          <span className="text-[11px] font-serif italic text-[#1C1C1C]/70">Predominant Pattern:</span>
        </div>

        <div className="flex items-center gap-1.5 font-bold text-[#1C1C1C]">
          <span>{topGestureMeta?.emoji}</span>
          <span className="font-serif italic">{topGestureMeta?.label || 'None'}</span>
          <span className="text-[#1C1C1C]/50 font-mono font-normal">({topCount}x)</span>
        </div>
      </div>
    </div>
  );
};

