import React, { useState } from 'react';
import {
  Bug,
  ChevronDown,
  ChevronUp,
  Cpu,
  Activity,
  Zap,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { DetectedHand, GestureRecognitionResult, GestureType } from '../types';
import { GESTURE_METAS } from '../utils/constants';

interface DeveloperDebugPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  detectedHands: DetectedHand[];
  gestureResult: GestureRecognitionResult | null;
  fps: number;
  onSimulateGesture: (gesture: GestureType) => void;
}

export const DeveloperDebugPanel: React.FC<DeveloperDebugPanelProps> = ({
  isOpen,
  onToggle,
  detectedHands,
  gestureResult,
  fps,
  onSimulateGesture,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'diagnostics' | 'simulation' | 'landmarks'>('simulation');

  return (
    <div
      id="dev-debug-panel"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-700/80 bg-slate-950/95 backdrop-blur-2xl shadow-2xl transition-all duration-300"
    >
      {/* Header bar / Toggle */}
      <div
        onClick={onToggle}
        className="flex cursor-pointer items-center justify-between px-6 py-2.5 bg-slate-900/90 border-b border-slate-800 hover:bg-slate-800/80 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Bug className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
            Developer Vision Debug & Simulation Console
          </span>
          <span className="text-[10px] font-mono bg-emerald-950 border border-emerald-800 text-emerald-400 px-2 py-0.5 rounded-full">
            {detectedHands.length} Hands Active
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
          <span>FPS: <strong className="text-cyan-400">{fps}</strong></span>
          <span>Gesture: <strong className="text-purple-400">{gestureResult?.gesture || 'NONE'}</strong></span>
          {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </div>
      </div>

      {/* Expanded Content Drawer */}
      {isOpen && (
        <div className="p-6 space-y-4 max-h-72 overflow-y-auto">
          {/* Sub Navigation */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <button
              onClick={() => setActiveSubTab('simulation')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                activeSubTab === 'simulation'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🎮 Manual Gesture Simulator (No-Camera Testing)
            </button>

            <button
              onClick={() => setActiveSubTab('diagnostics')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                activeSubTab === 'diagnostics'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              📊 Pipeline Telemetry
            </button>

            <button
              onClick={() => setActiveSubTab('landmarks')}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                activeSubTab === 'landmarks'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              📍 21-Landmark Coordinate Array
            </button>
          </div>

          {/* TAB 1: GESTURE SIMULATOR BUTTONS */}
          {activeSubTab === 'simulation' && (
            <div className="space-y-2">
              <p className="text-xs text-slate-400">
                Click any gesture button below to dispatch a simulated spatial gesture event directly into the gesture classification engine:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-1">
                {GESTURE_METAS.map((g) => (
                  <button
                    key={g.type}
                    id={`simulate-btn-${g.type}`}
                    onClick={() => onSimulateGesture(g.type)}
                    className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-xs font-mono transition-all hover:scale-105 active:scale-95"
                  >
                    <span>{g.emoji}</span>
                    <span className="truncate text-slate-200">{g.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: PIPELINE TELEMETRY */}
          {activeSubTab === 'diagnostics' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block mb-1">Classifier Confidence:</span>
                <span className="text-lg font-bold text-cyan-400">
                  {gestureResult ? `${Math.round(gestureResult.confidence * 100)}%` : '0%'}
                </span>
                <p className="text-[10px] text-slate-500 mt-1">Raw: {gestureResult?.rawConfidence?.toFixed(3)}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block mb-1">Virtual Air-Cursor Normal:</span>
                <span className="text-xs font-bold text-emerald-400">
                  {gestureResult?.cursorPos
                    ? `X: ${gestureResult.cursorPos.x.toFixed(3)} | Y: ${gestureResult.cursorPos.y.toFixed(3)}`
                    : 'Awaiting hand tracking'}
                </span>
                <p className="text-[10px] text-slate-500 mt-1">
                  Pinch Gap: {gestureResult?.pinchDistance?.toFixed(3) || 'N/A'}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block mb-1">Stability Accumulator:</span>
                <span className="text-lg font-bold text-purple-400">
                  {gestureResult?.stability ? `${Math.round(gestureResult.stability * 100)}%` : '0%'}
                </span>
                <p className="text-[10px] text-slate-500 mt-1">
                  Confident: {gestureResult?.isConfident ? 'YES' : 'NO'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: LANDMARK COORDINATES */}
          {activeSubTab === 'landmarks' && (
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 font-mono text-[11px] max-h-48 overflow-y-auto">
              {detectedHands.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {detectedHands[0].landmarks.map((lm, idx) => (
                    <div key={idx} className="p-1 rounded bg-slate-950 border border-slate-800/60">
                      <span className="text-cyan-400 font-bold">LM #{idx}: </span>
                      <span className="text-slate-300">
                        x: {lm.x.toFixed(2)} y: {lm.y.toFixed(2)} z: {(lm.z || 0).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500">No active hand landmarks detected in camera feed.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
