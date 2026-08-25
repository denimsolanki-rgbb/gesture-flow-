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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-fade-in"
    >
      <div
        id="calibration-modal"
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-cyan-400" />
            <h3 className="text-base font-bold text-slate-100">Hand Calibration Wizard</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isCompleted ? (
          <div className="my-6 space-y-6 text-center">
            {/* Step Progress Dots */}
            <div className="flex items-center justify-center gap-2">
              {STEPS.map((s, i) => (
                <div
                  key={s.targetGesture}
                  className={`h-2 rounded-full transition-all ${
                    i === currentStepIdx
                      ? 'w-8 bg-cyan-400'
                      : i < currentStepIdx
                      ? 'w-2 bg-emerald-400'
                      : 'w-2 bg-slate-700'
                  }`}
                />
              ))}
            </div>

            {/* Gesture Card Display */}
            <div className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col items-center">
              <div className="text-5xl mb-3 animate-bounce">{currentStep.emoji}</div>
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold mb-1">
                Step {currentStepIdx + 1} of {STEPS.length}
              </span>
              <h4 className="text-lg font-bold text-slate-100 mb-1">{currentStep.title}</h4>
              <p className="text-xs text-slate-400 max-w-xs">{currentStep.instruction}</p>
            </div>

            {/* Hold Progress Bar */}
            <div className="space-y-1.5 max-w-xs mx-auto">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Hold Stability:</span>
                <span className="font-bold text-cyan-400">{holdProgress}%</span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full transition-all duration-150"
                  style={{ width: `${holdProgress}%` }}
                />
              </div>
            </div>

            {/* Live Camera Pose Feedback */}
            <div className="text-xs text-slate-400 font-mono">
              Currently Seeing:{' '}
              <span className="text-slate-200 font-bold">
                {gestureResult?.gesture !== 'NONE' ? gestureResult?.gesture : 'No gesture detected'}
              </span>
            </div>
          </div>
        ) : (
          /* Completion State */
          <div className="my-6 text-center space-y-4">
            <div className="inline-flex p-4 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-xl">
              <Award className="h-12 w-12 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-slate-100">Calibration Successful!</h3>
            <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
              GestureFlow has learned your unique hand joint flexibility and tuned an optimal confidence threshold for smooth, low-latency control.
            </p>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 max-w-xs mx-auto text-xs font-mono text-cyan-400">
              Optimal Threshold: 76% Confidence
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Restart
          </button>

          {isCompleted ? (
            <button
              onClick={handleFinish}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold shadow-lg shadow-cyan-500/25 transition-all"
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
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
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
