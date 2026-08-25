import React, { useState } from 'react';
import {
  Music,
  Presentation,
  Image as ImageIcon,
  MousePointer,
  FileText,
  Sparkles,
  Layers,
} from 'lucide-react';
import { ActionType, ControlMode, GestureRecognitionResult } from '../../types';
import { MediaPlayerDemo } from './MediaPlayerDemo';
import { PresentationDemo } from './PresentationDemo';
import { GalleryDemo } from './GalleryDemo';
import { VirtualMouseDemo } from './VirtualMouseDemo';
import { ScrollFeedDemo } from './ScrollFeedDemo';

interface InteractiveDemoAreaProps {
  activeMode: ControlMode;
  onModeChange: (mode: ControlMode) => void;
  lastAction: { action: ActionType; timestamp: number } | null;
  gestureResult: GestureRecognitionResult | null;
  volume: number;
  onVolumeChange: (vol: number) => void;
  zoomLevel: number;
  onZoomChange: (zoom: number) => void;
}

export const InteractiveDemoArea: React.FC<InteractiveDemoAreaProps> = ({
  activeMode,
  onModeChange,
  lastAction,
  gestureResult,
  volume,
  onVolumeChange,
  zoomLevel,
  onZoomChange,
}) => {
  const [activeTab, setActiveTab] = useState<'media' | 'presentation' | 'gallery' | 'virtual_mouse' | 'feed'>(
    activeMode === 'MEDIA'
      ? 'media'
      : activeMode === 'PRESENTATION'
      ? 'presentation'
      : activeMode === 'VIRTUAL_MOUSE'
      ? 'virtual_mouse'
      : 'media'
  );

  // Sync tab with mode change if mode changes from header
  React.useEffect(() => {
    if (activeMode === 'MEDIA') setActiveTab('media');
    else if (activeMode === 'PRESENTATION') setActiveTab('presentation');
    else if (activeMode === 'VIRTUAL_MOUSE') setActiveTab('virtual_mouse');
  }, [activeMode]);

  const handleTabClick = (tab: typeof activeTab) => {
    setActiveTab(tab);
    if (tab === 'media') onModeChange('MEDIA');
    else if (tab === 'presentation') onModeChange('PRESENTATION');
    else if (tab === 'virtual_mouse') onModeChange('VIRTUAL_MOUSE');
    else onModeChange('NAVIGATION');
  };

  return (
    <div id="interactive-showcase" className="space-y-4">
      {/* Top Demo Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EFECE6] p-2 border border-[#1C1C1C] shadow-sm">
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
          <button
            id="tab-demo-media"
            onClick={() => handleTabClick('media')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap border ${
              activeTab === 'media'
                ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                : 'text-[#1C1C1C]/70 hover:text-[#1C1C1C] border-transparent hover:border-[#1C1C1C]/30 bg-[#F9F7F2]'
            }`}
          >
            <Music className="h-3.5 w-3.5" />
            Media Studio
          </button>

          <button
            id="tab-demo-presentation"
            onClick={() => handleTabClick('presentation')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap border ${
              activeTab === 'presentation'
                ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                : 'text-[#1C1C1C]/70 hover:text-[#1C1C1C] border-transparent hover:border-[#1C1C1C]/30 bg-[#F9F7F2]'
            }`}
          >
            <Presentation className="h-3.5 w-3.5" />
            Slides Deck
          </button>

          <button
            id="tab-demo-gallery"
            onClick={() => handleTabClick('gallery')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap border ${
              activeTab === 'gallery'
                ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                : 'text-[#1C1C1C]/70 hover:text-[#1C1C1C] border-transparent hover:border-[#1C1C1C]/30 bg-[#F9F7F2]'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Image Canvas
          </button>

          <button
            id="tab-demo-mouse"
            onClick={() => handleTabClick('virtual_mouse')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap border ${
              activeTab === 'virtual_mouse'
                ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                : 'text-[#1C1C1C]/70 hover:text-[#1C1C1C] border-transparent hover:border-[#1C1C1C]/30 bg-[#F9F7F2]'
            }`}
          >
            <MousePointer className="h-3.5 w-3.5" />
            Air Cursor
          </button>

          <button
            id="tab-demo-feed"
            onClick={() => handleTabClick('feed')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap border ${
              activeTab === 'feed'
                ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                : 'text-[#1C1C1C]/70 hover:text-[#1C1C1C] border-transparent hover:border-[#1C1C1C]/30 bg-[#F9F7F2]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Editorial Feed
          </button>
        </div>

        {/* Mode Tag */}
        <div className="flex items-center gap-2 text-xs text-[#1C1C1C]/70 pl-2">
          <span className="hidden sm:inline uppercase text-[10px] tracking-wider font-semibold">Active Engine:</span>
          <span className="font-mono text-xs font-bold text-[#8B4513] bg-[#F9F7F2] px-2 py-0.5 border border-[#1C1C1C]/20">
            {activeMode}
          </span>
        </div>
      </div>

      {/* Main Demo Surface */}
      {activeTab === 'media' && (
        <MediaPlayerDemo
          lastAction={lastAction}
          volume={volume}
          onVolumeChange={onVolumeChange}
        />
      )}

      {activeTab === 'presentation' && <PresentationDemo lastAction={lastAction} />}

      {activeTab === 'gallery' && (
        <GalleryDemo
          lastAction={lastAction}
          zoomLevel={zoomLevel}
          onZoomChange={onZoomChange}
        />
      )}

      {activeTab === 'virtual_mouse' && (
        <VirtualMouseDemo
          lastAction={lastAction}
          gestureResult={gestureResult}
        />
      )}

      {activeTab === 'feed' && <ScrollFeedDemo lastAction={lastAction} />}
    </div>
  );
};

