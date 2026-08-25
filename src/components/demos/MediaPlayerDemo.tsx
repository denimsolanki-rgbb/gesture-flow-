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
    title: 'Cybernetic Horizon',
    artist: 'Neural Odyssey',
    album: 'Deep Vision EP',
    duration: 214,
    cover: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
    color: 'from-blue-600/30 via-indigo-600/20 to-purple-600/30',
  },
  {
    id: 2,
    title: 'Synthetic Aurora',
    artist: 'Lumina Wave',
    album: 'Quantum Pulse',
    duration: 188,
    cover: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=600&q=80',
    color: 'from-cyan-600/30 via-teal-600/20 to-emerald-600/30',
  },
  {
    id: 3,
    title: 'Vectors in Motion',
    artist: 'Prism Algorithm',
    album: 'Latent Space',
    duration: 245,
    cover: 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=600&q=80',
    color: 'from-purple-600/30 via-pink-600/20 to-rose-600/30',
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
      className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/80 p-6 backdrop-blur-xl shadow-2xl transition-all"
    >
      {/* Dynamic Ambient Background Glow */}
      <div
        className={`absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gradient-to-br ${currentTrack.color} opacity-40 blur-3xl transition-all duration-700 pointer-events-none`}
      />

      <div className="relative z-10 flex flex-col md:flex-row gap-6 items-center">
        {/* Album Artwork with Vinyl Rotation */}
        <div className="relative group flex-shrink-0">
          <div
            className={`relative h-44 w-44 rounded-2xl overflow-hidden shadow-2xl border border-slate-700/50 ${
              isPlaying ? 'ring-2 ring-cyan-500/50 shadow-cyan-500/10' : ''
            }`}
          >
            <img
              src={currentTrack.cover}
              alt={currentTrack.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {isPlaying && (
              <div className="absolute inset-0 bg-slate-950/20 backdrop-brightness-95 flex items-center justify-center">
                <Disc3 className="h-10 w-10 text-cyan-400 animate-spin opacity-80" style={{ animationDuration: '6s' }} />
              </div>
            )}
          </div>

          <button
            id="media-like-btn"
            onClick={() => setLiked(!liked)}
            className={`absolute bottom-2 right-2 p-2.5 rounded-full backdrop-blur-md border transition-all ${
              liked
                ? 'bg-rose-500/20 border-rose-500 text-rose-400'
                : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title="Gesture: Thumbs Up to Like"
          >
            <Heart className={`h-4 w-4 ${liked ? 'fill-rose-500' : ''}`} />
          </button>
        </div>

        {/* Track Details & Visualizer */}
        <div className="flex-1 w-full flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Music2 className="h-3 w-3" />
                Gesture-Controlled Track
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Track {currentTrackIndex + 1} of {TRACKS.length}
              </span>
            </div>

            <h3 className="text-xl font-bold text-slate-100 tracking-tight mt-1.5 line-clamp-1">
              {currentTrack.title}
            </h3>
            <p className="text-sm text-slate-400 font-medium line-clamp-1">
              {currentTrack.artist} • <span className="text-slate-500">{currentTrack.album}</span>
            </p>
          </div>

          {/* Equalizer Visualizer Bars */}
          <div className="flex items-end gap-1 h-10 px-2 py-1 rounded-lg bg-slate-950/50 border border-slate-800/80">
            {visualizerHeights.map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t transition-all duration-300"
                style={{
                  height: isPlaying ? `${h}%` : '15%',
                  backgroundColor: isPlaying
                    ? i % 2 === 0
                      ? '#38bdf8'
                      : '#818cf8'
                    : '#475569',
                  opacity: isPlaying ? 0.85 : 0.3,
                }}
              />
            ))}
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden cursor-pointer">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 rounded-full transition-all duration-300"
                style={{ width: `${(progressSec / currentTrack.duration) * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-mono text-slate-400">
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
                className="p-2.5 rounded-xl bg-slate-800/70 hover:bg-slate-700 text-slate-200 border border-slate-700/60 transition-all"
                title="Gesture: Swipe Left or Point Left"
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                id="media-play-btn"
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 active:scale-95 transition-all"
                title="Gesture: Open Palm to Play/Pause"
              >
                {isPlaying ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white ml-0.5" />}
              </button>

              <button
                id="media-next-btn"
                onClick={() => {
                  setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
                  setProgressSec(0);
                }}
                className="p-2.5 rounded-xl bg-slate-800/70 hover:bg-slate-700 text-slate-200 border border-slate-700/60 transition-all"
                title="Gesture: Swipe Right or Point Right"
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>

            {/* Gesture-Controlled Volume */}
            <div className="flex items-center gap-2.5 bg-slate-950/60 px-3.5 py-2 rounded-xl border border-slate-800">
              <button
                id="media-mute-toggle"
                onClick={() => onVolumeChange(volume === 0 ? 70 : 0)}
                className="text-slate-400 hover:text-slate-200"
              >
                {volume === 0 ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-cyan-400" />}
              </button>
              <input
                id="media-volume-slider"
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="w-20 md:w-28 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                title="Gesture: Thumbs Up / Down or Point Up / Down"
              />
              <span className="text-xs font-mono font-semibold text-cyan-400 w-8 text-right">
                {volume}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Gesture Instruction Footer Bar */}
      <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
        <div className="flex items-center gap-3">
          <span className="text-slate-300 font-medium flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            Media Gestures:
          </span>
          <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300">✋ Palm = Play/Pause</span>
          <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300">👉 Point / Swipe = Skip</span>
          <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300">👍 Thumbs Up = Like</span>
          <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300">☝️ Point Up = Volume +</span>
        </div>
      </div>
    </div>
  );
};
