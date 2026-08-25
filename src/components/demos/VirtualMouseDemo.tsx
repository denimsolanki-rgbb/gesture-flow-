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
    { id: '1', title: 'Neural Core', icon: Zap, color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40', x: 20, y: 30 },
    { id: '2', title: 'Shield Matrix', icon: Shield, color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40', x: 170, y: 30 },
    { id: '3', title: 'Plasma Thruster', icon: Flame, color: 'bg-rose-500/20 text-rose-400 border-rose-500/40', x: 320, y: 30 },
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
      className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/85 backdrop-blur-xl shadow-2xl p-6 transition-all min-h-[360px]"
    >
      {/* Header bar */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Crosshair className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
            Air-Cursor Interactive Canvas
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-slate-300">
            Clicks: <span className="text-emerald-400 font-bold">{clickCount}</span>
          </span>
          {lastClickedElement && (
            <span className="text-xs text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800 animate-pulse">
              {lastClickedElement}
            </span>
          )}
        </div>
      </div>

      {/* Interactive Controls Field */}
      <div className="my-5 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Toggle Button Box */}
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-200">Quantum Field Generator</span>
            <button
              id="virtual-toggle-btn"
              onClick={() => {
                setToggleState(!toggleState);
                setClickCount((c) => c + 1);
              }}
              className="text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              {toggleState ? (
                <ToggleRight className="h-8 w-8 text-emerald-400" />
              ) : (
                <ToggleLeft className="h-8 w-8 text-slate-500" />
              )}
            </button>
          </div>
          <p className="text-xs text-slate-400">
            Pinch in mid-air or trigger SELECT to flip state. Status:{' '}
            <span className={toggleState ? 'text-emerald-400 font-semibold' : 'text-slate-500'}>
              {toggleState ? 'ACTIVE (ONLINE)' : 'STANDBY'}
            </span>
          </p>
        </div>

        {/* Spatial Slider Box */}
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-200">Kinetic Sensitivity Flux</span>
            <span className="text-xs font-mono font-bold text-cyan-400">{sliderVal}%</span>
          </div>
          <input
            id="virtual-slider"
            type="range"
            min="0"
            max="100"
            value={sliderVal}
            onChange={(e) => setSliderVal(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
          <div className="flex justify-between text-[11px] text-slate-500">
            <span>0 (Damped)</span>
            <span>50 (Standard)</span>
            <span>100 (Hyper)</span>
          </div>
        </div>
      </div>

      {/* Floating Spatial Cards Area */}
      <div className="relative h-40 w-full rounded-xl bg-slate-950/40 border border-dashed border-slate-800 p-2 overflow-hidden">
        <span className="absolute top-2 right-2 text-[10px] text-slate-600 font-mono">
          DRAGGABLE SPATIAL TILES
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
              className={`cursor-grab active:cursor-grabbing p-3 rounded-xl border ${card.color} shadow-lg backdrop-blur-md transition-shadow hover:scale-105 flex items-center gap-2 select-none`}
            >
              <IconC className="h-4 w-4" />
              <span className="text-xs font-bold whitespace-nowrap">{card.title}</span>
              <Move className="h-3 w-3 opacity-60 ml-1" />
            </div>
          );
        })}
      </div>

      {/* Footnote */}
      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Hand className="h-3.5 w-3.5 text-emerald-400" />
          <span>Point with index finger to aim cursor • Pinch fingers to click / grab</span>
        </div>
      </div>
    </div>
  );
};
