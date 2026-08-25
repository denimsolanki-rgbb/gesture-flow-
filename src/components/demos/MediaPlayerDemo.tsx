import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Heart,
  Music2,
  Disc3,
  Repeat,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { ActionType } from '../../types';

interface MediaPlayerDemoProps {
  lastAction: { action: ActionType; timestamp: number } | null;
  volume: number;
  onVolumeChange: (newVol: number) => void;
}

const TRACKS = [
  {
    id: 1,
    title: 'Architectural Resonance No. 4',
    artist: 'Ensemble Optique',
    album: 'Spatial Monograph',
    duration: 214,
    cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 2,
    title: 'Nocturne in Warm Terracotta',
    artist: 'Atelier de Son',
    album: 'Form & Proportion',
    duration: 188,
    cover: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 3,
    title: 'Linear Horizons',
    artist: 'Bauhaus Trio',
    album: 'Geometric Cadence',
    duration: 245,
    cover: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=600&q=80',
  },
];

export const MediaPlayerDemo: React.FC<MediaPlayerDemoProps> = ({
  lastAction,
  volume,
  onVolumeChange,
}) => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [liked, setLiked] = useState<boolean>(false);
  const [progressSec, setProgressSec] = useState(42);
  const [visualizerHeights, setVisualizerHeights] = useState<number[]>(
    Array.from({ length: 24 }, () => Math.floor(Math.random() * 60) + 20)
  );

  const currentTrack = TRACKS[currentTrackIndex];

  // Listen to gesture actions directed at media
  useEffect(() => {
    if (!lastAction) return;

    switch (lastAction.action) {
      case 'PLAY_PAUSE':
        setIsPlaying((prev) => !prev);
        break;
      case 'STOP':
        setIsPlaying(false);
        setProgressSec(0);
        break;
      case 'NEXT':
        setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
        setProgressSec(0);
        break;
      case 'PREVIOUS':
        setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
        setProgressSec(0);
        break;
      case 'CONFIRM':
        setLiked((prev) => !prev);
        break;
      case 'INCREASE':
        onVolumeChange(Math.min(100, volume + 10));
        break;
      case 'DECREASE':
        onVolumeChange(Math.max(0, volume - 10));
        break;
    }
  }, [lastAction]);

  // Audio ticker & Visualizer animation
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setProgressSec((p) => {
        if (p >= currentTrack.duration) {
          setCurrentTrackIndex((idx) => (idx + 1) % TRACKS.length);
          return 0;
        }
        return p + 1;
      });

      // Animate EQ bars
      setVisualizerHeights(
        Array.from({ length: 24 }, () => Math.floor(Math.random() * 70) + 15)
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, currentTrack.duration]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      id="media-player-demo"
      className="relative overflow-hidden border border-[#1C1C1C] bg-[#EFECE6] p-6 shadow-sm transition-all"
    >
      <div className="relative z-10 flex flex-col md:flex-row gap-6 items-center">
        {/* Album Artwork */}
        <div className="relative group flex-shrink-0">
          <div
            className={`relative h-44 w-44 overflow-hidden border border-[#1C1C1C] bg-[#F9F7F2] ${
              isPlaying ? 'ring-1 ring-[#8B4513]' : ''
            }`}
          >
            <img
              src={currentTrack.cover}
              alt={currentTrack.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover grayscale contrast-125 transition-transform duration-700 group-hover:scale-105"
            />
            {isPlaying && (
              <div className="absolute inset-0 bg-[#1C1C1C]/10 flex items-center justify-center">
                <Disc3 className="h-10 w-10 text-[#F9F7F2] animate-spin opacity-90" style={{ animationDuration: '6s' }} />
              </div>
            )}
          </div>

          <button
            id="media-like-btn"
            onClick={() => setLiked(!liked)}
            className={`absolute bottom-2 right-2 p-2 border transition-all ${
              liked
                ? 'bg-rose-700 text-white border-rose-700'
                : 'bg-[#F9F7F2] border-[#1C1C1C] text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-[#F9F7F2]'
            }`}
            title="Gesture: Thumbs Up to Like"
          >
            <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Track Details & Visualizer */}
        <div className="flex-1 w-full flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] uppercase font-mono tracking-widest bg-[#F9F7F2] text-[#8B4513] border border-[#1C1C1C]/20">
                <Music2 className="h-3 w-3" />
                ACOUSTIC SUITE
              </span>
              <span className="text-[10px] text-[#1C1C1C]/60 font-mono">
                TRACK 0{currentTrackIndex + 1} / 0{TRACKS.length}
              </span>
            </div>

            <h3 className="text-2xl font-serif font-bold italic text-[#1C1C1C] tracking-tight mt-1.5 line-clamp-1">
              {currentTrack.title}
            </h3>
            <p className="text-xs text-[#1C1C1C]/70 font-medium line-clamp-1">
              {currentTrack.artist} • <span className="italic">{currentTrack.album}</span>
            </p>
          </div>

          {/* Equalizer Visualizer Bars */}
          <div className="flex items-end gap-1 h-9 px-2 py-1 bg-[#F9F7F2] border border-[#1C1C1C]/20">
            {visualizerHeights.map((h, i) => (
              <div
                key={i}
                className="flex-1 transition-all duration-300"
                style={{
                  height: isPlaying ? `${h}%` : '15%',
                  backgroundColor: isPlaying
                    ? i % 2 === 0
                      ? '#8B4513'
                      : '#1C1C1C'
                    : '#C8C3B8',
                }}
              />
            ))}
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-1.5 bg-[#E5E1D8] border border-[#1C1C1C]/20 overflow-hidden cursor-pointer">
              <div
                className="h-full bg-[#1C1C1C] transition-all duration-300"
                style={{ width: `${(progressSec / currentTrack.duration) * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono text-[#1C1C1C]/60">
              <span>{formatTime(progressSec)}</span>
              <span>{formatTime(currentTrack.duration)}</span>
            </div>
          </div>

          {/* Playback Controls & Gesture Hints */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2">
              <button
                id="media-prev-btn"
                onClick={() => {
                  setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
                  setProgressSec(0);
                }}
                className="p-2.5 bg-[#F9F7F2] hover:bg-[#1C1C1C] hover:text-[#F9F7F2] text-[#1C1C1C] border border-[#1C1C1C]/30 transition-all"
                title="Gesture: Swipe Left or Point Left"
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                id="media-play-btn"
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-3 bg-[#1C1C1C] hover:bg-[#8B4513] text-[#F9F7F2] active:scale-98 transition-all"
                title="Gesture: Open Palm to Play/Pause"
              >
                {isPlaying ? <Pause className="h-4 w-4 fill-white" /> : <Play className="h-4 w-4 fill-white ml-0.5" />}
              </button>

              <button
                id="media-next-btn"
                onClick={() => {
                  setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
                  setProgressSec(0);
                }}
                className="p-2.5 bg-[#F9F7F2] hover:bg-[#1C1C1C] hover:text-[#F9F7F2] text-[#1C1C1C] border border-[#1C1C1C]/30 transition-all"
                title="Gesture: Swipe Right or Point Right"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>

            {/* Gesture-Controlled Volume */}
            <div className="flex items-center gap-2.5 bg-[#F9F7F2] px-3.5 py-1.5 border border-[#1C1C1C]/20">
              <button
                id="media-mute-toggle"
                onClick={() => onVolumeChange(volume === 0 ? 70 : 0)}
                className="text-[#1C1C1C]/70 hover:text-[#1C1C1C]"
              >
                {volume === 0 ? <VolumeX className="h-4 w-4 text-rose-700" /> : <Volume2 className="h-4 w-4 text-[#8B4513]" />}
              </button>
              <input
                id="media-volume-slider"
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="w-20 md:w-28 h-1 bg-[#E5E1D8] appearance-none cursor-pointer accent-[#8B4513]"
                title="Gesture: Thumbs Up / Down or Point Up / Down"
              />
              <span className="text-xs font-mono font-bold text-[#1C1C1C] w-8 text-right">
                {volume}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Gesture Instruction Footer Bar */}
      <div className="mt-5 pt-3 border-t border-[#1C1C1C]/15 flex flex-wrap items-center justify-between text-xs text-[#1C1C1C]/70 gap-2 font-sans">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="text-[#1C1C1C] font-bold uppercase tracking-wider">
            Gestures:
          </span>
          <span className="bg-[#F9F7F2] border border-[#1C1C1C]/15 px-2 py-0.5">✋ Palm = Play/Pause</span>
          <span className="bg-[#F9F7F2] border border-[#1C1C1C]/15 px-2 py-0.5">👉 Point / Swipe = Skip</span>
          <span className="bg-[#F9F7F2] border border-[#1C1C1C]/15 px-2 py-0.5">👍 Thumbs Up = Like</span>
          <span className="bg-[#F9F7F2] border border-[#1C1C1C]/15 px-2 py-0.5">☝️ Point Up = Vol +</span>
        </div>
      </div>
    </div>
  );
};

