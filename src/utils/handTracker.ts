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

export function detectHandsFromVideo(
  landmarker: HandLandmarker,
  videoElement: HTMLVideoElement,
  timestampMs: number
): DetectedHand[] {
  if (!videoElement || videoElement.readyState < 2) return [];

  try {
    const results: HandLandmarkerResult = landmarker.detectForVideo(videoElement, timestampMs);
    const hands: DetectedHand[] = [];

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

        hands.push({
          landmarks,
          handedness,
          score,
        });
      }
    }

    return hands;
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

// Canvas Drawing Utility for Cyberpunk/Glassmorphic Hand Skeleton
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

    // Determine colors
    const isRight = hand.handedness === 'Right';
    const primaryColor = options.highContrast
      ? '#38bdf8'
      : isRight
      ? '#38bdf8' // Cyan for Right hand
      : '#c084fc'; // Violet/Purple for Left hand
    const glowColor = isRight ? 'rgba(56, 189, 248, 0.45)' : 'rgba(192, 132, 252, 0.45)';
    const tipColor = '#4ade80'; // Neon green for fingertip nodes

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

    // Draw Smooth Bounding Box with Corner Brackets
    if (options.showBoundingBox) {
      ctx.save();
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(bbX, bbY, bbW, bbH);
      ctx.setLineDash([]);

      // Corner reticles
      const cornerLen = 14;
      ctx.lineWidth = 3;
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

      // Hand label pill
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(bbX, Math.max(0, bbY - 24), 90, 20);
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(bbX, Math.max(0, bbY - 24), 90, 20);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '11px sans-serif';
      ctx.fillText(`${hand.handedness} Hand (${Math.round(hand.score * 100)}%)`, bbX + 6, Math.max(14, bbY - 10));

      ctx.restore();
    }

    // 1. Draw Connection Lines
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 3;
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

    // 2. Draw Landmark Joints
    lms.forEach((p, idx) => {
      const isFingertip = idx === 4 || idx === 8 || idx === 12 || idx === 16 || idx === 20;
      const isWrist = idx === 0;
      const x = p.x * width;
      const y = p.y * height;
      const radius = isFingertip ? 6 : isWrist ? 7 : 4;

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.fillStyle = isFingertip ? tipColor : isWrist ? '#38bdf8' : '#ffffff';
      ctx.shadowColor = isFingertip ? 'rgba(74, 222, 128, 0.8)' : glowColor;
      ctx.shadowBlur = 8;
      ctx.fill();

      // Outer ring for key points
      if (isFingertip || isWrist) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();
      }
      ctx.restore();
    });
  });
}
