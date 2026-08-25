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
      className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/80 p-5 backdrop-blur-xl shadow-xl flex flex-col justify-between"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Real-Time Analytics
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
          <Clock className="h-3.5 w-3.5 text-cyan-400" />
          <span>{formatDuration(elapsedSec)}</span>
        </div>
      </div>

      {/* Grid of 4 Key Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
        {/* Metric 1: Total Gestures */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Total Gestures</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-slate-100 font-mono">
              {stats.totalDetected}
            </span>
          </div>
          <span className="text-[10px] text-cyan-400">Tracked in session</span>
        </div>

        {/* Metric 2: Recognition Success Rate */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Success Rate</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-emerald-400 font-mono">
              {successRate}%
            </span>
          </div>
          <span className="text-[10px] text-emerald-500">Confidence passed</span>
        </div>

        {/* Metric 3: Average Confidence */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Avg Confidence</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-cyan-400 font-mono">
              {Math.round(stats.avgConfidence * 100)}%
            </span>
          </div>
          <span className="text-[10px] text-cyan-500">Geometric match</span>
        </div>

        {/* Metric 4: FPS & Latency */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Vision Speed</span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black text-purple-400 font-mono">
              {stats.currentFps}
            </span>
            <span className="text-xs font-mono text-slate-400">FPS</span>
          </div>
          <span className="text-[10px] text-purple-400 font-mono">
            ~{stats.cameraLatency || 18}ms latency
          </span>
        </div>
      </div>

      {/* Top Gesture Highlight */}
      <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-amber-400" />
          <span className="text-slate-400">Most Used Gesture:</span>
        </div>

        <div className="flex items-center gap-1.5 font-bold text-slate-200">
          <span>{topGestureMeta?.emoji}</span>
          <span>{topGestureMeta?.label || 'None'}</span>
          <span className="text-slate-500 font-mono font-normal">({topCount}x)</span>
        </div>
      </div>
    </div>
  );
};
