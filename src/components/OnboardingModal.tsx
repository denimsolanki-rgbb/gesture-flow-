import React, { useState } from 'react';
import {
  Sparkles,
  Camera,
  Layers,
  CheckCircle2,
  ArrowRight,
  Hand,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
  onStartCamera: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onComplete,
  onStartCamera,
}) => {
  const [step, setStep] = useState(1);

  if (!isOpen) return null;

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      onStartCamera();
      onComplete();
    }
  };

  return (
    <div
      id="onboarding-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1C1C]/80 p-4 backdrop-blur-sm animate-fade-in"
    >
      <div
        id="onboarding-modal"
        className="relative w-full max-w-lg overflow-hidden border border-[#1C1C1C] bg-[#F9F7F2] text-[#1C1C1C] p-6 md:p-8 shadow-2xl"
      >
        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-6 border-b border-[#1C1C1C]/15 pb-3">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-1.5 transition-all ${
                  s === step ? 'w-10 bg-[#8B4513]' : s < step ? 'w-4 bg-[#1C1C1C]' : 'w-4 bg-[#E5E1D8]'
                }`}
              />
            ))}
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#8B4513] font-bold">
            PROLOGUE — {step} OF 4
          </span>
        </div>

        {/* Step 1: Welcome */}
        {step === 1 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#EFECE6] border border-[#1C1C1C]/30 text-[#8B4513]">
              <Sparkles className="h-7 w-7" />
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#8B4513] block">
              SPATIAL INTERFACE SUITE
            </span>
            <h2 className="text-2xl font-serif font-bold text-[#1C1C1C]">The Air-Touch Paradigm</h2>
            <p className="text-sm font-serif italic text-[#1C1C1C]/75 leading-relaxed max-w-sm mx-auto">
              Control media, presentation decks, curated image galleries, and mouse pointers with real-time optical hand telemetry.
            </p>
          </div>
        )}

        {/* Step 2: Camera & Privacy */}
        {step === 2 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#EFECE6] border border-[#1C1C1C]/30 text-[#8B4513]">
              <Camera className="h-7 w-7" />
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#8B4513] block">
              PRIVACY ASSURANCE
            </span>
            <h2 className="text-2xl font-serif font-bold text-[#1C1C1C]">Local WebAssembly Inference</h2>
            <p className="text-sm font-serif italic text-[#1C1C1C]/75 leading-relaxed max-w-sm mx-auto">
              Computer vision hand landmarking runs 100% locally in your browser. Video feeds never touch external servers or storage networks.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EFECE6] border border-[#1C1C1C]/20 text-[11px] text-[#1C1C1C] font-mono">
              <ShieldCheck className="h-3.5 w-3.5 text-[#8B4513]" />
              <span>Camera frames remain isolated on this device</span>
            </div>
          </div>
        )}

        {/* Step 3: Core Gestures */}
        {step === 3 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#EFECE6] border border-[#1C1C1C]/30 text-[#8B4513]">
              <Hand className="h-7 w-7" />
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#8B4513] block">
              TAXONOMY
            </span>
            <h2 className="text-2xl font-serif font-bold text-[#1C1C1C]">Primary Gestures</h2>
            <div className="grid grid-cols-2 gap-2.5 text-left max-w-sm mx-auto pt-2">
              <div className="p-2.5 bg-[#EFECE6] border border-[#1C1C1C]/20 flex items-center gap-2">
                <span className="text-2xl">✋</span>
                <div>
                  <span className="text-xs font-serif font-bold text-[#1C1C1C] block">Open Palm</span>
                  <span className="text-[10px] font-mono text-[#1C1C1C]/60">PLAY / PAUSE</span>
                </div>
              </div>

              <div className="p-2.5 bg-[#EFECE6] border border-[#1C1C1C]/20 flex items-center gap-2">
                <span className="text-2xl">👉</span>
                <div>
                  <span className="text-xs font-serif font-bold text-[#1C1C1C] block">Point Vector</span>
                  <span className="text-[10px] font-mono text-[#1C1C1C]/60">NEXT / PREV</span>
                </div>
              </div>

              <div className="p-2.5 bg-[#EFECE6] border border-[#1C1C1C]/20 flex items-center gap-2">
                <span className="text-2xl">🤏</span>
                <div>
                  <span className="text-xs font-serif font-bold text-[#1C1C1C] block">Pinch</span>
                  <span className="text-[10px] font-mono text-[#1C1C1C]/60">SELECT & CLICK</span>
                </div>
              </div>

              <div className="p-2.5 bg-[#EFECE6] border border-[#1C1C1C]/20 flex items-center gap-2">
                <span className="text-2xl">✊</span>
                <div>
                  <span className="text-xs font-serif font-bold text-[#1C1C1C] block">Closed Fist</span>
                  <span className="text-[10px] font-mono text-[#1C1C1C]/60">HOLD / STOP</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Ready to Start */}
        {step === 4 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#EFECE6] border border-[#1C1C1C]/30 text-[#8B4513]">
              <Zap className="h-7 w-7" />
            </div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#8B4513] block">
              INITIATION
            </span>
            <h2 className="text-2xl font-serif font-bold text-[#1C1C1C]">Commence Session</h2>
            <p className="text-sm font-serif italic text-[#1C1C1C]/75 leading-relaxed max-w-sm mx-auto">
              Grant optical sensor permissions to initialize real-time continuous gesture tracking.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-[#1C1C1C]/15 pt-4">
          <button
            onClick={() => {
              onStartCamera();
              onComplete();
            }}
            className="text-xs font-mono uppercase text-[#1C1C1C]/60 hover:text-[#1C1C1C] transition-colors"
          >
            Skip Intro
          </button>

          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-2 bg-[#1C1C1C] hover:bg-[#8B4513] text-[#F9F7F2] text-xs font-mono uppercase font-bold tracking-wider shadow-md active:scale-95 transition-all"
          >
            <span>{step === 4 ? 'Enable Camera' : 'Next Step'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

