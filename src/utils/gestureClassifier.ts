import { DetectedHand, GestureType, Landmark, GestureRecognitionResult } from '../types';

export interface FingerState {
  isExtended: boolean;
  curlRatio: number; // 0 (flat/extended) to 1 (fully curled)
  tip: Landmark;
  mcp: Landmark;
}

export interface HandAnalysis {
  palmCenter: Landmark;
  palmSize: number;
  thumb: FingerState;
  index: FingerState;
  middle: FingerState;
  ring: FingerState;
  pinky: FingerState;
  extendedCount: number;
  pinchDistanceRatio: number;
  isPinching: boolean;
  indexDirection: { dx: number; dy: number; angleDeg: number };
}

// Distance helper
export function getDist2D(p1: Landmark, p2: Landmark): number {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

export function getDist3D(p1: Landmark, p2: Landmark): number {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y, (p1.z || 0) - (p2.z || 0));
}

// Check finger extension relative to palm scale
export function analyzeHand(landmarks: Landmark[]): HandAnalysis {
  const wrist = landmarks[0];
  const thumbCmc = landmarks[1];
  const thumbMcp = landmarks[2];
  const thumbIp = landmarks[3];
  const thumbTip = landmarks[4];

  const indexMcp = landmarks[5];
  const indexPip = landmarks[6];
  const indexDip = landmarks[7];
  const indexTip = landmarks[8];

  const middleMcp = landmarks[9];
  const middlePip = landmarks[10];
  const middleDip = landmarks[11];
  const middleTip = landmarks[12];

  const ringMcp = landmarks[13];
  const ringPip = landmarks[14];
  const ringDip = landmarks[15];
  const ringTip = landmarks[16];

  const pinkyMcp = landmarks[17];
  const pinkyPip = landmarks[18];
  const pinkyDip = landmarks[19];
  const pinkyTip = landmarks[20];

  // Palm size reference: distance from wrist to middle finger MCP
  const palmSize = Math.max(getDist2D(wrist, middleMcp), 0.05);

  // Palm center
  const palmCenter: Landmark = {
    x: (wrist.x + indexMcp.x + middleMcp.x + ringMcp.x + pinkyMcp.x) / 5,
    y: (wrist.y + indexMcp.y + middleMcp.y + ringMcp.y + pinkyMcp.y) / 5,
    z: (wrist.z + indexMcp.z + middleMcp.z + ringMcp.z + pinkyMcp.z) / 5,
  };

  // Helper for non-thumb fingers (Index, Middle, Ring, Pinky)
  const evalFinger = (mcp: Landmark, pip: Landmark, dip: Landmark, tip: Landmark): FingerState => {
    const tipToWrist = getDist2D(tip, wrist);
    const pipToWrist = getDist2D(pip, wrist);
    const tipToMcp = getDist2D(tip, mcp);
    const pipToMcp = getDist2D(pip, mcp);

    // Finger is extended if tip is further from wrist than PIP & MCP, and tipToMcp is high
    const isExtended = tipToWrist > pipToWrist * 1.08 && tipToMcp > pipToMcp * 1.35;
    const curlRatio = Math.max(0, Math.min(1, 1 - (tipToMcp / (palmSize * 0.95))));

    return {
      isExtended,
      curlRatio,
      tip,
      mcp,
    };
  };

  const index = evalFinger(indexMcp, indexPip, indexDip, indexTip);
  const middle = evalFinger(middleMcp, middlePip, middleDip, middleTip);
  const ring = evalFinger(ringMcp, ringPip, ringDip, ringTip);
  const pinky = evalFinger(pinkyMcp, pinkyPip, pinkyDip, pinkyTip);

  // Thumb evaluation
  const thumbTipToWrist = getDist2D(thumbTip, wrist);
  const thumbTipToPinkyMcp = getDist2D(thumbTip, pinkyMcp);
  const thumbTipToIndexMcp = getDist2D(thumbTip, indexMcp);
  const thumbExtended = thumbTipToWrist > palmSize * 0.85 && thumbTipToIndexMcp > palmSize * 0.45;

  const thumb: FingerState = {
    isExtended: thumbExtended,
    curlRatio: Math.max(0, Math.min(1, 1 - (thumbTipToWrist / (palmSize * 0.9)))),
    tip: thumbTip,
    mcp: thumbMcp,
  };

  let extendedCount = 0;
  if (thumb.isExtended) extendedCount++;
  if (index.isExtended) extendedCount++;
  if (middle.isExtended) extendedCount++;
  if (ring.isExtended) extendedCount++;
  if (pinky.isExtended) extendedCount++;

  // Pinch evaluation: distance between thumb tip and index tip normalized by palm size
  const pinchDist = getDist2D(thumbTip, indexTip);
  const pinchDistanceRatio = pinchDist / palmSize;
  const isPinching = pinchDistanceRatio < 0.28;

  // Index direction vector
  const idxDx = indexTip.x - indexMcp.x;
  const idxDy = indexTip.y - indexMcp.y;
  let angleDeg = (Math.atan2(idxDy, idxDx) * 180) / Math.PI;

  return {
    palmCenter,
    palmSize,
    thumb,
    index,
    middle,
    ring,
    pinky,
    extendedCount,
    pinchDistanceRatio,
    isPinching,
    indexDirection: { dx: idxDx, dy: idxDy, angleDeg },
  };
}

// Hand motion history for dynamic gestures (swipes)
export interface MotionRecord {
  x: number;
  y: number;
  time: number;
}

export class MotionTracker {
  private history: { left: MotionRecord[]; right: MotionRecord[] } = { left: [], right: [] };
  private maxHistoryTime = 400; // ms

  public addSample(handSide: 'left' | 'right', point: Landmark, timestamp: number) {
    const arr = this.history[handSide];
    arr.push({ x: point.x, y: point.y, time: timestamp });

    // Prune old samples
    const cutoff = timestamp - this.maxHistoryTime;
    while (arr.length > 0 && arr[0].time < cutoff) {
      arr.shift();
    }
  }

  public detectSwipe(handSide: 'left' | 'right'): { gesture: GestureType; confidence: number } | null {
    const arr = this.history[handSide];
    if (arr.length < 5) return null;

    const first = arr[0];
    const last = arr[arr.length - 1];
    const dt = (last.time - first.time) / 1000; // seconds

    if (dt < 0.12 || dt > 0.45) return null;

    const dx = last.x - first.x;
    const dy = last.y - first.y;
    const dist = Math.hypot(dx, dy);

    // Minimum displacement for swipe
    if (dist < 0.16) return null;

    const vx = dx / dt;
    const vy = dy / dt;
    const speed = Math.hypot(vx, vy);

    if (speed < 0.45) return null;

    // Check dominance of axis
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx > absDy * 1.4) {
      // In mirrored preview: moving user's physical hand right -> in mirrored video dx > 0.
      if (dx > 0.16) {
        return { gesture: 'SWIPE_RIGHT', confidence: Math.min(0.98, 0.75 + dist * 0.6) };
      } else if (dx < -0.16) {
        return { gesture: 'SWIPE_LEFT', confidence: Math.min(0.98, 0.75 + dist * 0.6) };
      }
    } else if (absDy > absDx * 1.4) {
      if (dy < -0.16) {
        return { gesture: 'SWIPE_UP', confidence: Math.min(0.98, 0.75 + dist * 0.6) };
      } else if (dy > 0.16) {
        return { gesture: 'SWIPE_DOWN', confidence: Math.min(0.98, 0.75 + dist * 0.6) };
      }
    }

    return null;
  }

  public clear() {
    this.history.left = [];
    this.history.right = [];
  }
}

// Two hands bimanual gesture tracker
export class TwoHandTracker {
  private prevDistance: number | null = null;
  private prevTime: number = 0;

  public detectTwoHandGesture(
    hand1: DetectedHand,
    hand2: DetectedHand,
    g1: GestureType,
    g2: GestureType,
    now: number
  ): { gesture: GestureType; confidence: number } | null {
    // Both Open Palms
    if (g1 === 'OPEN_PALM' && g2 === 'OPEN_PALM') {
      return { gesture: 'TWO_PALMS', confidence: 0.96 };
    }

    // Both Fists -> Emergency Stop
    if (g1 === 'CLOSED_FIST' && g2 === 'CLOSED_FIST') {
      return { gesture: 'TWO_FISTS', confidence: 0.98 };
    }

    // Zoom In / Zoom Out by tracking distance between two wrists
    const w1 = hand1.landmarks[0];
    const w2 = hand2.landmarks[0];
    const currentDist = getDist2D(w1, w2);

    if (this.prevDistance !== null && now - this.prevTime < 400 && now - this.prevTime > 80) {
      const delta = currentDist - this.prevDistance;
      const speed = delta / ((now - this.prevTime) / 1000);

      this.prevDistance = currentDist;
      this.prevTime = now;

      if (delta > 0.09 && speed > 0.25) {
        return { gesture: 'HANDS_ZOOM_IN', confidence: Math.min(0.95, 0.78 + delta * 1.5) };
      }
      if (delta < -0.09 && speed < -0.25) {
        return { gesture: 'HANDS_ZOOM_OUT', confidence: Math.min(0.95, 0.78 + Math.abs(delta) * 1.5) };
      }
    } else {
      this.prevDistance = currentDist;
      this.prevTime = now;
    }

    return null;
  }

  public reset() {
    this.prevDistance = null;
    this.prevTime = 0;
  }
}

// Core Single-Hand Static Classifier
export function classifyStaticHandGesture(analysis: HandAnalysis, landmarks: Landmark[]): { gesture: GestureType; confidence: number } {
  const { thumb, index, middle, ring, pinky, extendedCount, isPinching, pinchDistanceRatio } = analysis;
  const wrist = landmarks[0];
  const thumbMcp = landmarks[2];
  const thumbTip = landmarks[4];
  const indexMcp = landmarks[5];
  const indexTip = landmarks[8];

  // 1. PINCH (Thumb tip & Index tip very close, high priority if fingers are near each other)
  if (isPinching && pinchDistanceRatio < 0.22) {
    const conf = Math.max(0.72, Math.min(0.99, 1 - pinchDistanceRatio * 2.5));
    return { gesture: 'PINCH', confidence: conf };
  }

  // 2. CLOSED FIST: All 4 non-thumb fingers are curled and thumb is curled/tucked
  if (!index.isExtended && !middle.isExtended && !ring.isExtended && !pinky.isExtended) {
    // Check if thumb is also close to palm
    if (!thumb.isExtended || thumbTip.y > thumbMcp.y) {
      return { gesture: 'CLOSED_FIST', confidence: 0.94 };
    }

    // 3. THUMBS UP / THUMBS DOWN (thumb is extended, 4 others are curled)
    if (thumb.isExtended) {
      // Check vertical orientation of thumb
      const thumbVectorY = thumbTip.y - thumbMcp.y;
      if (thumbVectorY < -0.06) {
        return { gesture: 'THUMBS_UP', confidence: 0.95 };
      } else if (thumbVectorY > 0.06) {
        return { gesture: 'THUMBS_DOWN', confidence: 0.94 };
      }
    }
  }

  // 4. OPEN PALM: All 5 or at least 4 fingers extended and spread out
  if (extendedCount >= 4 && index.isExtended && middle.isExtended && ring.isExtended && pinky.isExtended) {
    const conf = thumb.isExtended ? 0.97 : 0.88;
    return { gesture: 'OPEN_PALM', confidence: conf };
  }

  // 5. PEACE / V SIGN: Index and Middle extended, Ring and Pinky curled
  if (index.isExtended && middle.isExtended && !ring.isExtended && !pinky.isExtended) {
    const tipDist = getDist2D(index.tip, middle.tip);
    if (tipDist > analysis.palmSize * 0.25) {
      return { gesture: 'PEACE_SIGN', confidence: 0.95 };
    }
  }

  // 6. POINTING (Index extended, middle, ring, pinky curled)
  if (index.isExtended && !middle.isExtended && !ring.isExtended && !pinky.isExtended) {
    const dx = indexTip.x - indexMcp.x;
    const dy = indexTip.y - indexMcp.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absY > absX * 1.1) {
      if (dy < -0.04) {
        return { gesture: 'POINTING_UP', confidence: 0.93 };
      } else if (dy > 0.04) {
        return { gesture: 'POINTING_DOWN', confidence: 0.93 };
      }
    } else {
      if (dx < -0.04) {
        return { gesture: 'POINTING_LEFT', confidence: 0.92 };
      } else if (dx > 0.04) {
        return { gesture: 'POINTING_RIGHT', confidence: 0.92 };
      }
    }
  }

  // Fallback if pinch is partially active
  if (isPinching) {
    return { gesture: 'PINCH', confidence: 0.76 };
  }

  return { gesture: 'NONE', confidence: 0 };
}
