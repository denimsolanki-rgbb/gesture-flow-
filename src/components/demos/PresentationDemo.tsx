import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Tv,
  Sparkles,
  Layers,
  Cpu,
  Eye,
  CheckCircle2,
  Play,
  Pause,
} from 'lucide-react';
import { ActionType } from '../../types';

interface PresentationDemoProps {
  lastAction: { action: ActionType; timestamp: number } | null;
}

const SLIDES = [
  {
    id: 1,
    category: 'Computer Vision & AI',
    title: 'The Next Generation of Touchless Computing',
    subtitle: 'Bridging human kinetics and digital interfaces with low-latency spatial vision models.',
    icon: Eye,
    gradient: 'from-blue-600/20 via-cyan-600/10 to-transparent',
    bulletPoints: [
      'Zero-hardware touchless interface using client-side WebAssembly computer vision',
      'Real-time 21-point spatial hand coordinate geometry tracking at 30+ FPS',
      'Mathematical vector heuristics for sub-100ms gesture classification',
    ],
    accent: 'border-cyan-500/40 text-cyan-400',
  },
  {
    id: 2,
    category: 'Architecture & Inference',
    title: 'Client-Side Neural Architecture & Privacy',
    subtitle: '100% on-device processing ensuring zero visual frames ever leave the user browser.',
    icon: Cpu,
    gradient: 'from-purple-600/20 via-indigo-600/10 to-transparent',
    bulletPoints: [
      'GPU WebGL delegate acceleration with automatic CPU fallback redundancy',
      'Sliding-window trajectory buffers for dynamic velocity swipe classification',
      'Hysteresis and temporal debounce filters eliminating accidental double-triggers',
    ],
    accent: 'border-purple-500/40 text-purple-400',
  },
  {
    id: 3,
    category: 'Multimodal Interaction',
    title: 'Bimanual & Spatial Gesture Vocabulary',
    subtitle: 'From subtle micro-pinches to dual-hand zoom expansions and emergency safety stops.',
    icon: Layers,
    gradient: 'from-emerald-600/20 via-teal-600/10 to-transparent',
    bulletPoints: [
      'Synchronous dual-hand wrist delta vector tracking for continuous zooming',
      'Virtual air-cursor tracking with exponential moving average stabilization',
      'Context-aware control modes: Media, Navigation, Presentation, and Custom mapping',
    ],
    accent: 'border-emerald-500/40 text-emerald-400',
  },
  {
    id: 4,
    category: 'Future Roadmap',
    title: 'Spatial AI & Ambient Ubiquitous Control',
    subtitle: 'Extending gesture synthesis into 3D canvases, robotic teleoperation, and AR headsets.',
    icon: Sparkles,
    gradient: 'from-amber-600/20 via-orange-600/10 to-transparent',
    bulletPoints: [
      'Adaptive user calibration learning individual hand anatomy and joint flexibility',
      'WebXR & Spatial Audio feedback integration for rich immersive confirmation',
      'Extensible API architecture for smart home & browser automation extension',
    ],
    accent: 'border-amber-500/40 text-amber-400',
  },
];

export const PresentationDemo: React.FC<PresentationDemoProps> = ({ lastAction }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(false);

  const slide = SLIDES[currentSlideIndex];

  // Listen to gestures
  useEffect(() => {
    if (!lastAction) return;

    switch (lastAction.action) {
      case 'NEXT':
      case 'NAVIGATE_FORWARD':
        setCurrentSlideIndex((prev) => (prev + 1) % SLIDES.length);
        break;
      case 'PREVIOUS':
      case 'NAVIGATE_BACK':
        setCurrentSlideIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
        break;
      case 'PLAY_PAUSE':
        setAutoAdvance((prev) => !prev);
        break;
      case 'STOP':
      case 'REJECT':
        setAutoAdvance(false);
        break;
      case 'CONFIRM':
        setIsFullscreen((prev) => !prev);
        break;
    }
  }, [lastAction]);

  // Auto advance timer
  useEffect(() => {
    if (!autoAdvance) return;
    const timer = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [autoAdvance]);

  const IconComp = slide.icon;

  return (
    <div
      id="presentation-demo"
      className={`relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/90 backdrop-blur-xl shadow-2xl transition-all ${
        isFullscreen ? 'fixed inset-4 z-50 p-8 flex flex-col justify-between' : 'p-6 min-h-[380px]'
      }`}
    >
      {/* Dynamic Slide Background */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${slide.gradient} pointer-events-none transition-all duration-700`}
      />

      {/* Header bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Tv className="h-4 w-4 text-indigo-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            {slide.category}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {autoAdvance && (
            <span className="flex items-center gap-1 text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-ping" />
              Auto-Advancing
            </span>
          )}

          <span className="text-xs font-mono font-bold text-slate-400 bg-slate-800 px-2.5 py-1 rounded-lg">
            {currentSlideIndex + 1} / {SLIDES.length}
          </span>

          <button
            id="pres-fullscreen-btn"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition-colors"
            title="Toggle Expanded Slide View"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Slide Content Body */}
      <div className="relative z-10 my-6 space-y-5">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-2xl bg-slate-800/80 border ${slide.accent}`}>
            <IconComp className="h-7 w-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight leading-snug">
              {slide.title}
            </h2>
            <p className="text-sm md:text-base text-slate-300 font-normal leading-relaxed">
              {slide.subtitle}
            </p>
          </div>
        </div>

        {/* Bullet Points */}
        <div className="grid grid-cols-1 gap-2.5 pt-2">
          {slide.bulletPoints.map((point, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/40 border border-slate-800/60 transition-all hover:bg-slate-950/60"
            >
              <CheckCircle2 className="h-5 w-5 text-cyan-400 flex-shrink-0 mt-0.5" />
              <span className="text-sm text-slate-200 font-medium leading-normal">{point}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="relative z-10 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        {/* Pagination Dots */}
        <div className="flex items-center gap-1.5">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              id={`pres-slide-dot-${i}`}
              onClick={() => setCurrentSlideIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === currentSlideIndex
                  ? 'w-8 bg-cyan-400'
                  : 'w-2 bg-slate-700 hover:bg-slate-600'
              }`}
            />
          ))}
        </div>

        {/* Button Controls */}
        <div className="flex items-center gap-2">
          <button
            id="pres-prev-btn"
            onClick={() => setCurrentSlideIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/60 transition-all"
            title="Gesture: Swipe Left or Point Left"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev Slide
          </button>

          <button
            id="pres-auto-btn"
            onClick={() => setAutoAdvance(!autoAdvance)}
            className={`p-2 rounded-xl border text-xs font-semibold transition-all ${
              autoAdvance
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                : 'bg-slate-800 border-slate-700/60 text-slate-300 hover:bg-slate-700'
            }`}
            title="Gesture: Open Palm to Auto Play/Pause"
          >
            {autoAdvance ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>

          <button
            id="pres-next-btn"
            onClick={() => setCurrentSlideIndex((prev) => (prev + 1) % SLIDES.length)}
            className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs font-semibold shadow-md shadow-cyan-500/20 transition-all"
            title="Gesture: Swipe Right or Point Right"
          >
            Next Slide
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
