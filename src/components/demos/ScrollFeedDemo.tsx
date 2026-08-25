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
    title: 'Transforming Optical Sensors into Touchless Spatial Interfaces',
    readTime: '4 min read',
    snippet:
      'Recent breakthroughs in browser WebAssembly compilation and lightweight coordinate estimation permit sub-millisecond pipeline latency on everyday webcams without dedicated hardware.',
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
    tag: 'Ergonomics',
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
      className="relative overflow-hidden border border-[#1C1C1C] bg-[#EFECE6] shadow-sm p-6 transition-all"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1C1C1C]/15">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#8B4513]" />
          <span className="text-[10px] font-mono font-bold text-[#8B4513] uppercase tracking-widest">
            FIG. 06 — EDITORIAL DISPATCHES
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            id="scroll-up-btn"
            onClick={() => scrollContainerRef.current?.scrollBy({ top: -140, behavior: 'smooth' })}
            className="p-1.5 bg-[#F9F7F2] border border-[#1C1C1C]/20 hover:bg-[#1C1C1C] hover:text-[#F9F7F2] text-[#1C1C1C] transition-colors"
            title="Gesture: Point Up or Swipe Up"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            id="scroll-down-btn"
            onClick={() => scrollContainerRef.current?.scrollBy({ top: 140, behavior: 'smooth' })}
            className="p-1.5 bg-[#F9F7F2] border border-[#1C1C1C]/20 hover:bg-[#1C1C1C] hover:text-[#F9F7F2] text-[#1C1C1C] transition-colors"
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
            className="p-4 bg-[#F9F7F2] border border-[#1C1C1C]/20 hover:border-[#1C1C1C]/60 transition-all"
          >
            <div className="flex items-center justify-between text-[10px] text-[#1C1C1C]/60 mb-1.5 font-mono uppercase">
              <span className="text-[#8B4513] font-bold">{art.category}</span>
              <span>{art.readTime}</span>
            </div>
            <h4 className="text-base font-serif font-bold italic text-[#1C1C1C] mb-1 leading-snug">{art.title}</h4>
            <p className="text-xs text-[#1C1C1C]/70 leading-relaxed font-sans">{art.snippet}</p>

            <div className="mt-3 pt-2 border-t border-[#1C1C1C]/10 flex items-center justify-between text-[11px] text-[#1C1C1C]/60">
              <span className="bg-[#EFECE6] text-[#1C1C1C] px-2 py-0.5 border border-[#1C1C1C]/20 font-mono text-[10px] uppercase">
                {art.tag}
              </span>
              <div className="flex items-center gap-2">
                <Bookmark className="h-3.5 w-3.5 text-[#1C1C1C]/60 hover:text-[#1C1C1C] cursor-pointer" />
                <Share2 className="h-3.5 w-3.5 text-[#1C1C1C]/60 hover:text-[#1C1C1C] cursor-pointer" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-[#1C1C1C]/15 flex items-center justify-between text-xs text-[#1C1C1C]/70 font-sans">
        <span className="text-[11px]">☝️ Point Up to scroll up • 👇 Point Down to scroll down</span>
      </div>
    </div>
  );
};

