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
    bulletPoints: [
      'Zero-hardware touchless interface using client-side WebAssembly computer vision',
      'Real-time 21-point spatial hand coordinate geometry tracking at 30+ FPS',
      'Mathematical vector heuristics for sub-100ms gesture classification',
    ],
  },
  {
    id: 2,
    category: 'Architecture & Inference',
    title: 'Client-Side Neural Architecture & Privacy',
    subtitle: '100% on-device processing ensuring zero visual frames ever leave the user browser.',
    icon: Cpu,
    bulletPoints: [
      'GPU WebGL delegate acceleration with automatic CPU fallback redundancy',
      'Sliding-window trajectory buffers for dynamic velocity swipe classification',
      'Hysteresis and temporal debounce filters eliminating accidental double-triggers',
    ],
  },
  {
    id: 3,
    category: 'Multimodal Interaction',
    title: 'Bimanual & Spatial Gesture Vocabulary',
    subtitle: 'From subtle micro-pinches to dual-hand zoom expansions and emergency safety stops.',
    icon: Layers,
    bulletPoints: [
      'Synchronous dual-hand wrist delta vector tracking for continuous zooming',
      'Virtual air-cursor tracking with exponential moving average stabilization',
      'Context-aware control modes: Media, Navigation, Presentation, and Custom mapping',
    ],
  },
  {
    id: 4,
    category: 'Future Roadmap',
    title: 'Spatial AI & Ambient Ubiquitous Control',
    subtitle: 'Extending gesture synthesis into 3D canvases, robotic teleoperation, and AR headsets.',
    icon: Sparkles,
    bulletPoints: [
      'Adaptive user calibration learning individual hand anatomy and joint flexibility',
      'WebXR & Spatial Audio feedback integration for rich immersive confirmation',
      'Extensible API architecture for smart home & browser automation extension',
    ],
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
      className={`relative overflow-hidden border border-[#1C1C1C] bg-[#EFECE6] shadow-sm transition-all ${
        isFullscreen ? 'fixed inset-4 z-50 p-8 flex flex-col justify-between' : 'p-6 min-h-[380px]'
      }`}
    >
      {/* Header bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-[#1C1C1C]/15 pb-3">
        <div className="flex items-center gap-2">
          <Tv className="h-4 w-4 text-[#8B4513]" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#8B4513]">
            SECTION {currentSlideIndex + 1} — {slide.category}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {autoAdvance && (
            <span className="flex items-center gap-1 text-[10px] font-mono text-[#8B4513] bg-[#F9F7F2] px-2 py-0.5 border border-[#1C1C1C]/20">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8B4513] animate-ping" />
              AUTO-SEQUENCE
            </span>
          )}

          <span className="text-xs font-mono font-bold text-[#1C1C1C] bg-[#F9F7F2] px-2.5 py-0.5 border border-[#1C1C1C]/20">
            0{currentSlideIndex + 1} / 0{SLIDES.length}
          </span>

          <button
            id="pres-fullscreen-btn"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1 bg-[#F9F7F2] border border-[#1C1C1C]/20 text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-[#F9F7F2] transition-colors"
            title="Toggle Expanded Slide View"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Slide Content Body */}
      <div className="relative z-10 my-6 space-y-5">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-[#F9F7F2] border border-[#1C1C1C] text-[#8B4513]">
            <IconComp className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-2xl md:text-3xl font-serif font-bold italic text-[#1C1C1C] tracking-tight leading-snug">
              {slide.title}
            </h2>
            <p className="text-xs md:text-sm text-[#1C1C1C]/70 leading-relaxed font-sans">
              {slide.subtitle}
            </p>
          </div>
        </div>

        {/* Bullet Points */}
        <div className="grid grid-cols-1 gap-2.5 pt-2">
          {slide.bulletPoints.map((point, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 p-3 bg-[#F9F7F2] border border-[#1C1C1C]/20 transition-all hover:border-[#1C1C1C]/50"
            >
              <CheckCircle2 className="h-4 w-4 text-[#8B4513] flex-shrink-0 mt-0.5" />
              <span className="text-xs text-[#1C1C1C] font-medium leading-normal font-sans">{point}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="relative z-10 pt-4 border-t border-[#1C1C1C]/15 flex flex-wrap items-center justify-between gap-3">
        {/* Pagination Dots */}
        <div className="flex items-center gap-1.5">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              id={`pres-slide-dot-${i}`}
              onClick={() => setCurrentSlideIndex(i)}
              className={`h-1.5 transition-all ${
                i === currentSlideIndex
                  ? 'w-8 bg-[#1C1C1C]'
                  : 'w-2 bg-[#C8C3B8] hover:bg-[#8B4513]'
              }`}
            />
          ))}
        </div>

        {/* Button Controls */}
        <div className="flex items-center gap-2">
          <button
            id="pres-prev-btn"
            onClick={() => setCurrentSlideIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
            className="flex items-center gap-1 px-3 py-1.5 bg-[#F9F7F2] hover:bg-[#1C1C1C] hover:text-[#F9F7F2] text-[#1C1C1C] text-xs font-semibold uppercase tracking-wider border border-[#1C1C1C]/20 transition-all"
            title="Gesture: Swipe Left or Point Left"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>

          <button
            id="pres-auto-btn"
            onClick={() => setAutoAdvance(!autoAdvance)}
            className={`p-1.5 border text-xs font-semibold transition-all ${
              autoAdvance
                ? 'bg-[#8B4513] text-white border-[#8B4513]'
                : 'bg-[#F9F7F2] border-[#1C1C1C]/20 text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-[#F9F7F2]'
            }`}
            title="Gesture: Open Palm to Auto Play/Pause"
          >
            {autoAdvance ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <button
            id="pres-next-btn"
            onClick={() => setCurrentSlideIndex((prev) => (prev + 1) % SLIDES.length)}
            className="flex items-center gap-1 px-3.5 py-1.5 bg-[#1C1C1C] hover:bg-[#8B4513] text-[#F9F7F2] text-xs font-semibold uppercase tracking-wider transition-all"
            title="Gesture: Swipe Right or Point Right"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

