import React, { useEffect, useRef } from 'react';
import {
  FileText,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Bookmark,
  Share2,
  TrendingUp,
} from 'lucide-react';
import { ActionType } from '../../types';

interface ScrollFeedDemoProps {
  lastAction: { action: ActionType; timestamp: number } | null;
}

const ARTICLES = [
  {
    id: 1,
    category: 'Computer Vision',
    title: 'Transforming Optical Sensors into Touchless Neural Keyboards',
    readTime: '4 min read',
    snippet:
      'Recent breakthroughs in browser WebAssembly compilation and lightweight 3D coordinate estimation permit sub-millisecond pipeline latency on everyday webcams without dedicated depth hardware.',
    tag: 'CV Models',
  },
  {
    id: 2,
    category: 'Spatial AI',
    title: 'Haptic-Free Interaction Paradigms: Designing for Muscle Memory',
    readTime: '6 min read',
    snippet:
      'When tactile resistance is absent, visual feedback cues such as kinetic blooming, progressive stability rings, and synchronized frequency sweeps provide equivalent neurological closure for user intent.',
    tag: 'Interaction Design',
  },
  {
    id: 3,
    category: 'Performance Engineering',
    title: 'Zero-Copy Frame Processing in Client-Side WebGL Pipelines',
    readTime: '5 min read',
    snippet:
      'Direct texture binding through WebGPU and WebAssembly SIMD eliminates CPU roundtrips, allowing high-resolution 60fps hand skeleton extraction even on lower-power mobile devices.',
    tag: 'WebAssembly',
  },
  {
    id: 4,
    category: 'Accessibility',
    title: 'Universal Gestural Ergonomics for Motor Impairment Accessibility',
    readTime: '7 min read',
    snippet:
      'By allowing custom confidence ranges, adaptive joint angle calibration, and multi-mode fallbacks, computer vision interfaces unlock digital access for users with mobility limitations.',
    tag: 'Accessibility',
  },
];

export const ScrollFeedDemo: React.FC<ScrollFeedDemoProps> = ({ lastAction }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lastAction || !scrollContainerRef.current) return;

    if (lastAction.action === 'SCROLL_DOWN' || lastAction.action === 'NEXT') {
      scrollContainerRef.current.scrollBy({ top: 160, behavior: 'smooth' });
    } else if (lastAction.action === 'SCROLL_UP' || lastAction.action === 'PREVIOUS') {
      scrollContainerRef.current.scrollBy({ top: -160, behavior: 'smooth' });
    }
  }, [lastAction]);

  return (
    <div
      id="scroll-feed-demo"
      className="relative overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-900/85 backdrop-blur-xl shadow-2xl p-6 transition-all"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-purple-400" />
          <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
            Scrollable Neural Feed
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            id="scroll-up-btn"
            onClick={() => scrollContainerRef.current?.scrollBy({ top: -140, behavior: 'smooth' })}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Gesture: Point Up or Swipe Up"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            id="scroll-down-btn"
            onClick={() => scrollContainerRef.current?.scrollBy({ top: 140, behavior: 'smooth' })}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Gesture: Point Down or Swipe Down"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Container with Custom Scrollbar */}
      <div
        ref={scrollContainerRef}
        className="my-4 h-64 overflow-y-auto space-y-3.5 pr-2 scroll-smooth focus:outline-none"
        tabIndex={0}
      >
        {ARTICLES.map((art) => (
          <div
            key={art.id}
            className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/80 hover:border-purple-500/40 transition-all hover:bg-slate-950/80"
          >
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span className="font-mono text-purple-400 font-semibold">{art.category}</span>
              <span>{art.readTime}</span>
            </div>
            <h4 className="text-sm font-bold text-slate-100 mb-1">{art.title}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{art.snippet}</p>

            <div className="mt-3 pt-2 border-t border-slate-900 flex items-center justify-between text-[11px] text-slate-500">
              <span className="bg-purple-950/40 text-purple-300 px-2 py-0.5 rounded border border-purple-900/50 font-mono">
                {art.tag}
              </span>
              <div className="flex items-center gap-2">
                <Bookmark className="h-3.5 w-3.5 hover:text-slate-300 cursor-pointer" />
                <Share2 className="h-3.5 w-3.5 hover:text-slate-300 cursor-pointer" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <span>☝️ Point Up to scroll up • 👇 Point Down to scroll down</span>
      </div>
    </div>
  );
};
