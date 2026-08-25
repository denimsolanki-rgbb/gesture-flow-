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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-lg animate-fade-in"
    >
      <div
        id="onboarding-modal"
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900/95 p-6 md:p-8 shadow-2xl backdrop-blur-2xl"
      >
        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all ${
                  s === step ? 'w-8 bg-cyan-400' : s < step ? 'w-2 bg-emerald-400' : 'w-2 bg-slate-700'
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-mono text-slate-400">Step {step} of 4</span>
        </div>

        {/* Step 1: Welcome */}
        {step === 1 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-xl shadow-cyan-500/25">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-black text-slate-100">Welcome to GestureFlow</h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm mx-auto">
              Control media, presentation slides, image galleries, and computer interfaces in real-time with optical hand tracking.
            </p>
          </div>
        )}

        {/* Step 2: Camera & Privacy */}
        {step === 2 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-600 shadow-xl shadow-emerald-500/25">
              <Camera className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-black text-slate-100">Zero-Cloud Local Privacy</h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm mx-auto">
              Computer vision hand landmarking runs 100% locally in your browser with WebAssembly. No video frames or images are ever transmitted to any server.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Camera frames never leave this device</span>
            </div>
          </div>
        )}

        {/* Step 3: Core Gestures */}
        {step === 3 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-purple-500 to-indigo-600 shadow-xl shadow-purple-500/25">
              <Hand className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-black text-slate-100">Learn Key Gestures</h2>
            <div className="grid grid-cols-2 gap-2.5 text-left max-w-sm mx-auto pt-2">
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-2">
                <span className="text-xl">✋</span>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Open Palm</span>
                  <span className="text-[10px] text-slate-400">Play / Pause</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-2">
                <span className="text-xl">👉</span>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Point / Swipe</span>
                  <span className="text-[10px] text-slate-400">Next / Prev</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-2">
                <span className="text-xl">🤏</span>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Pinch</span>
                  <span className="text-[10px] text-slate-400">Select & Click</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-2">
                <span className="text-xl">✊</span>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Closed Fist</span>
                  <span className="text-[10px] text-slate-400">Stop / Lock</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Ready to Start */}
        {step === 4 && (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-tr from-cyan-400 to-emerald-500 shadow-xl shadow-cyan-500/25">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl font-black text-slate-100">You're All Set!</h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm mx-auto">
              Click below to grant camera access and activate real-time spatial hand gesture recognition.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-800/80 pt-4">
          <button
            onClick={() => {
              onStartCamera();
              onComplete();
            }}
            className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
          >
            Skip Tutorial
          </button>

          <button
            onClick={handleNext}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs font-bold shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
          >
            <span>{step === 4 ? 'Enable Camera & Start' : 'Continue'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
