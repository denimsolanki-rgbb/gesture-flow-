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
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#1C1C1C] bg-[#1C1C1C] text-[#F9F7F2] shadow-2xl transition-all duration-300"
    >
      {/* Header bar / Toggle */}
      <div
        onClick={onToggle}
        className="flex cursor-pointer items-center justify-between px-6 py-2.5 bg-[#1C1C1C] border-b border-[#F9F7F2]/15 hover:bg-[#2A2A2A] transition-colors"
      >
        <div className="flex items-center gap-2">
          <Bug className="h-4 w-4 text-[#8B4513]" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#F9F7F2]">
            APPENDIX — VISION DEBUG & TELEMETRY TERMINAL
          </span>
          <span className="text-[10px] font-mono bg-[#8B4513] text-[#F9F7F2] px-2 py-0.5 border border-[#8B4513]">
            {detectedHands.length} HANDS ACTIVE
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono text-[#F9F7F2]/70">
          <span>FPS: <strong className="text-[#F9F7F2] font-bold">{fps}</strong></span>
          <span>GESTURE: <strong className="text-[#8B4513] font-bold">{gestureResult?.gesture || 'NONE'}</strong></span>
          {isOpen ? <ChevronDown className="h-4 w-4 text-[#F9F7F2]" /> : <ChevronUp className="h-4 w-4 text-[#F9F7F2]" />}
        </div>
      </div>

      {/* Expanded Content Drawer */}
      {isOpen && (
        <div className="p-6 space-y-4 max-h-72 overflow-y-auto bg-[#1C1C1C]">
          {/* Sub Navigation */}
          <div className="flex items-center gap-2 border-b border-[#F9F7F2]/15 pb-2">
            <button
              onClick={() => setActiveSubTab('simulation')}
              className={`px-3 py-1 text-[10px] font-mono uppercase font-bold transition-colors ${
                activeSubTab === 'simulation'
                  ? 'bg-[#F9F7F2] text-[#1C1C1C]'
                  : 'text-[#F9F7F2]/60 hover:text-[#F9F7F2]'
              }`}
            >
              Manual Gesture Dispatcher
            </button>

            <button
              onClick={() => setActiveSubTab('diagnostics')}
              className={`px-3 py-1 text-[10px] font-mono uppercase font-bold transition-colors ${
                activeSubTab === 'diagnostics'
                  ? 'bg-[#F9F7F2] text-[#1C1C1C]'
                  : 'text-[#F9F7F2]/60 hover:text-[#F9F7F2]'
              }`}
            >
              Pipeline Diagnostics
            </button>

            <button
              onClick={() => setActiveSubTab('landmarks')}
              className={`px-3 py-1 text-[10px] font-mono uppercase font-bold transition-colors ${
                activeSubTab === 'landmarks'
                  ? 'bg-[#F9F7F2] text-[#1C1C1C]'
                  : 'text-[#F9F7F2]/60 hover:text-[#F9F7F2]'
              }`}
            >
              Landmark Matrix
            </button>
          </div>

          {/* TAB 1: GESTURE SIMULATOR BUTTONS */}
          {activeSubTab === 'simulation' && (
            <div className="space-y-2">
              <p className="text-xs font-serif italic text-[#F9F7F2]/70">
                Dispatch simulated gestural vectors directly into the classification engine:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 pt-1">
                {GESTURE_METAS.map((g) => (
                  <button
                    key={g.type}
                    id={`simulate-btn-${g.type}`}
                    onClick={() => onSimulateGesture(g.type)}
                    className="flex items-center gap-2 p-2 bg-[#262626] hover:bg-[#F9F7F2] hover:text-[#1C1C1C] border border-[#F9F7F2]/20 text-xs font-mono transition-all text-[#F9F7F2]"
                  >
                    <span>{g.emoji}</span>
                    <span className="truncate uppercase font-bold text-[10px]">{g.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: PIPELINE TELEMETRY */}
          {activeSubTab === 'diagnostics' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-3 bg-[#262626] border border-[#F9F7F2]/20">
                <span className="text-[#F9F7F2]/60 block mb-1 text-[10px] uppercase">Classifier Precision:</span>
                <span className="text-lg font-bold text-[#F9F7F2]">
                  {gestureResult ? `${Math.round(gestureResult.confidence * 100)}%` : '0%'}
                </span>
                <p className="text-[10px] text-[#F9F7F2]/50 mt-1">Raw Float: {gestureResult?.rawConfidence?.toFixed(3)}</p>
              </div>

              <div className="p-3 bg-[#262626] border border-[#F9F7F2]/20">
                <span className="text-[#F9F7F2]/60 block mb-1 text-[10px] uppercase">Air-Cursor Normalized:</span>
                <span className="text-xs font-bold text-[#8B4513]">
                  {gestureResult?.cursorPos
                    ? `X: ${gestureResult.cursorPos.x.toFixed(3)} | Y: ${gestureResult.cursorPos.y.toFixed(3)}`
                    : 'Awaiting tracking'}
                </span>
                <p className="text-[10px] text-[#F9F7F2]/50 mt-1">
                  Pinch Gap: {gestureResult?.pinchDistance?.toFixed(3) || 'N/A'}
                </p>
              </div>

              <div className="p-3 bg-[#262626] border border-[#F9F7F2]/20">
                <span className="text-[#F9F7F2]/60 block mb-1 text-[10px] uppercase">Stability Margin:</span>
                <span className="text-lg font-bold text-[#F9F7F2]">
                  {gestureResult?.stability ? `${Math.round(gestureResult.stability * 100)}%` : '0%'}
                </span>
                <p className="text-[10px] text-[#F9F7F2]/50 mt-1">
                  Confident: {gestureResult?.isConfident ? 'YES' : 'NO'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: LANDMARK COORDINATES */}
          {activeSubTab === 'landmarks' && (
            <div className="p-3 bg-[#262626] border border-[#F9F7F2]/20 font-mono text-[11px] max-h-48 overflow-y-auto">
              {detectedHands.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {detectedHands[0].landmarks.map((lm, idx) => (
                    <div key={idx} className="p-1 bg-[#1C1C1C] border border-[#F9F7F2]/10">
                      <span className="text-[#8B4513] font-bold">LM #{idx}: </span>
                      <span className="text-[#F9F7F2]/80">
                        x: {lm.x.toFixed(2)} y: {lm.y.toFixed(2)} z: {(lm.z || 0).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[#F9F7F2]/50 font-serif italic">No active hand landmarks detected in camera feed.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

