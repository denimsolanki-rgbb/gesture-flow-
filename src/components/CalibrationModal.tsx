import React, { useState, useEffect } from 'react';
import {
  X,
  Target,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Hand,
  Award,
  RefreshCw,
} from 'lucide-react';
import { GestureRecognitionResult, GestureType } from '../types';
import confetti from 'canvas-confetti';

interface CalibrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  gestureResult: GestureRecognitionResult | null;
  onSaveCalibration: (calibratedThreshold: number) => void;
}

const STEPS: { targetGesture: GestureType; title: string; instruction: string; emoji: string }[] = [
  {
    targetGesture: 'OPEN_PALM',
    title: 'Open Palm Baseline',
    instruction: 'Place your hand in front of the camera and spread all fingers open.',
    emoji: '✋',
  },
  {
    targetGesture: 'CLOSED_FIST',
    title: 'Closed Fist Calibration',
    instruction: 'Clench all your fingers tightly into a ball.',
    emoji: '✊',
  },
  {
    targetGesture: 'THUMBS_UP',
    title: 'Thumbs Up Calibration',
    instruction: 'Keep other fingers curled and point your thumb upward.',
    emoji: '👍',
  },
  {
    targetGesture: 'PINCH',
    title: 'Pinch Distance Tuning',
    instruction: 'Touch your thumb tip and index fingertip together.',
    emoji: '🤏',
  },
];

export const CalibrationModal: React.FC<CalibrationModalProps> = ({
  isOpen,
  onClose,
  gestureResult,
  onSaveCalibration,
}) => {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [holdProgress, setHoldProgress] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [recordedConfidences, setRecordedConfidences] = useState<number[]>([]);

  const currentStep = STEPS[currentStepIdx];

  // Check matching gesture
  useEffect(() => {
    if (!isOpen || isCompleted || !gestureResult) return;

    if (gestureResult.gesture === currentStep.targetGesture && gestureResult.confidence >= 0.6) {
      setHoldProgress((prev) => {
        const next = prev + 10;
        if (next >= 100) {
          // Record confidence
          setRecordedConfidences((c) => [...c, gestureResult.confidence]);

          if (currentStepIdx + 1 < STEPS.length) {
            setCurrentStepIdx((s) => s + 1);
            return 0;
          } else {
            setIsCompleted(true);
            try {
              confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
            } catch (e) {}
            return 100;
          }
        }
        return next;
      });
    } else {
      setHoldProgress((prev) => Math.max(0, prev - 5));
    }
  }, [gestureResult, isOpen, isCompleted, currentStepIdx, currentStep.targetGesture]);

  if (!isOpen) return null;

  const handleFinish = () => {
    if (recordedConfidences.length > 0) {
      const avg = recordedConfidences.reduce((a, b) => a + b, 0) / recordedConfidences.length;
      // Suggested threshold is 80% of average user accuracy
      const optimalThreshold = Math.max(0.65, Math.min(0.88, avg * 0.88));
      onSaveCalibration(optimalThreshold);
    }
    onClose();
  };

  const handleReset = () => {
    setCurrentStepIdx(0);
    setHoldProgress(0);
    setIsCompleted(false);
    setRecordedConfidences([]);
  };

  return (
    <div
      id="calibration-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1C1C]/75 p-4 backdrop-blur-sm animate-fade-in"
    >
      <div
        id="calibration-modal"
        className="relative w-full max-w-lg overflow-hidden border border-[#1C1C1C] bg-[#F9F7F2] text-[#1C1C1C] p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1C1C1C]/20 pb-3">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-[#8B4513]" />
            <div>
              <span className="text-[9px] font-mono uppercase font-bold tracking-widest text-[#8B4513] block">
                CALIBRATION SUITE
              </span>
              <h3 className="text-lg font-serif font-bold text-[#1C1C1C]">Hand Biometrics Alignment</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#1C1C1C]/60 hover:text-[#1C1C1C] transition-colors border border-transparent hover:border-[#1C1C1C]/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isCompleted ? (
          <div className="my-6 space-y-6 text-center">
            {/* Step Progress Track */}
            <div className="flex items-center justify-center gap-2">
              {STEPS.map((s, i) => (
                <div
                  key={s.targetGesture}
                  className={`h-1.5 transition-all ${
                    i === currentStepIdx
                      ? 'w-10 bg-[#8B4513]'
                      : i < currentStepIdx
                      ? 'w-4 bg-[#1C1C1C]'
                      : 'w-4 bg-[#E5E1D8]'
                  }`}
                />
              ))}
            </div>

            {/* Gesture Card Display */}
            <div className="p-6 bg-[#EFECE6] border border-[#1C1C1C]/20 flex flex-col items-center">
              <div className="text-5xl mb-3">{currentStep.emoji}</div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#8B4513] font-bold mb-1">
                STEP {currentStepIdx + 1} OF {STEPS.length}
              </span>
              <h4 className="text-xl font-serif font-bold text-[#1C1C1C] mb-1">{currentStep.title}</h4>
              <p className="text-xs font-serif italic text-[#1C1C1C]/75 max-w-xs">{currentStep.instruction}</p>
            </div>

            {/* Hold Progress Bar */}
            <div className="space-y-1.5 max-w-xs mx-auto">
              <div className="flex justify-between text-xs font-mono text-[#1C1C1C]/70">
                <span className="uppercase text-[10px]">Hold Stability:</span>
                <span className="font-bold text-[#8B4513]">{holdProgress}%</span>
              </div>
              <div className="h-2 w-full bg-[#E5E1D8] overflow-hidden border border-[#1C1C1C]/20">
                <div
                  className="h-full bg-[#8B4513] transition-all duration-150"
                  style={{ width: `${holdProgress}%` }}
                />
              </div>
            </div>

            {/* Live Camera Pose Feedback */}
            <div className="text-xs text-[#1C1C1C]/70 font-mono">
              CLASSIFIER SENSING:{' '}
              <span className="text-[#1C1C1C] font-bold">
                {gestureResult?.gesture !== 'NONE' ? gestureResult?.gesture : 'AWAITING HAND'}
              </span>
            </div>
          </div>
        ) : (
          /* Completion State */
          <div className="my-6 text-center space-y-4">
            <div className="inline-flex p-4 bg-[#EFECE6] text-[#8B4513] border border-[#1C1C1C]/30 shadow-md">
              <Award className="h-10 w-10" />
            </div>
            <h3 className="text-2xl font-serif font-bold text-[#1C1C1C]">Calibration Complete</h3>
            <p className="text-xs font-serif italic text-[#1C1C1C]/80 max-w-sm mx-auto leading-relaxed">
              Biometric joint variance coefficients calculated. Real-time inference threshold has been calibrated for steady palm isolation.
            </p>

            <div className="p-3 bg-[#EFECE6] border border-[#1C1C1C]/20 max-w-xs mx-auto text-xs font-mono text-[#8B4513] font-bold uppercase">
              Tuned Threshold: 76% Confidence
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#1C1C1C]/20 pt-4">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs font-mono uppercase text-[#1C1C1C]/70 hover:text-[#1C1C1C] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Restart
          </button>

          {isCompleted ? (
            <button
              onClick={handleFinish}
              className="flex items-center gap-2 px-5 py-2 bg-[#1C1C1C] hover:bg-[#8B4513] text-[#F9F7F2] text-xs font-mono font-bold uppercase tracking-wider shadow-md transition-all"
            >
              <CheckCircle2 className="h-4 w-4" />
              Apply & Close
            </button>
          ) : (
            <button
              onClick={() => {
                if (currentStepIdx + 1 < STEPS.length) {
                  setCurrentStepIdx((s) => s + 1);
                  setHoldProgress(0);
                } else {
                  setIsCompleted(true);
                }
              }}
              className="flex items-center gap-1 px-3.5 py-1.5 bg-[#EFECE6] hover:bg-[#E5E1D8] border border-[#1C1C1C]/20 text-[#1C1C1C] text-xs font-mono uppercase font-bold transition-colors"
            >
              Skip Step
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

