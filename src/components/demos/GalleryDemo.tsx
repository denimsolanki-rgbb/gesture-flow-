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
    title: 'Monolithic Structure',
    location: 'Atacama Plateau, Chile',
    src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
    tags: ['Architecture', 'Landscape', 'Topography'],
  },
  {
    id: 2,
    title: 'Brutalist Perspectives',
    location: 'Tokyo, Japan',
    src: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
    tags: ['Urbanism', 'Geometry', 'Grid'],
  },
  {
    id: 3,
    title: 'Coastline Contours',
    location: 'Vaadhoo Island, Maldives',
    src: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1000&q=80',
    tags: ['Organic', 'Water', 'Texture'],
  },
  {
    id: 4,
    title: 'Nordic Horizon',
    location: 'Tromsø, Norway',
    src: 'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&w=1000&q=80',
    tags: ['Atmosphere', 'Arctic', 'Silence'],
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
      className="relative overflow-hidden border border-[#1C1C1C] bg-[#EFECE6] shadow-sm p-6 transition-all"
    >
      {/* Header controls */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1C1C1C]/15">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-[#8B4513]" />
          <span className="text-[10px] font-mono font-bold text-[#8B4513] uppercase tracking-widest">
            PLATE 0{currentIdx + 1} — VISUAL ARCHIVE
          </span>
        </div>

        {/* Zoom Level Indicator */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-[#F9F7F2] border border-[#1C1C1C]/20 px-3 py-0.5 text-xs font-mono text-[#1C1C1C]">
            <ZoomIn className="h-3.5 w-3.5 text-[#8B4513]" />
            <span>SCALE: {zoomLevel}%</span>
          </div>

          <button
            id="gallery-zoom-reset"
            onClick={() => onZoomChange(100)}
            className="p-1 bg-[#F9F7F2] border border-[#1C1C1C]/20 hover:bg-[#1C1C1C] hover:text-[#F9F7F2] text-[#1C1C1C] transition-colors"
            title="Reset Zoom to 100%"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage Container */}
      <div className="relative my-4 h-64 md:h-72 w-full overflow-hidden bg-[#F9F7F2] border border-[#1C1C1C] flex items-center justify-center">
        {/* The Scalable Image */}
        <div
          className="relative w-full h-full flex items-center justify-center transition-transform duration-300 ease-out"
          style={{ transform: `scale(${zoomLevel / 100})` }}
        >
          <img
            src={currentImage.src}
            alt={currentImage.title}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover grayscale contrast-125 transition-all duration-500 ${getFilterStyle()}`}
          />
        </div>

        {/* Overlay Badges */}
        <div className="absolute top-3 left-3 bg-[#F9F7F2]/95 px-3 py-1.5 border border-[#1C1C1C] text-xs">
          <p className="font-serif font-bold italic text-sm text-[#1C1C1C]">{currentImage.title}</p>
          <p className="text-[10px] uppercase font-mono tracking-wider text-[#1C1C1C]/70">{currentImage.location}</p>
        </div>

        <div className="absolute bottom-3 right-3 flex items-center gap-1">
          {currentImage.tags.map((tag, idx) => (
            <span
              key={idx}
              className="text-[10px] font-mono uppercase bg-[#1C1C1C] text-[#F9F7F2] px-2 py-0.5"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Floating Quick Nav Arrows on Canvas */}
        <button
          id="gallery-prev-overlay"
          onClick={() => setCurrentIdx((prev) => (prev - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length)}
          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-[#F9F7F2] hover:bg-[#1C1C1C] hover:text-[#F9F7F2] text-[#1C1C1C] border border-[#1C1C1C] transition-all"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <button
          id="gallery-next-overlay"
          onClick={() => setCurrentIdx((prev) => (prev + 1) % GALLERY_IMAGES.length)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-[#F9F7F2] hover:bg-[#1C1C1C] hover:text-[#F9F7F2] text-[#1C1C1C] border border-[#1C1C1C] transition-all"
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
              className={`h-10 w-14 overflow-hidden border transition-all ${
                i === currentIdx
                  ? 'border-[#1C1C1C] ring-2 ring-[#8B4513]'
                  : 'border-[#1C1C1C]/30 opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={img.src}
                alt={img.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover grayscale"
              />
            </button>
          ))}
        </div>

        {/* Manual Zoom Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            id="gallery-zoom-out-btn"
            onClick={() => onZoomChange(Math.max(60, zoomLevel - 20))}
            className="px-2.5 py-1.5 bg-[#F9F7F2] hover:bg-[#1C1C1C] hover:text-[#F9F7F2] text-[#1C1C1C] border border-[#1C1C1C]/20 text-xs font-mono font-medium flex items-center gap-1"
            title="Two-hand Move Together or Gesture Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
            SCALE -
          </button>

          <button
            id="gallery-zoom-in-btn"
            onClick={() => onZoomChange(Math.min(220, zoomLevel + 20))}
            className="px-2.5 py-1.5 bg-[#F9F7F2] hover:bg-[#1C1C1C] hover:text-[#F9F7F2] text-[#1C1C1C] border border-[#1C1C1C]/20 text-xs font-mono font-medium flex items-center gap-1"
            title="Two-hand Move Apart or Gesture Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
            SCALE +
          </button>

          <button
            id="gallery-filter-btn"
            onClick={() => {
              setActiveFilter((prev) => (prev === 'normal' ? 'cyber' : prev === 'cyber' ? 'warm' : 'normal'));
            }}
            className="px-2.5 py-1.5 bg-[#1C1C1C] hover:bg-[#8B4513] text-[#F9F7F2] text-xs font-mono font-medium flex items-center gap-1 uppercase"
            title="Pinch to cycle filters"
          >
            <Sliders className="h-3.5 w-3.5" />
            TINT: {activeFilter}
          </button>
        </div>
      </div>
    </div>
  );
};

