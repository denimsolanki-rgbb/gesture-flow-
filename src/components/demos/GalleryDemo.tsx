import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Maximize,
  Compass,
  Sliders,
} from 'lucide-react';
import { ActionType } from '../../types';

interface GalleryDemoProps {
  lastAction: { action: ActionType; timestamp: number } | null;
  zoomLevel: number;
  onZoomChange: (newZoom: number) => void;
}

const GALLERY_IMAGES = [
  {
    id: 1,
    title: 'Nebula Observatory',
    location: 'Atacama Desert, Chile',
    src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
    tags: ['Astrophotography', 'Spatial', 'Deep Sky'],
  },
  {
    id: 2,
    title: 'Cyberpunk Metropolis',
    location: 'Neo-Tokyo, Japan',
    src: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
    tags: ['Architecture', 'Neon', 'Urban'],
  },
  {
    id: 3,
    title: 'Bioluminescent Shoreline',
    location: 'Vaadhoo Island, Maldives',
    src: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1000&q=80',
    tags: ['Nature', 'Bioluminescence', 'Ocean'],
  },
  {
    id: 4,
    title: 'Nordic Aurora Borealis',
    location: 'Tromsø, Norway',
    src: 'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&w=1000&q=80',
    tags: ['Aurora', 'Arctic', 'Atmosphere'],
  },
];

export const GalleryDemo: React.FC<GalleryDemoProps> = ({
  lastAction,
  zoomLevel,
  onZoomChange,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [activeFilter, setActiveFilter] = useState<'normal' | 'cyber' | 'warm' | 'monochrome'>('normal');

  const currentImage = GALLERY_IMAGES[currentIdx];

  useEffect(() => {
    if (!lastAction) return;

    switch (lastAction.action) {
      case 'NEXT':
      case 'NAVIGATE_FORWARD':
        setCurrentIdx((prev) => (prev + 1) % GALLERY_IMAGES.length);
        break;
      case 'PREVIOUS':
      case 'NAVIGATE_BACK':
        setCurrentIdx((prev) => (prev - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length);
        break;
      case 'ZOOM_IN':
      case 'INCREASE':
        onZoomChange(Math.min(220, zoomLevel + 20));
        break;
      case 'ZOOM_OUT':
      case 'DECREASE':
        onZoomChange(Math.max(60, zoomLevel - 20));
        break;
      case 'SELECT_CLICK':
        // Cycle filter on pinch
        setActiveFilter((prev) => {
          if (prev === 'normal') return 'cyber';
          if (prev === 'cyber') return 'warm';
          if (prev === 'warm') return 'monochrome';
          return 'normal';
        });
        break;
      case 'CONFIRM':
        onZoomChange(100);
        break;
    }
  }, [lastAction]);

  const getFilterStyle = () => {
    switch (activeFilter) {
      case 'cyber':
        return 'hue-rotate-90 saturate-150 contrast-125';
      case 'warm':
        return 'sepia-50 brightness-105 saturate-125';
      case 'monochrome':
        return 'grayscale contrast-125';
      default:
        return '';
    }
  };

  return (
    <div
      id="gallery-demo"
      className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/85 backdrop-blur-xl shadow-2xl p-6 transition-all"
    >
      {/* Header controls */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            Gesture Photo Explorer
          </span>
        </div>

        {/* Zoom Level Indicator */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950/70 border border-slate-800 px-3 py-1 rounded-xl text-xs font-mono text-cyan-300">
            <ZoomIn className="h-3.5 w-3.5 text-cyan-400" />
            <span>Zoom: {zoomLevel}%</span>
          </div>

          <button
            id="gallery-zoom-reset"
            onClick={() => onZoomChange(100)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
            title="Reset Zoom to 100%"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage Container */}
      <div className="relative my-4 h-64 md:h-72 w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
        {/* The Scalable Image */}
        <div
          className="relative w-full h-full flex items-center justify-center transition-transform duration-300 ease-out"
          style={{ transform: `scale(${zoomLevel / 100})` }}
        >
          <img
            src={currentImage.src}
            alt={currentImage.title}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-all duration-500 ${getFilterStyle()}`}
          />
        </div>

        {/* Overlay Badges */}
        <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
          <p className="font-semibold text-slate-100">{currentImage.title}</p>
          <p className="text-[11px] text-slate-400">{currentImage.location}</p>
        </div>

        <div className="absolute bottom-3 right-3 flex items-center gap-1">
          {currentImage.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-[10px] font-mono bg-slate-950/80 backdrop-blur-md text-cyan-300 px-2 py-0.5 rounded-md border border-slate-800"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Floating Quick Nav Arrows on Canvas */}
        <button
          id="gallery-prev-overlay"
          onClick={() => setCurrentIdx((prev) => (prev - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length)}
          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white backdrop-blur border border-slate-700/60 transition-all hover:scale-110"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          id="gallery-next-overlay"
          onClick={() => setCurrentIdx((prev) => (prev + 1) % GALLERY_IMAGES.length)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white backdrop-blur border border-slate-700/60 transition-all hover:scale-110"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Footer controls & Thumbnail Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {/* Thumbnails */}
        <div className="flex items-center gap-2">
          {GALLERY_IMAGES.map((img, i) => (
            <button
              key={img.id}
              id={`gallery-thumb-${i}`}
              onClick={() => setCurrentIdx(i)}
              className={`h-10 w-14 rounded-lg overflow-hidden border transition-all ${
                i === currentIdx
                  ? 'border-cyan-400 ring-2 ring-cyan-500/40 scale-105'
                  : 'border-slate-800 opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={img.src}
                alt={img.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>

        {/* Manual Zoom Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            id="gallery-zoom-out-btn"
            onClick={() => onZoomChange(Math.max(60, zoomLevel - 20))}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 text-xs font-medium flex items-center gap-1"
            title="Two-hand Move Together or Gesture Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
            Zoom -
          </button>

          <button
            id="gallery-zoom-in-btn"
            onClick={() => onZoomChange(Math.min(220, zoomLevel + 20))}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 text-xs font-medium flex items-center gap-1"
            title="Two-hand Move Apart or Gesture Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
            Zoom +
          </button>

          <button
            id="gallery-filter-btn"
            onClick={() => {
              setActiveFilter((prev) => (prev === 'normal' ? 'cyber' : prev === 'cyber' ? 'warm' : 'normal'));
            }}
            className="px-2.5 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-medium flex items-center gap-1"
            title="Pinch to cycle filters"
          >
            <Sliders className="h-3.5 w-3.5" />
            Filter: {activeFilter}
          </button>
        </div>
      </div>
    </div>
  );
};
