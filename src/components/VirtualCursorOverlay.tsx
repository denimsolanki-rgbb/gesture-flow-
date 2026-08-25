import React from 'react';
import { MousePointer, Crosshair, Sparkles } from 'lucide-react';
import { GestureRecognitionResult } from '../types';

interface VirtualCursorOverlayProps {
  gestureResult: GestureRecognitionResult | null;
  isPinching: boolean;
  isActive: boolean;
}

export const VirtualCursorOverlay: React.FC<VirtualCursorOverlayProps> = ({
  gestureResult,
  isPinching,
  isActive,
}) => {
  if (!isActive || !gestureResult?.cursorPos) return null;

  const { x, y } = gestureResult.cursorPos;
  const pixelX = x * window.innerWidth;
  const pixelY = y * window.innerHeight;

  return (
    <div
      id="virtual-air-cursor"
      className="pointer-events-none fixed z-50 transition-transform duration-75 ease-out"
      style={{
        left: `${pixelX}px`,
        top: `${pixelY}px`,
        transform: 'translate(-50%, -50%)',
      }}
    >
      {/* Outer Glow Ring */}
      <div
        className={`relative flex items-center justify-center transition-all duration-150 ${
          isPinching ? 'scale-75' : 'scale-100'
        }`}
      >
        <div
          className={`h-9 w-9 rounded-full border-2 transition-colors ${
            isPinching
              ? 'border-emerald-400 bg-emerald-500/30 shadow-[0_0_20px_rgba(52,211,153,0.8)]'
              : 'border-cyan-400 bg-cyan-500/10 shadow-[0_0_15px_rgba(56,189,248,0.5)]'
          } flex items-center justify-center backdrop-blur-sm`}
        >
          {/* Inner Reticle Core */}
          <div
            className={`h-2.5 w-2.5 rounded-full ${
              isPinching ? 'bg-emerald-300 scale-125' : 'bg-cyan-300'
            }`}
          />
        </div>

        {/* Dynamic Pinch Label */}
        {isPinching && (
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-emerald-950/90 border border-emerald-500/50 px-1.5 py-0.5 text-[9px] font-mono font-bold text-emerald-300">
            PINCH CLICK
          </div>
        )}
      </div>
    </div>
  );
};
