import React, { useState, useEffect } from 'react';
import {
  X,
  GraduationCap,
  Sparkles,
  Trophy,
  Flame,
  CheckCircle,
  Timer,
  Zap,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { GestureRecognitionResult, GestureType } from '../types';
import { GESTURE_METAS } from '../utils/constants';
import confetti from 'canvas-confetti';

interface TrainingModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  gestureResult: GestureRecognitionResult | null;
}

const PRACTICE_POOL: GestureType[] = [
  'OPEN_PALM',
  'CLOSED_FIST',
  'THUMBS_UP',
  'THUMBS_DOWN',
  'POINTING_UP',
  'POINTING_DOWN',
  'POINTING_RIGHT',
  'POINTING_LEFT',
  'PEACE_SIGN',
  'PINCH',
];

export const TrainingModeModal: React.FC<TrainingModeModalProps> = ({
  isOpen,
  onClose,
  gestureResult,
}) => {
  const [targetGesture, setTargetGesture] = useState<GestureType>('OPEN_PALM');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [roundStartTime, setRoundStartTime] = useState(Date.now());
  const [feedback, setFeedback] = useState<{ message: string; sub: string; speedMs: number; accuracy: number } | null>(null);
  const [completedCount, setCompletedCount] = useState(0);

  const meta = GESTURE_METAS.find((g) => g.type === targetGesture);

  const nextRound = () => {
    const remaining = PRACTICE_POOL.filter((g) => g !== targetGesture);
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    setTargetGesture(pick);
    setRoundStartTime(Date.now());
    setFeedback(null);
  };

  // Evaluate gesture matches
  useEffect(() => {
    if (!isOpen || !gestureResult || feedback) return;

    if (gestureResult.gesture === targetGesture && gestureResult.confidence >= 0.72) {
      const responseTime = Date.now() - roundStartTime;
      const accuracy = Math.round(gestureResult.confidence * 100);

      setScore((s) => s + Math.max(50, 200 - Math.floor(responseTime / 20)));
      setStreak((st) => st + 1);
      setCompletedCount((c) => c + 1);

      setFeedback({
        message: responseTime < 800 ? '⚡ Lightning Reflexes!' : '✨ Excellent Recognition!',
        sub: `Accuracy: ${accuracy}% • Speed: ${responseTime}ms • Stability: Optimal`,
        speedMs: responseTime,
        accuracy,
      });

      try {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      } catch (e) {}

      // Advance after delay
      setTimeout(() => {
        nextRound();
      }, 1600);
    }
  }, [gestureResult, targetGesture, isOpen, feedback, roundStartTime]);

  if (!isOpen) return null;

  return (
    <div
      id="training-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-fade-in"
    >
      <div
        id="training-modal"
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900/95 p-6 shadow-2xl backdrop-blur-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-amber-400" />
            <h3 className="text-base font-bold text-slate-100">Gesture Training Dojo</h3>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xs font-mono text-amber-400 bg-amber-950/50 border border-amber-800 px-2 py-0.5 rounded-lg">
              <Flame className="h-3.5 w-3.5" />
              <span>Streak: {streak}</span>
            </div>

            <div className="flex items-center gap-1 text-xs font-mono text-cyan-400 bg-cyan-950/50 border border-cyan-800 px-2 py-0.5 rounded-lg">
              <Trophy className="h-3.5 w-3.5" />
              <span>Score: {score}</span>
            </div>

            <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Prompt Card */}
        <div className="my-6 text-center space-y-4">
          <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col items-center">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold mb-2">
              Action Challenge:
            </span>
            <div className="text-6xl mb-2">{meta?.emoji}</div>
            <h4 className="text-2xl font-black text-slate-100 mb-1">
              Perform: {meta?.label}
            </h4>
            <p className="text-xs text-slate-400 max-w-xs">{meta?.description}</p>
          </div>

          {/* Feedback Splash */}
          {feedback ? (
            <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 animate-scale-up">
              <div className="text-sm font-bold">{feedback.message}</div>
              <div className="text-xs text-emerald-400 font-mono mt-0.5">{feedback.sub}</div>
            </div>
          ) : (
            <div className="text-xs font-mono text-slate-400 flex items-center justify-center gap-2">
              <Timer className="h-4 w-4 text-cyan-400 animate-spin" />
              <span>
                Seeing:{' '}
                <strong className="text-slate-200">
                  {gestureResult?.gesture !== 'NONE' ? gestureResult?.gesture : 'Searching...'}
                </strong>
                {gestureResult?.confidence ? ` (${Math.round(gestureResult.confidence * 100)}%)` : ''}
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <button
            onClick={() => {
              setScore(0);
              setStreak(0);
              setCompletedCount(0);
              nextRound();
            }}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Score
          </button>

          <button
            onClick={nextRound}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors"
          >
            Skip Gesture
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
