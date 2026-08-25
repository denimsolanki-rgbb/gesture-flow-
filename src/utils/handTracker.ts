import { FilesetResolver, HandLandmarker, HandLandmarkerResult } from '@mediapipe/tasks-vision';
import { DetectedHand, Landmark } from '../types';

let handLandmarkerInstance: HandLandmarker | null = null;
let isInitializing = false;
let initPromise: Promise<HandLandmarker | null> | null = null;

export async function initHandLandmarker(): Promise<HandLandmarker | null> {
  if (handLandmarkerInstance) return handLandmarkerInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      isInitializing = true;
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );

      handLandmarkerInstance = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });

      isInitializing = false;
      return handLandmarkerInstance;
    } catch (err) {
      console.warn('Failed to initialize MediaPipe with GPU delegate, attempting CPU fallback...', err);
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
        );
        handLandmarkerInstance = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.4,
          minHandPresenceConfidence: 0.4,
          minTrackingConfidence: 0.4,
        });
        isInitializing = false;
        return handLandmarkerInstance;
      } catch (fallbackErr) {
        console.error('HandLandmarker initialization failed on CPU as well:', fallbackErr);
        isInitializing = false;
        return null;
      }
    }
  })();

  return initPromise;
}

// Dynamic Temporal Smoothing Algorithm for Hand Landmarks (1-Euro Adaptive Filter)
// Eliminates high-frequency micro-jitter at low speeds while maintaining instant zero-lag response during rapid gestures.

class OneEuroFilter1D {
  private minCutoff: number; // Minimum cutoff frequency in Hz (stabilization at rest)
  private beta: number;      // Velocity adaptation coefficient (speed scaling)
  private dCutoff: number;   // Cutoff frequency for derivative filter in Hz
  private xPrev: number | null = null;
  private dxPrev = 0;
  private tPrev: number | null = null;

  constructor(minCutoff = 1.1, beta = 0.008, dCutoff = 15.0) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
  }

  public setParams(minCutoff: number, beta: number) {
    this.minCutoff = minCutoff;
    this.beta = beta;
  }

  public filter(value: number, timestampMs: number): number {
    if (this.tPrev === null || this.xPrev === null) {
      this.xPrev = value;
      this.dxPrev = 0;
      this.tPrev = timestampMs;
      return value;
    }

    // Protect against non-monotonic or stalled timestamps
    const dt = Math.max(0.001, Math.min(0.1, (timestampMs - this.tPrev) / 1000));
    this.tPrev = timestampMs;

    // 1. Velocity computation with low-pass derivative filter
    const dx = (value - this.xPrev) / dt;
    const alphaD = this.computeAlpha(this.dCutoff, dt);
    const dxHat = alphaD * dx + (1 - alphaD) * this.dxPrev;
    this.dxPrev = dxHat;

    // 2. Dynamic cutoff frequency based on velocity magnitude
    const cutoff = this.minCutoff + this.beta * Math.abs(dxHat);
    const alpha = this.computeAlpha(cutoff, dt);

    // 3. Filtered state output
    const xHat = alpha * value + (1 - alpha) * this.xPrev;
    this.xPrev = xHat;

    return xHat;
  }

  public reset() {
    this.xPrev = null;
    this.dxPrev = 0;
    this.tPrev = null;
  }

  private computeAlpha(cutoff: number, dt: number): number {
    const tau = 1.0 / (2 * Math.PI * cutoff);
    return 1.0 / (1.0 + tau / dt);
  }
}

class OneEuroFilter3D {
  private filterX: OneEuroFilter1D;
  private filterY: OneEuroFilter1D;
  private filterZ: OneEuroFilter1D;
  private lastLandmark: Landmark | null = null;

  constructor(minCutoff = 1.1, beta = 0.008, dCutoff = 15.0) {
    this.filterX = new OneEuroFilter1D(minCutoff, beta, dCutoff);
    this.filterY = new OneEuroFilter1D(minCutoff, beta, dCutoff);
    this.filterZ = new OneEuroFilter1D(minCutoff, beta, dCutoff);
  }

  public setParams(minCutoff: number, beta: number) {
    this.filterX.setParams(minCutoff, beta);
    this.filterY.setParams(minCutoff, beta);
    this.filterZ.setParams(minCutoff, beta);
  }

  public filter(landmark: Landmark, timestampMs: number): Landmark {
    // Sudden teleport jump detection (e.g., sudden hand switch or occluded recovery)
    if (this.lastLandmark) {
      const distSq =
        (landmark.x - this.lastLandmark.x) ** 2 +
        (landmark.y - this.lastLandmark.y) ** 2 +
        (landmark.z - this.lastLandmark.z) ** 2;
      if (distSq > 0.25) {
        this.reset();
      }
    }

    const x = this.filterX.filter(landmark.x, timestampMs);
    const y = this.filterY.filter(landmark.y, timestampMs);
    const z = this.filterZ.filter(landmark.z, timestampMs);

    const smoothed: Landmark = { x, y, z };
    this.lastLandmark = smoothed;
    return smoothed;
  }

  public reset() {
    this.filterX.reset();
    this.filterY.reset();
    this.filterZ.reset();
    this.lastLandmark = null;
  }
}

export class HandLandmarkSmoother {
  private handFilters: Map<string, { filters: OneEuroFilter3D[]; lastSeen: number }> = new Map();
  private timeoutMs = 320;

  constructor() {
    this.initHandState('Left');
    this.initHandState('Right');
  }

  private initHandState(handedness: string) {
    const filters: OneEuroFilter3D[] = [];
    for (let i = 0; i < 21; i++) {
      const isFingertip = i === 4 || i === 8 || i === 12 || i === 16 || i === 20;
      const isPalmBase = i === 0 || i === 1 || i === 5 || i === 9 || i === 13 || i === 17;

      // Fingertips: higher speed coefficient for responsive pointing and pinching
      // Palm base: lower minCutoff for rock-solid stationary anchor
      const minCutoff = isPalmBase ? 0.9 : isFingertip ? 1.3 : 1.1;
      const beta = isFingertip ? 0.012 : 0.007;

      filters.push(new OneEuroFilter3D(minCutoff, beta, 15.0));
    }
    this.handFilters.set(handedness, { filters, lastSeen: 0 });
  }

  public setResponsiveness(responsiveness: number) {
    const clamped = Math.max(0.1, Math.min(1.0, responsiveness));
    this.handFilters.forEach((handState) => {
      handState.filters.forEach((f, idx) => {
        const isFingertip = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20;
        const isPalmBase = idx === 0 || idx === 1 || idx === 5 || idx === 9 || idx === 13 || idx === 17;
        const minCutoff = (isPalmBase ? 0.8 : isFingertip ? 1.3 : 1.0) * (0.5 + clamped * 0.7);
        const beta = (isFingertip ? 0.012 : 0.007) * (0.4 + clamped * 1.2);
        f.setParams(minCutoff, beta);
      });
    });
  }

  public smoothHands(
    hands: DetectedHand[],
    timestampMs: number,
    options?: { enabled?: boolean; responsiveness?: number }
  ): DetectedHand[] {
    if (!hands || hands.length === 0) {
      // Check timeouts and decay filter states
      this.handFilters.forEach((handState) => {
        if (timestampMs - handState.lastSeen > this.timeoutMs) {
          handState.filters.forEach((f) => f.reset());
        }
      });
      return [];
    }

    if (options?.enabled === false) {
      return hands;
    }

    if (options?.responsiveness !== undefined) {
      this.setResponsiveness(options.responsiveness);
    }

    return hands.map((hand, handIndex) => {
      const key = hand.handedness || (handIndex === 0 ? 'Right' : 'Left');
      let handState = this.handFilters.get(key);
      if (!handState) {
        this.initHandState(key);
        handState = this.handFilters.get(key)!;
      }

      // Reset filter if hand was absent for longer than timeout
      if (timestampMs - handState.lastSeen > this.timeoutMs) {
        handState.filters.forEach((f) => f.reset());
      }
      handState.lastSeen = timestampMs;

      const smoothedLandmarks: Landmark[] = hand.landmarks.map((lm, lmIdx) => {
        if (lmIdx < handState!.filters.length) {
          return handState!.filters[lmIdx].filter(lm, timestampMs);
        }
        return lm;
      });

      return {
        ...hand,
        landmarks: smoothedLandmarks,
      };
    });
  }

  public reset() {
    this.handFilters.forEach((state) => {
      state.filters.forEach((f) => f.reset());
      state.lastSeen = 0;
    });
  }
}

export const globalLandmarkSmoother = new HandLandmarkSmoother();

export function detectHandsFromVideo(
  landmarker: HandLandmarker,
  videoElement: HTMLVideoElement,
  timestampMs: number,
  smoothingOptions?: { enabled?: boolean; responsiveness?: number }
): DetectedHand[] {
  if (!videoElement || videoElement.readyState < 2) return [];

  try {
    const results: HandLandmarkerResult = landmarker.detectForVideo(videoElement, timestampMs);
    const rawHands: DetectedHand[] = [];

    if (results.landmarks && results.landmarks.length > 0) {
      for (let i = 0; i < results.landmarks.length; i++) {
        const rawLandmarks = results.landmarks[i];
        const handednessCategory = results.handednesses?.[i]?.[0];
        const handedness = (handednessCategory?.categoryName as 'Left' | 'Right') || (i === 0 ? 'Right' : 'Left');
        const score = handednessCategory?.score ?? 0.9;

        const landmarks: Landmark[] = rawLandmarks.map((lm) => ({
          x: lm.x,
          y: lm.y,
          z: lm.z ?? 0,
        }));

        rawHands.push({
          landmarks,
          handedness,
          score,
        });
      }
    }

    // Apply Dynamic Temporal Smoothing (adaptive 1-Euro algorithm)
    const smoothedHands = globalLandmarkSmoother.smoothHands(rawHands, timestampMs, smoothingOptions);
    return smoothedHands;
  } catch (e) {
    console.debug('Hand tracking detect frame error:', e);
    return [];
  }
}

// MediaPipe Hand Connection lines (pairs of landmark indices)
export const HAND_CONNECTIONS = [
  // Thumb
  [0, 1], [1, 2], [2, 3], [3, 4],
  // Index
  [0, 5], [5, 6], [6, 7], [7, 8],
  // Middle
  [5, 9], [9, 10], [10, 11], [11, 12],
  // Ring
  [9, 13], [13, 14], [14, 15], [15, 16],
  // Pinky
  [13, 17], [17, 18], [18, 19], [19, 20],
  // Palm base
  [0, 17],
];

// Canvas Drawing Utility for Editorial Architectural Hand Skeleton
export function drawHandOverlay(
  ctx: CanvasRenderingContext2D,
  hands: DetectedHand[],
  width: number,
  height: number,
  options: {
    showLandmarks: boolean;
    showBoundingBox?: boolean;
    activeGesture?: string;
    mirror?: boolean;
    highContrast?: boolean;
  }
) {
  ctx.clearRect(0, 0, width, height);

  if (!hands || hands.length === 0 || !options.showLandmarks) return;

  hands.forEach((hand, handIdx) => {
    const lms = hand.landmarks;
    if (!lms || lms.length < 21) return;

    // Editorial Palette: Saddle Brown & Architectural Charcoal
    const isRight = hand.handedness === 'Right';
    const primaryColor = isRight ? '#8B4513' : '#1C1C1C';
    const accentColor = '#8B4513';
    const nodeColor = '#F9F7F2';

    // Calculate Bounding Box
    let minX = 1, maxX = 0, minY = 1, maxY = 0;
    lms.forEach((p) => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    const padding = 0.04;
    const bbX = Math.max(0, (minX - padding) * width);
    const bbY = Math.max(0, (minY - padding) * height);
    const bbW = Math.min(width - bbX, (maxX - minX + padding * 2) * width);
    const bbH = Math.min(height - bbY, (maxY - minY + padding * 2) * height);

    // Draw Editorial Architectural Bounding Box with Corner Brackets & FIG. 01 Tag
    if (options.showBoundingBox) {
      ctx.save();
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(bbX, bbY, bbW, bbH);
      ctx.setLineDash([]);

      // Corner reticles
      const cornerLen = 12;
      ctx.lineWidth = 2;
      ctx.strokeStyle = primaryColor;

      // Top-Left
      ctx.beginPath();
      ctx.moveTo(bbX, bbY + cornerLen);
      ctx.lineTo(bbX, bbY);
      ctx.lineTo(bbX + cornerLen, bbY);
      ctx.stroke();

      // Top-Right
      ctx.beginPath();
      ctx.moveTo(bbX + bbW - cornerLen, bbY);
      ctx.lineTo(bbX + bbW, bbY);
      ctx.lineTo(bbX + bbW, bbY + cornerLen);
      ctx.stroke();

      // Bottom-Left
      ctx.beginPath();
      ctx.moveTo(bbX, bbY + bbH - cornerLen);
      ctx.lineTo(bbX, bbY + bbH);
      ctx.lineTo(bbX + cornerLen, bbY + bbH);
      ctx.stroke();

      // Bottom-Right
      ctx.beginPath();
      ctx.moveTo(bbX + bbW - cornerLen, bbY + bbH);
      ctx.lineTo(bbX + bbW, bbY + bbH);
      ctx.lineTo(bbX + bbW, bbY + bbH - cornerLen);
      ctx.stroke();

      // Editorial Tag Badge (FIG. 01 - RIGHT HAND)
      ctx.fillStyle = '#1C1C1C';
      ctx.fillRect(bbX, Math.max(0, bbY - 22), 115, 20);

      ctx.fillStyle = '#F9F7F2';
      ctx.font = 'bold 9px "Space Mono", monospace';
      ctx.fillText(`FIG. 0${handIdx + 1} / ${hand.handedness.toUpperCase()}`, bbX + 6, Math.max(14, bbY - 8));

      ctx.restore();
    }

    // 1. Draw Architectural Connection Lines
    ctx.save();
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = primaryColor;

    HAND_CONNECTIONS.forEach(([startIdx, endIdx]) => {
      const p1 = lms[startIdx];
      const p2 = lms[endIdx];
      ctx.beginPath();
      ctx.moveTo(p1.x * width, p1.y * height);
      ctx.lineTo(p2.x * width, p2.y * height);
      ctx.stroke();
    });
    ctx.restore();

    // 2. Draw Landmark Joints with Clean Editorial Precision
    lms.forEach((p, idx) => {
      const isFingertip = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20;
      const isWrist = idx === 0;
      const x = p.x * width;
      const y = p.y * height;
      const radius = isFingertip ? 5 : isWrist ? 6 : 3.5;

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.fillStyle = isFingertip ? accentColor : nodeColor;
      ctx.fill();

      // Outer crisp stroke
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#1C1C1C';
      ctx.stroke();
      ctx.restore();
    });
  });
}

/**
 * Generates synthetic 21-joint hand landmarks for testing and simulation
 */
export function generateSimulatedHand(gesture: string = 'OPEN_PALM', handedness: 'Right' | 'Left' = 'Right'): DetectedHand {
  const isLeft = handedness === 'Left';
  const baseX = isLeft ? 0.35 : 0.65;
  const baseY = 0.55;

  const landmarks: Landmark[] = [];

  // 0: Wrist
  landmarks.push({ x: baseX, y: baseY + 0.2, z: 0 });

  // 1-4: Thumb
  const thumbExt = gesture === 'OPEN_PALM' || gesture === 'THUMBS_UP' || gesture === 'PEACE_SIGN';
  const thumbUp = gesture === 'THUMBS_UP';
  landmarks.push({ x: baseX + (isLeft ? 0.04 : -0.04), y: baseY + 0.12, z: -0.01 });
  landmarks.push({ x: baseX + (isLeft ? 0.07 : -0.07), y: baseY + 0.06, z: -0.02 });
  landmarks.push({ x: baseX + (isLeft ? 0.09 : -0.09), y: thumbUp ? baseY - 0.04 : baseY + 0.02, z: -0.03 });
  landmarks.push({
    x: gesture === 'PINCH' ? baseX : baseX + (isLeft ? 0.11 : -0.11),
    y: thumbUp ? baseY - 0.12 : gesture === 'PINCH' ? baseY - 0.1 : thumbExt ? baseY - 0.02 : baseY + 0.06,
    z: -0.04,
  });

  // 5-8: Index finger
  const indexExt = gesture === 'OPEN_PALM' || gesture === 'POINTING_UP' || gesture === 'PEACE_SIGN' || gesture === 'PINCH';
  landmarks.push({ x: baseX + (isLeft ? 0.04 : -0.04), y: baseY + 0.02, z: -0.01 });
  landmarks.push({ x: baseX + (isLeft ? 0.05 : -0.05), y: baseY - 0.06, z: -0.02 });
  landmarks.push({ x: baseX + (isLeft ? 0.05 : -0.05), y: indexExt ? baseY - 0.14 : baseY, z: -0.03 });
  landmarks.push({
    x: gesture === 'PINCH' ? baseX : baseX + (isLeft ? 0.05 : -0.05),
    y: gesture === 'PINCH' ? baseY - 0.1 : indexExt ? baseY - 0.22 : baseY + 0.05,
    z: -0.04,
  });

  // 9-12: Middle finger
  const middleExt = gesture === 'OPEN_PALM' || gesture === 'PEACE_SIGN';
  landmarks.push({ x: baseX, y: baseY, z: 0 });
  landmarks.push({ x: baseX, y: baseY - 0.08, z: -0.01 });
  landmarks.push({ x: baseX, y: middleExt ? baseY - 0.16 : baseY + 0.01, z: -0.02 });
  landmarks.push({ x: baseX, y: middleExt ? baseY - 0.24 : baseY + 0.06, z: -0.03 });

  // 13-16: Ring finger
  const ringExt = gesture === 'OPEN_PALM';
  landmarks.push({ x: baseX - (isLeft ? 0.04 : -0.04), y: baseY + 0.02, z: 0.01 });
  landmarks.push({ x: baseX - (isLeft ? 0.04 : -0.04), y: baseY - 0.06, z: 0 });
  landmarks.push({ x: baseX - (isLeft ? 0.04 : -0.04), y: ringExt ? baseY - 0.14 : baseY + 0.02, z: -0.01 });
  landmarks.push({ x: baseX - (isLeft ? 0.04 : -0.04), y: ringExt ? baseY - 0.21 : baseY + 0.07, z: -0.02 });

  // 17-20: Pinky finger
  const pinkyExt = gesture === 'OPEN_PALM';
  landmarks.push({ x: baseX - (isLeft ? 0.07 : -0.07), y: baseY + 0.05, z: 0.02 });
  landmarks.push({ x: baseX - (isLeft ? 0.07 : -0.07), y: baseY - 0.02, z: 0.01 });
  landmarks.push({ x: baseX - (isLeft ? 0.07 : -0.07), y: pinkyExt ? baseY - 0.09 : baseY + 0.03, z: 0 });
  landmarks.push({ x: baseX - (isLeft ? 0.07 : -0.07), y: pinkyExt ? baseY - 0.16 : baseY + 0.08, z: -0.01 });

  return {
    landmarks,
    handedness,
    score: 0.98,
    boundingBox: {
      xMin: baseX - 0.15,
      yMin: baseY - 0.25,
      width: 0.3,
      height: 0.5,
    },
  };
}
