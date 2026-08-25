export type GestureType =
  | 'OPEN_PALM'
  | 'CLOSED_FIST'
  | 'THUMBS_UP'
  | 'THUMBS_DOWN'
  | 'POINTING_UP'
  | 'POINTING_DOWN'
  | 'POINTING_LEFT'
  | 'POINTING_RIGHT'
  | 'PEACE_SIGN'
  | 'PINCH'
  | 'SWIPE_LEFT'
  | 'SWIPE_RIGHT'
  | 'SWIPE_UP'
  | 'SWIPE_DOWN'
  | 'TWO_PALMS'
  | 'TWO_FISTS'
  | 'HANDS_ZOOM_IN'
  | 'HANDS_ZOOM_OUT'
  | 'NONE';

export type ActionType =
  | 'PLAY_PAUSE'
  | 'STOP'
  | 'CONFIRM'
  | 'REJECT'
  | 'NEXT'
  | 'PREVIOUS'
  | 'SCROLL_UP'
  | 'SCROLL_DOWN'
  | 'SELECT_CLICK'
  | 'INCREASE'
  | 'DECREASE'
  | 'OPEN_MENU'
  | 'CLOSE_MENU'
  | 'NAVIGATE_BACK'
  | 'NAVIGATE_FORWARD'
  | 'TOGGLE_GESTURE_MODE'
  | 'EMERGENCY_STOP'
  | 'ZOOM_IN'
  | 'ZOOM_OUT'
  | 'NONE';

export type ControlMode = 'NAVIGATION' | 'MEDIA' | 'PRESENTATION' | 'CUSTOM' | 'VIRTUAL_MOUSE';

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface DetectedHand {
  landmarks: Landmark[];
  handedness: 'Left' | 'Right';
  score: number;
  boundingBox?: {
    xMin: number;
    yMin: number;
    width: number;
    height: number;
  };
}

export interface GestureRecognitionResult {
  gesture: GestureType;
  confidence: number;
  rawConfidence: number;
  handedness?: 'Left' | 'Right' | 'Both';
  stability: number; // 0 to 1
  isConfident: boolean;
  twoHandGesture?: GestureType;
  pinchDistance?: number;
  cursorPos?: { x: number; y: number };
}

export interface GestureHistoryItem {
  id: string;
  gesture: GestureType;
  action: ActionType;
  confidence: number;
  timestamp: Date;
  success: boolean;
  mode: ControlMode;
  message?: string;
}

export type SensitivityLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface AppSettings {
  sensitivity: SensitivityLevel;
  confidenceThreshold: number; // e.g. 0.75
  cooldownMs: number; // e.g. 600
  stabilityThresholdMs: number; // e.g. 200
  mirrorCamera: boolean;
  showLandmarks: boolean;
  showConfidence: boolean;
  enableTwoHand: boolean;
  requireConfirmation: boolean;
  soundFeedback: boolean;
  hapticFeedback: boolean;
  theme: 'dark' | 'light' | 'system';
  reducedMotion: boolean;
  highContrast: boolean;
  processingQuality: 'low' | 'medium' | 'high';
  virtualMouseSensitivity: number;
  virtualMouseSmoothing: number;
  fpsDisplay: boolean;
  debugMode: boolean;
  actionNotification: boolean;
  temporalSmoothing: boolean;
  smoothingResponsiveness: number;
}

export interface GestureStats {
  totalDetected: number;
  successfulExecuted: number;
  failedOrRejected: number;
  avgConfidence: number;
  gestureDistribution: Record<GestureType, number>;
  sessionStartTime: number;
  currentFps: number;
  cameraLatency: number;
}

export type GestureMappingConfig = Record<ControlMode, Record<GestureType, ActionType>>;
