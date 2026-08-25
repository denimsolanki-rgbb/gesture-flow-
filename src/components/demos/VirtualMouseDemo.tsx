import React, { useState, useRef, useEffect } from 'react';
import {
  MousePointer,
  Hand,
  Sliders,
  CheckCircle,
  ToggleLeft,
  ToggleRight,
  Move,
  Flame,
  Zap,
  Shield,
  Crosshair,
  Sparkles,
} from 'lucide-react';
import { ActionType, GestureRecognitionResult } from '../../types';

interface VirtualMouseDemoProps {
  lastAction: { action: ActionType; timestamp: number } | null;
  gestureResult: GestureRecognitionResult | null;
}

interface DraggableCard {
  id: string;
  title: string;
  icon: typeof Zap;
  color: string;
  x: number;
  y: number;
}

export const VirtualMouseDemo: React.FC<VirtualMouseDemoProps> = ({
  lastAction,
  gestureResult,
}) => {
  const [toggleState, setToggleState] = useState(false);
  const [sliderVal, setSliderVal] = useState(65);
  const [clickCount, setClickCount] = useState(0);
  const [lastClickedElement, setLastClickedElement] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const [cards, setCards] = useState<DraggableCard[]>([
    { id: '1', title: 'Typography Matrix', icon: Zap, color: 'bg-[#F9F7F2] text-[#1C1C1C] border-[#1C1C1C]', x: 20, y: 30 },
    { id: '2', title: 'Modular Grid', icon: Shield, color: 'bg-[#F9F7F2] text-[#1C1C1C] border-[#1C1C1C]', x: 180, y: 30 },
    { id: '3', title: 'Plate Assembly', icon: Flame, color: 'bg-[#F9F7F2] text-[#1C1C1C] border-[#1C1C1C]', x: 330, y: 30 },
  ]);

  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);

  // Handle pinch clicks and cursor interaction
  useEffect(() => {
    if (!gestureResult?.cursorPos || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const cursorPixelX = gestureResult.cursorPos.x * window.innerWidth;
    const cursorPixelY = gestureResult.cursorPos.y * window.innerHeight;

    const relX = cursorPixelX - rect.left;
    const relY = cursorPixelY - rect.top;

    // If pinching and cursor is within container bounds
    if (gestureResult.gesture === 'PINCH' && relX >= 0 && relX <= rect.width && relY >= 0 && relY <= rect.height) {
      // If we are dragging a card, update its coordinates
      if (draggedCardId) {
        setCards((prev) =>
          prev.map((c) =>
            c.id === draggedCardId
              ? {
                  ...c,
                  x: Math.max(10, Math.min(rect.width - 120, relX - 50)),
                  y: Math.max(10, Math.min(rect.height - 80, relY - 30)),
                }
              : c
          )
        );
      }
    } else {
      if (draggedCardId) {
        setDraggedCardId(null);
      }
    }
  }, [gestureResult, draggedCardId]);

  // Click action dispatcher
  useEffect(() => {
    if (!lastAction) return;

    if (lastAction.action === 'SELECT_CLICK') {
      setClickCount((c) => c + 1);
      setLastClickedElement('Virtual Pinch Clicked!');
      setToggleState((t) => !t);
    } else if (lastAction.action === 'INCREASE') {
      setSliderVal((v) => Math.min(100, v + 10));
    } else if (lastAction.action === 'DECREASE') {
      setSliderVal((v) => Math.max(0, v - 10));
    }
  }, [lastAction]);

  return (
    <div
      id="virtual-mouse-demo"
      ref={containerRef}
      className="relative overflow-hidden border border-[#1C1C1C] bg-[#EFECE6] shadow-sm p-6 transition-all min-h-[360px]"
    >
      {/* Header bar */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1C1C1C]/15">
        <div className="flex items-center gap-2">
          <Crosshair className="h-4 w-4 text-[#8B4513]" />
          <span className="text-[10px] font-mono font-bold text-[#8B4513] uppercase tracking-widest">
            FIG. 05 — AIR-CURSOR CALIBRATION
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono bg-[#F9F7F2] px-2.5 py-0.5 border border-[#1C1C1C]/20 text-[#1C1C1C]">
            CLICKS: <span className="text-[#8B4513] font-bold">{clickCount}</span>
          </span>
          {lastClickedElement && (
            <span className="text-[10px] font-mono uppercase text-[#F9F7F2] bg-[#1C1C1C] px-2 py-0.5 border border-[#1C1C1C]">
              {lastClickedElement}
            </span>
          )}
        </div>
      </div>

      {/* Interactive Controls Field */}
      <div className="my-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Toggle Button Box */}
        <div className="p-4 bg-[#F9F7F2] border border-[#1C1C1C]/20 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-serif font-bold italic text-[#1C1C1C]">State Disconnect Relay</span>
            <button
              id="virtual-toggle-btn"
              onClick={() => {
                setToggleState(!toggleState);
                setClickCount((c) => c + 1);
              }}
              className="text-[#1C1C1C] hover:text-[#8B4513] transition-colors"
            >
              {toggleState ? (
                <ToggleRight className="h-7 w-7 text-[#8B4513]" />
              ) : (
                <ToggleLeft className="h-7 w-7 text-[#1C1C1C]/40" />
              )}
            </button>
          </div>
          <p className="text-xs text-[#1C1C1C]/70 font-sans">
            Pinch in mid-air or trigger SELECT to flip switch. Status:{' '}
            <span className={toggleState ? 'text-[#8B4513] font-bold font-mono' : 'text-[#1C1C1C]/60 font-mono'}>
              {toggleState ? 'ACTIVE' : 'STANDBY'}
            </span>
          </p>
        </div>

        {/* Spatial Slider Box */}
        <div className="p-4 bg-[#F9F7F2] border border-[#1C1C1C]/20 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-serif font-bold italic text-[#1C1C1C]">Kinetic Sensitivity Flux</span>
            <span className="text-xs font-mono font-bold text-[#8B4513]">{sliderVal}%</span>
          </div>
          <input
            id="virtual-slider"
            type="range"
            min="0"
            max="100"
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full h-1.5 bg-[#E5E1D8] appearance-none cursor-pointer accent-[#8B4513]"
          />
          <div className="flex justify-between text-[10px] font-mono uppercase text-[#1C1C1C]/50">
            <span>0 (Damped)</span>
            <span>50 (Standard)</span>
            <span>100 (Hyper)</span>
          </div>
        </div>
      </div>

      {/* Floating Spatial Cards Area */}
      <div className="relative h-40 w-full bg-[#F9F7F2] border border-dashed border-[#1C1C1C]/30 p-2 overflow-hidden">
        <span className="absolute top-2 right-2 text-[9px] text-[#1C1C1C]/40 font-mono uppercase tracking-widest">
          DRAGGABLE EDITORIAL MODULES
        </span>

        {cards.map((card) => {
          const IconC = card.icon;
          return (
            <div
              key={card.id}
              id={`draggable-card-${card.id}`}
              onMouseDown={() => setDraggedCardId(card.id)}
              style={{
                position: 'absolute',
                left: `${card.x}px`,
                top: `${card.y}px`,
              }}
              className={`cursor-grab active:cursor-grabbing p-2.5 border ${card.color} shadow-sm transition-shadow hover:shadow flex items-center gap-2 select-none`}
            >
              <IconC className="h-3.5 w-3.5 text-[#8B4513]" />
              <span className="text-xs font-sans font-bold whitespace-nowrap">{card.title}</span>
              <Move className="h-3 w-3 text-[#1C1C1C]/40 ml-1" />
            </div>
          );
        })}
      </div>

      {/* Footnote */}
      <div className="mt-4 pt-3 border-t border-[#1C1C1C]/15 flex items-center justify-between text-xs text-[#1C1C1C]/70">
        <div className="flex items-center gap-2 text-[11px] font-sans">
          <Hand className="h-3.5 w-3.5 text-[#8B4513]" />
          <span>Point with index finger to aim cursor • Pinch thumb & index to click / drag elements</span>
        </div>
      </div>
    </div>
  );
};

