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
        message: responseTime < 800 ? '⚡ Rapid Reflex Execution' : '✨ High Precision Match',
        sub: `Accuracy: ${accuracy}% • Latency: ${responseTime}ms • Stability: Optimal`,
        speedMs: responseTime,
        accuracy,
      });

      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#8B4513', '#1C1C1C', '#E5E1D8', '#C49A45'],
        });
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1C1C]/75 p-4 backdrop-blur-sm animate-fade-in"
    >
      <div
        id="training-modal"
        className="relative w-full max-w-lg overflow-hidden border border-[#1C1C1C] bg-[#F9F7F2] text-[#1C1C1C] p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1C1C1C]/20 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#EFECE6] border border-[#1C1C1C]/20 text-[#8B4513]">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-mono uppercase font-bold tracking-widest text-[#8B4513] block">
                TRAINING LABORATORY
              </span>
              <h3 className="text-lg font-serif font-bold text-[#1C1C1C]">Spatial Gesture Practice</h3>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-[#8B4513] bg-[#EFECE6] border border-[#1C1C1C]/20 px-2 py-0.5">
              <Flame className="h-3.5 w-3.5" />
              <span>STREAK: {streak}</span>
            </div>

            <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-[#1C1C1C] bg-[#EFECE6] border border-[#1C1C1C]/20 px-2 py-0.5">
              <Trophy className="h-3.5 w-3.5 text-[#8B4513]" />
              <span>PTS: {score}</span>
            </div>

            <button onClick={onClose} className="p-1 text-[#1C1C1C]/60 hover:text-[#1C1C1C]">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Prompt Card */}
        <div className="my-6 text-center space-y-4">
          <div className="p-6 bg-[#EFECE6] border border-[#1C1C1C]/20 flex flex-col items-center">
            <span className="text-[9px] font-mono uppercase tracking-widest text-[#8B4513] font-bold mb-2">
              EXERCISE DRILL
            </span>
            <div className="text-6xl mb-2">{meta?.emoji}</div>
            <h4 className="text-2xl font-serif font-bold text-[#1C1C1C] mb-1">
              Perform: {meta?.label}
            </h4>
            <p className="text-xs font-serif italic text-[#1C1C1C]/75 max-w-xs">{meta?.description}</p>
          </div>

          {/* Feedback Splash */}
          {feedback ? (
            <div className="p-3.5 bg-[#E5E1D8] border border-[#8B4513] text-[#1C1C1C] animate-scale-up">
              <div className="text-sm font-serif font-bold text-[#8B4513]">{feedback.message}</div>
              <div className="text-[11px] font-mono mt-0.5 text-[#1C1C1C]/80">{feedback.sub}</div>
            </div>
          ) : (
            <div className="text-xs font-mono text-[#1C1C1C]/70 flex items-center justify-center gap-2">
              <Timer className="h-4 w-4 text-[#8B4513] animate-spin" />
              <span>
                DETECTING:{' '}
                <strong className="text-[#1C1C1C] font-bold">
                  {gestureResult?.gesture !== 'NONE' ? gestureResult?.gesture : 'Searching...'}
                </strong>
                {gestureResult?.confidence ? ` (${Math.round(gestureResult.confidence * 100)}%)` : ''}
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#1C1C1C]/20 pt-4">
          <button
            onClick={() => {
              setScore(0);
              setStreak(0);
              setCompletedCount(0);
              nextRound();
            }}
            className="flex items-center gap-1 text-xs font-mono uppercase text-[#1C1C1C]/60 hover:text-[#8B4513] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Score
          </button>

          <button
            onClick={nextRound}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#1C1C1C] hover:bg-[#8B4513] text-[#F9F7F2] text-xs font-mono font-bold uppercase tracking-wider transition-colors"
          >
            Skip Pose
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

