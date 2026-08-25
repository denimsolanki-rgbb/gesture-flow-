import {
  AppSettings,
  DetectedHand,
  GestureMappingConfig,
  GestureRecognitionResult,
  GestureType,
  ActionType,
  ControlMode,
  Landmark,
} from '../types';
import {
  analyzeHand,
  classifyStaticHandGesture,
  MotionTracker,
  TwoHandTracker,
} from './gestureClassifier';

export class GestureEngine {
  private motionTracker = new MotionTracker();
  private twoHandTracker = new TwoHandTracker();

  private lastDispatchedAction: ActionType = 'NONE';
  private lastActionTime = 0;
  private currentStableGesture: GestureType = 'NONE';
  private gestureStartTime = 0;
  private consecutiveCount = 0;

  // Virtual cursor smoothed coordinates
  private smoothedCursor = { x: 0.5, y: 0.5 };

  public processFrame(
    hands: DetectedHand[],
    settings: AppSettings,
    mappings: GestureMappingConfig,
    activeMode: ControlMode,
    timestamp: number
  ): {
    result: GestureRecognitionResult;
    actionToDispatch: ActionType | null;
    stabilityProgress: number;
  } {
    if (!hands || hands.length === 0) {
      this.currentStableGesture = 'NONE';
      this.consecutiveCount = 0;
      this.twoHandTracker.reset();

      return {
        result: {
          gesture: 'NONE',
          confidence: 0,
          rawConfidence: 0,
          stability: 0,
          isConfident: false,
        },
        actionToDispatch: null,
        stabilityProgress: 0,
      };
    }

    let detectedGesture: GestureType = 'NONE';
    let confidence = 0;
    let pinchDist = undefined;
    let handAnalysis = null;
    let handedness: 'Left' | 'Right' | 'Both' = hands[0].handedness;

    // Track motion for swipes
    hands.forEach((hand) => {
      const side = hand.handedness === 'Left' ? 'left' : 'right';
      const wrist = hand.landmarks[0];
      this.motionTracker.addSample(side, wrist, timestamp);
    });

    // 1. Two Hand Gesture Detection if 2 hands present and enabled
    if (hands.length >= 2 && settings.enableTwoHand) {
      handedness = 'Both';
      const h1 = hands[0];
      const h2 = hands[1];
      const a1 = analyzeHand(h1.landmarks);
      const a2 = analyzeHand(h2.landmarks);
      const g1 = classifyStaticHandGesture(a1, h1.landmarks).gesture;
      const g2 = classifyStaticHandGesture(a2, h2.landmarks).gesture;

      const twoHandResult = this.twoHandTracker.detectTwoHandGesture(h1, h2, g1, g2, timestamp);
      if (twoHandResult) {
        detectedGesture = twoHandResult.gesture;
        confidence = twoHandResult.confidence;
      }
    }

    // 2. Dynamic swipe check on dominant hand if no two-hand gesture detected
    if (detectedGesture === 'NONE') {
      const dominantSide = hands[0].handedness === 'Left' ? 'left' : 'right';
      const swipe = this.motionTracker.detectSwipe(dominantSide);
      if (swipe) {
        detectedGesture = swipe.gesture;
        confidence = swipe.confidence;
      }
    }

    // 3. Static single hand classification on primary hand
    if (detectedGesture === 'NONE' && hands.length > 0) {
      const primaryHand = hands[0];
      handAnalysis = analyzeHand(primaryHand.landmarks);
      const staticResult = classifyStaticHandGesture(handAnalysis, primaryHand.landmarks);

      detectedGesture = staticResult.gesture;
      confidence = staticResult.confidence;
      pinchDist = handAnalysis.pinchDistanceRatio;
    }

    // Virtual cursor computation from primary index finger
    let cursorPos = undefined;
    if (hands.length > 0) {
      const indexTip = hands[0].landmarks[8];
      const smoothing = Math.max(0.05, Math.min(0.95, settings.virtualMouseSmoothing));
      // Invert X if mirrored preview is active, or use raw
      const rawX = settings.mirrorCamera ? 1 - indexTip.x : indexTip.x;
      const rawY = indexTip.y;

      // Exponential moving average
      this.smoothedCursor.x = this.smoothedCursor.x * smoothing + rawX * (1 - smoothing);
      this.smoothedCursor.y = this.smoothedCursor.y * smoothing + rawY * (1 - smoothing);

      cursorPos = {
        x: this.smoothedCursor.x,
        y: this.smoothedCursor.y,
      };
    }

    // Sensitivity multipliers
    const sensitivityThreshold =
      settings.sensitivity === 'HIGH'
        ? settings.confidenceThreshold * 0.88
        : settings.sensitivity === 'LOW'
        ? settings.confidenceThreshold * 1.1
        : settings.confidenceThreshold;

    const isConfident = confidence >= sensitivityThreshold && detectedGesture !== 'NONE';

    // Gesture Stability & Cooldown check
    let stabilityProgress = 0;
    let actionToDispatch: ActionType | null = null;

    if (isConfident) {
      if (this.currentStableGesture === detectedGesture) {
        this.consecutiveCount++;
        const elapsed = timestamp - this.gestureStartTime;
        stabilityProgress = Math.min(1, elapsed / settings.stabilityThresholdMs);

        // Check if stability threshold met and cooldown period has elapsed
        const isSwiping =
          detectedGesture === 'SWIPE_LEFT' ||
          detectedGesture === 'SWIPE_RIGHT' ||
          detectedGesture === 'SWIPE_UP' ||
          detectedGesture === 'SWIPE_DOWN';

        const isBimanualZoom =
          detectedGesture === 'HANDS_ZOOM_IN' || detectedGesture === 'HANDS_ZOOM_OUT';

        // Swipes and Zoom can trigger faster with lower stability requirement
        const requiredStabilityTime = isSwiping ? 60 : isBimanualZoom ? 100 : settings.stabilityThresholdMs;

        if (elapsed >= requiredStabilityTime && timestamp - this.lastActionTime >= settings.cooldownMs) {
          const modeMappings = mappings[activeMode] || mappings.NAVIGATION;
          const mappedAction = modeMappings[detectedGesture] || 'NONE';

          if (mappedAction !== 'NONE') {
            actionToDispatch = mappedAction;
            this.lastActionTime = timestamp;
            this.lastDispatchedAction = mappedAction;
            if (isSwiping) {
              this.motionTracker.clear();
            }
          }
        }
      } else {
        // Reset stability timer for new gesture
        this.currentStableGesture = detectedGesture;
        this.gestureStartTime = timestamp;
        this.consecutiveCount = 1;
        stabilityProgress = 0.1;
      }
    } else {
      this.currentStableGesture = 'NONE';
      this.consecutiveCount = 0;
      stabilityProgress = 0;
    }

    return {
      result: {
        gesture: detectedGesture,
        confidence,
        rawConfidence: confidence,
        handedness,
        stability: stabilityProgress,
        isConfident,
        pinchDistance: pinchDist,
        cursorPos,
      },
      actionToDispatch,
      stabilityProgress,
    };
  }

  public reset() {
    this.currentStableGesture = 'NONE';
    this.gestureStartTime = 0;
    this.consecutiveCount = 0;
    this.motionTracker.clear();
    this.twoHandTracker.reset();
  }
}
