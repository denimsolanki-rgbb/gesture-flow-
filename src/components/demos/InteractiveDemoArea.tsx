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
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 p-2.5 rounded-2xl border border-slate-800 backdrop-blur-xl">
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
          <button
            id="tab-demo-media"
            onClick={() => handleTabClick('media')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'media'
                ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Music className="h-4 w-4" />
            Media Player
          </button>

          <button
            id="tab-demo-presentation"
            onClick={() => handleTabClick('presentation')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'presentation'
                ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-purple-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Presentation className="h-4 w-4" />
            Slide Deck
          </button>

          <button
            id="tab-demo-gallery"
            onClick={() => handleTabClick('gallery')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'gallery'
                ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-lg shadow-teal-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            Image Zoomer
          </button>

          <button
            id="tab-demo-mouse"
            onClick={() => handleTabClick('virtual_mouse')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'virtual_mouse'
                ? 'bg-gradient-to-r from-emerald-600 to-cyan-600 text-white shadow-lg shadow-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <MousePointer className="h-4 w-4" />
            Virtual Air-Mouse
          </button>

          <button
            id="tab-demo-feed"
            onClick={() => handleTabClick('feed')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'feed'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-pink-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <FileText className="h-4 w-4" />
            Scroll Feed
          </button>
        </div>

        {/* Mode Tag */}
        <div className="flex items-center gap-2 text-xs text-slate-400 pl-2">
          <Layers className="h-3.5 w-3.5 text-cyan-400" />
          <span className="hidden sm:inline">Active Control Mode:</span>
          <span className="font-mono font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-800/60">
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
