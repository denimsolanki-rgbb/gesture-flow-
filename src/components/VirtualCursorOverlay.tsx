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
      {/* Editorial Reticle */}
      <div
        className={`relative flex items-center justify-center transition-all duration-150 ${
          isPinching ? 'scale-75' : 'scale-100'
        }`}
      >
        <div
          className={`h-9 w-9 rounded-full border transition-all ${
            isPinching
              ? 'border-[#8B4513] bg-[#8B4513]/20 shadow-md ring-2 ring-[#8B4513]'
              : 'border-[#1C1C1C] bg-[#1C1C1C]/10 shadow-sm'
          } flex items-center justify-center backdrop-blur-xs`}
        >
          {/* Inner Reticle Core */}
          <div
            className={`h-1.5 w-1.5 rounded-full ${
              isPinching ? 'bg-[#8B4513] scale-150' : 'bg-[#1C1C1C]'
            }`}
          />
        </div>

        {/* Dynamic Pinch Label */}
        {isPinching && (
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#1C1C1C] border border-[#1C1C1C] px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase text-[#F9F7F2]">
            PINCH
          </div>
        )}
      </div>
    </div>
  );
};

