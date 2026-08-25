import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  AppSettings,
  ControlMode,
  DetectedHand,
  GestureHistoryItem,
  GestureMappingConfig,
  GestureRecognitionResult,
  GestureStats,
  GestureType,
  ActionType,
} from './types';
import { DEFAULT_SETTINGS, DEFAULT_GESTURE_MAPPINGS, GESTURE_METAS, ACTION_METAS } from './utils/constants';
import { playSound } from './utils/audioFeedback';
import { GestureEngine } from './utils/gestureEngine';
import { initHandLandmarker, detectHandsFromVideo, generateSimulatedHand } from './utils/handTracker';
import { Header } from './components/Header';
import { CameraView } from './components/CameraView';
import { CurrentGestureCard } from './components/CurrentGestureCard';
import { InteractiveDemoArea } from './components/demos/InteractiveDemoArea';
import { GestureHistoryPanel } from './components/GestureHistoryPanel';
import { GestureStatsCard } from './components/GestureStatsCard';
import { VirtualCursorOverlay } from './components/VirtualCursorOverlay';
import { ActionNotificationToast } from './components/ActionNotificationToast';
import { SettingsModal } from './components/SettingsModal';
import { CalibrationModal } from './components/CalibrationModal';
import { TrainingModeModal } from './components/TrainingModeModal';
import { GestureGuideModal } from './components/GestureGuideModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { OnboardingModal } from './components/OnboardingModal';
import { DeveloperDebugPanel } from './components/DeveloperDebugPanel';

const STORAGE_KEY_SETTINGS = 'gestureflow_settings_v1';
const STORAGE_KEY_MAPPINGS = 'gestureflow_mappings_v1';
const STORAGE_KEY_ONBOARDED = 'gestureflow_onboarded_v1';

export default function App() {
  // 1. Core State
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [mappings, setMappings] = useState<GestureMappingConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MAPPINGS);
      return saved ? JSON.parse(saved) : DEFAULT_GESTURE_MAPPINGS;
    } catch {
      return DEFAULT_GESTURE_MAPPINGS;
    }
  });

  const [activeMode, setActiveMode] = useState<ControlMode>('MEDIA');
  const [isGestureControlActive, setIsGestureControlActive] = useState<boolean>(true);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isEmergencyStopped, setIsEmergencyStopped] = useState<boolean>(false);

  // Vision Pipeline Refs & States
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const landmarkerRef = useRef<any>(null);
  const engineRef = useRef<GestureEngine>(new GestureEngine());
  const animationFrameId = useRef<number | null>(null);

  const [isLoadingAI, setIsLoadingAI] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');

  const [detectedHands, setDetectedHands] = useState<DetectedHand[]>([]);
  const [gestureResult, setGestureResult] = useState<GestureRecognitionResult | null>(null);
  const [stabilityProgress, setStabilityProgress] = useState<number>(0);
  const [fps, setFps] = useState<number>(0);

  // Interactive Demo State
  const [volume, setVolume] = useState<number>(75);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [lastAction, setLastAction] = useState<{ action: ActionType; timestamp: number } | null>(null);
  const [lastEvent, setLastEvent] = useState<{
    gesture: GestureType;
    action: ActionType;
    confidence: number;
    timestamp: number;
  } | null>(null);

  // History & Analytics
  const [history, setHistory] = useState<GestureHistoryItem[]>([]);
  const [stats, setStats] = useState<GestureStats>({
    totalDetected: 0,
    successfulExecuted: 0,
    failedOrRejected: 0,
    avgConfidence: 0.92,
    gestureDistribution: {
      OPEN_PALM: 0,
      CLOSED_FIST: 0,
      THUMBS_UP: 0,
      THUMBS_DOWN: 0,
      POINTING_UP: 0,
      POINTING_DOWN: 0,
      POINTING_LEFT: 0,
      POINTING_RIGHT: 0,
      PEACE_SIGN: 0,
      PINCH: 0,
      SWIPE_LEFT: 0,
      SWIPE_RIGHT: 0,
      SWIPE_UP: 0,
      SWIPE_DOWN: 0,
      TWO_PALMS: 0,
      TWO_FISTS: 0,
      HANDS_ZOOM_IN: 0,
      HANDS_ZOOM_OUT: 0,
      NONE: 0,
    },
    sessionStartTime: Date.now(),
    currentFps: 0,
    cameraLatency: 16,
  });

  // Modal Dialogs
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCalibrationOpen, setIsCalibrationOpen] = useState(false);
  const [isTrainingOpen, setIsTrainingOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isDebugOpen, setIsDebugOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(() => {
    try {
      return !localStorage.getItem(STORAGE_KEY_ONBOARDED);
    } catch {
      return false;
    }
  });

  // Save Settings & Mappings to LocalStorage
  const handleUpdateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleUpdateMappings = (newMappings: GestureMappingConfig) => {
    setMappings(newMappings);
    try {
      localStorage.setItem(STORAGE_KEY_MAPPINGS, JSON.stringify(newMappings));
    } catch (e) {}
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    setMappings(DEFAULT_GESTURE_MAPPINGS);
    try {
      localStorage.removeItem(STORAGE_KEY_SETTINGS);
      localStorage.removeItem(STORAGE_KEY_MAPPINGS);
    } catch (e) {}
  };

  // Action Dispatch Handler
  const dispatchAction = useCallback(
    (action: ActionType, gesture: GestureType, confidence: number) => {
      if (isEmergencyStopped && action !== 'TOGGLE_GESTURE_MODE') return;

      const now = Date.now();

      // Sound feedback
      if (settings.soundFeedback) {
        if (action === 'EMERGENCY_STOP') playSound('stop');
        else if (action === 'CONFIRM') playSound('confirm');
        else if (action === 'REJECT') playSound('reject');
        else if (action === 'SELECT_CLICK') playSound('click');
        else playSound('action');
      }

      // Handle Emergency Stop
      if (action === 'EMERGENCY_STOP') {
        setIsEmergencyStopped(true);
        setIsGestureControlActive(false);
      } else if (action === 'TOGGLE_GESTURE_MODE') {
        setIsGestureControlActive((prev) => !prev);
        if (isEmergencyStopped) setIsEmergencyStopped(false);
      }

      setLastAction({ action, timestamp: now });
      setLastEvent({ gesture, action, confidence, timestamp: now });

      // Add to History
      const historyItem: GestureHistoryItem = {
        id: `${now}-${Math.random().toString(36).substring(2, 6)}`,
        gesture,
        action,
        confidence,
        timestamp: new Date(),
        success: true,
        mode: activeMode,
      };

      setHistory((prev) => [historyItem, ...prev.slice(0, 49)]);

      // Update Stats
      setStats((prev) => {
        const total = prev.totalDetected + 1;
        const newDist = {
          ...prev.gestureDistribution,
          [gesture]: (prev.gestureDistribution[gesture] || 0) + 1,
        };
        const newAvg = (prev.avgConfidence * prev.totalDetected + confidence) / total;

        return {
          ...prev,
          totalDetected: total,
          successfulExecuted: prev.successfulExecuted + 1,
          avgConfidence: newAvg,
          gestureDistribution: newDist,
        };
      });
    },
    [isEmergencyStopped, settings.soundFeedback, activeMode]
  );

  // Manual Gesture Simulator (Debug & Testing Mode)
  const handleSimulateGesture = (simulatedGesture: GestureType) => {
    const modeMappings = mappings[activeMode] || mappings.NAVIGATION;
    const mappedAction = modeMappings[simulatedGesture] || 'NONE';

    setGestureResult({
      gesture: simulatedGesture,
      confidence: 0.96,
      rawConfidence: 0.96,
      stability: 1.0,
      isConfident: true,
    });

    // If camera is inactive or no hands in view, provide synthetic 21-joint landmarks for immediate canvas feedback
    if (!isCameraActive || detectedHands.length === 0) {
      const syntheticHand = generateSimulatedHand(simulatedGesture, 'Right');
      setDetectedHands([syntheticHand]);
    }

    if (mappedAction !== 'NONE' && isGestureControlActive) {
      dispatchAction(mappedAction, simulatedGesture, 0.96);
    }
  };

  // Enumerate Cameras
  const refreshCameras = async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevs = devices.filter((d) => d.kind === 'videoinput');
      setAvailableDevices(videoDevs);
      if (videoDevs.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(videoDevs[0].deviceId);
      }
    } catch (e) {
      console.debug('Error enumerating cameras:', e);
    }
  };

  // Start Camera Stream
  const startCamera = async (deviceId?: string) => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError('Camera API is not supported in this browser environment.');
        return;
      }

      // Stop existing stream if running
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
      }

      let stream: MediaStream;

      try {
        const constraints: MediaStreamConstraints = {
          video: {
            deviceId: deviceId ? { exact: deviceId } : undefined,
            width: { ideal: settings.processingQuality === 'low' ? 640 : 1280 },
            height: { ideal: settings.processingQuality === 'low' ? 480 : 720 },
            facingMode: 'user',
          },
          audio: false,
        };
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (firstErr: any) {
        // If constraint error or exact deviceId failed, attempt standard fallback
        if (
          firstErr.name === 'OverconstrainedError' ||
          firstErr.name === 'ConstraintNotSatisfiedError' ||
          (deviceId && firstErr.name !== 'NotAllowedError')
        ) {
          console.warn('Falling back to standard camera constraints:', firstErr);
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user' },
            audio: false,
          });
        } else {
          throw firstErr;
        }
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(() => {});
          setIsCameraActive(true);
        };
      }

      await refreshCameras();
    } catch (err: any) {
      console.error('Camera access error:', err);
      const errMsg = err?.message?.toLowerCase() || '';
      const errName = err?.name || '';

      if (
        errName === 'NotAllowedError' ||
        errName === 'PermissionDeniedError' ||
        errMsg.includes('permission denied')
      ) {
        const isSystem = errMsg.includes('system') || errName === 'NotAllowedError';
        setCameraError(
          isSystem
            ? 'Camera access was blocked by system permissions or browser security. Please grant camera access in your OS Settings (Mac/Windows) and browser URL bar, or use the Virtual Gesture Simulator below.'
            : 'Camera permission was denied. Allow camera access in your browser settings and try again.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setCameraError('No camera detected on this device. You can use the Virtual Simulator or keyboard shortcuts.');
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        setCameraError('Your camera may be in use by another application. Close other video apps and retry.');
      } else {
        setCameraError('Failed to initialize camera. Please verify device permissions and try again.');
      }
      setIsCameraActive(false);
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setDetectedHands([]);
    setGestureResult(null);
  };

  // Initialize MediaPipe AI Landmarker Model
  useEffect(() => {
    let mounted = true;
    const initAI = async () => {
      setIsLoadingAI(true);
      const landmarker = await initHandLandmarker();
      if (mounted) {
        landmarkerRef.current = landmarker;
        setIsLoadingAI(false);
      }
    };
    initAI();

    return () => {
      mounted = false;
      stopCamera();
    };
  }, []);

  // Main Real-Time Inference Loop
  useEffect(() => {
    let lastFrameTime = performance.now();
    let frameCount = 0;
    let fpsTimer = performance.now();

    const processFrameLoop = () => {
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;

      if (isCameraActive && video && video.readyState >= 2 && landmarker) {
        const now = performance.now();
        const hands = detectHandsFromVideo(landmarker, video, now, {
          enabled: settings.temporalSmoothing,
          responsiveness: settings.smoothingResponsiveness,
        });

        setDetectedHands(hands);

        // Process through Gesture Engine
        const engineResult = engineRef.current.processFrame(
          hands,
          settings,
          mappings,
          activeMode,
          now
        );

        setGestureResult(engineResult.result);
        setStabilityProgress(engineResult.stabilityProgress);

        // Dispatch action if detected & gesture control is active
        if (engineResult.actionToDispatch && isGestureControlActive && !isEmergencyStopped) {
          dispatchAction(
            engineResult.actionToDispatch,
            engineResult.result.gesture,
            engineResult.result.confidence
          );
        }

        // FPS Calculation
        frameCount++;
        if (now - fpsTimer >= 1000) {
          const currentFps = Math.round((frameCount * 1000) / (now - fpsTimer));
          setFps(currentFps);
          setStats((s) => ({ ...s, currentFps }));
          frameCount = 0;
          fpsTimer = now;
        }
      }

      animationFrameId.current = requestAnimationFrame(processFrameLoop);
    };

    if (isCameraActive) {
      animationFrameId.current = requestAnimationFrame(processFrameLoop);
    } else {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }

    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [isCameraActive, isGestureControlActive, isEmergencyStopped, settings, mappings, activeMode, dispatchAction]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if in inputs
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      switch (e.key) {
        case 'g':
        case 'G':
          setIsGestureControlActive((prev) => !prev);
          if (isEmergencyStopped) setIsEmergencyStopped(false);
          break;
        case 'c':
        case 'C':
          if (isCameraActive) stopCamera();
          else startCamera(selectedDeviceId);
          break;
        case 's':
        case 'S':
          setIsSettingsOpen(true);
          break;
        case 'd':
        case 'D':
          setIsDebugOpen((prev) => !prev);
          break;
        case 'Escape':
          setIsEmergencyStopped(true);
          setIsGestureControlActive(false);
          setIsSettingsOpen(false);
          setIsCalibrationOpen(false);
          setIsTrainingOpen(false);
          setIsGuideOpen(false);
          setIsShortcutsOpen(false);
          break;
        case ' ':
          e.preventDefault();
          dispatchAction('PLAY_PAUSE', 'OPEN_PALM', 1.0);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          dispatchAction('PREVIOUS', 'POINTING_LEFT', 1.0);
          break;
        case 'ArrowRight':
          e.preventDefault();
          dispatchAction('NEXT', 'POINTING_RIGHT', 1.0);
          break;
        case 'ArrowUp':
          e.preventDefault();
          dispatchAction('SCROLL_UP', 'POINTING_UP', 1.0);
          break;
        case 'ArrowDown':
          e.preventDefault();
          dispatchAction('SCROLL_DOWN', 'POINTING_DOWN', 1.0);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCameraActive, selectedDeviceId, isEmergencyStopped, dispatchAction]);

  const handleEmergencyStopClick = () => {
    if (isEmergencyStopped) {
      setIsEmergencyStopped(false);
      setIsGestureControlActive(true);
    } else {
      setIsEmergencyStopped(true);
      setIsGestureControlActive(false);
      if (settings.soundFeedback) playSound('stop');
    }
  };

  return (
    <div
      id="gestureflow-app"
      className="min-h-screen bg-[#F9F7F2] text-[#1C1C1C] selection:bg-[#8B4513] selection:text-[#F9F7F2] font-serif antialiased flex flex-col justify-between"
    >
      {/* 1. Header Navigation Bar */}
      <Header
        isGestureControlActive={isGestureControlActive}
        onToggleGestureControl={() => {
          setIsGestureControlActive(!isGestureControlActive);
          if (isEmergencyStopped) setIsEmergencyStopped(false);
        }}
        isCameraActive={isCameraActive}
        onToggleCamera={() => {
          if (isCameraActive) stopCamera();
          else startCamera(selectedDeviceId);
        }}
        activeMode={activeMode}
        onModeChange={(mode) => setActiveMode(mode)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenCalibration={() => setIsCalibrationOpen(true)}
        onOpenTraining={() => setIsTrainingOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onEmergencyStop={handleEmergencyStopClick}
        isEmergencyStopped={isEmergencyStopped}
        fps={fps}
        theme={settings.theme}
        onToggleTheme={() =>
          handleUpdateSettings({
            theme: settings.theme === 'dark' ? 'light' : 'dark',
          })
        }
        onOpenDebug={() => setIsDebugOpen(!isDebugOpen)}
        debugMode={isDebugOpen}
      />

      {/* Emergency Stop Lock Banner */}
      {isEmergencyStopped && (
        <div className="bg-[#8B4513] border-b border-[#1C1C1C] px-4 py-2.5 text-center text-xs font-mono font-bold uppercase text-[#F9F7F2] flex items-center justify-center gap-3">
          <span>⚠️ EMERGENCY HALT ACTIVE — Spatial gesture execution suspended.</span>
          <button
            onClick={() => {
              setIsEmergencyStopped(false);
              setIsGestureControlActive(true);
            }}
            className="bg-[#F9F7F2] text-[#1C1C1C] px-3 py-1 text-xs font-mono font-bold uppercase hover:bg-[#EFECE6] transition-colors"
          >
            Resume Control
          </button>
        </div>
      )}

      {/* 2. Main Responsive Dashboard Canvas */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 lg:px-8 py-6 space-y-6">
        {/* Top Grid: Camera Stream & Live Interaction Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Camera Feed with Hand Skeleton Overlay (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <CameraView
              videoRef={videoRef}
              canvasRef={canvasRef}
              isCameraActive={isCameraActive}
              onToggleCamera={() => {
                if (isCameraActive) stopCamera();
                else startCamera(selectedDeviceId);
              }}
              isLoadingAI={isLoadingAI}
              cameraError={cameraError}
              onRetryCamera={() => startCamera(selectedDeviceId)}
              detectedHands={detectedHands}
              gestureResult={gestureResult}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              fps={fps}
              availableDevices={availableDevices}
              selectedDeviceId={selectedDeviceId}
              onSelectDevice={(devId) => {
                setSelectedDeviceId(devId);
                startCamera(devId);
              }}
              onOpenSimulator={() => setIsDebugOpen(true)}
              onOpenShortcuts={() => setIsShortcutsOpen(true)}
            />
          </div>

          {/* Right: Current Gesture Card & Interactive Showcase (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live Gesture Detection State */}
            <CurrentGestureCard
              gestureResult={gestureResult}
              activeMode={activeMode}
              mappings={mappings}
              stabilityProgress={stabilityProgress}
              lastExecutedAction={lastAction?.action || null}
            />

            {/* Interactive Demo Area (Media Player, Presentation, Zoom Gallery, Air Mouse, Feed) */}
            <InteractiveDemoArea
              activeMode={activeMode}
              onModeChange={(m) => setActiveMode(m)}
              lastAction={lastAction}
              gestureResult={gestureResult}
              volume={volume}
              onVolumeChange={(v) => setVolume(v)}
              zoomLevel={zoomLevel}
              onZoomChange={(z) => setZoomLevel(z)}
            />
          </div>
        </div>

        {/* Bottom Grid: Real-Time History & Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Gesture History Log (6 Cols) */}
          <div className="lg:col-span-6">
            <GestureHistoryPanel
              history={history}
              onClearHistory={() => setHistory([])}
            />
          </div>

          {/* Right: Vision Performance & Session Analytics (6 Cols) */}
          <div className="lg:col-span-6">
            <GestureStatsCard stats={stats} />
          </div>
        </div>
      </main>

      {/* 3. Floating Interactive Elements */}
      {/* Virtual Air Cursor Overlay */}
      <VirtualCursorOverlay
        gestureResult={gestureResult}
        isPinching={gestureResult?.gesture === 'PINCH'}
        isActive={activeMode === 'VIRTUAL_MOUSE'}
      />

      {/* Action Notification Toast */}
      {settings.actionNotification && <ActionNotificationToast lastEvent={lastEvent} />}

      {/* Developer Debug Panel */}
      <DeveloperDebugPanel
        isOpen={isDebugOpen}
        onToggle={() => setIsDebugOpen(!isDebugOpen)}
        detectedHands={detectedHands}
        gestureResult={gestureResult}
        fps={fps}
        onSimulateGesture={handleSimulateGesture}
      />

      {/* 4. Modal Dialogs */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        mappings={mappings}
        onUpdateMappings={handleUpdateMappings}
        onResetSettings={handleResetSettings}
      />

      <CalibrationModal
        isOpen={isCalibrationOpen}
        onClose={() => setIsCalibrationOpen(false)}
        gestureResult={gestureResult}
        onSaveCalibration={(calibratedThreshold) => {
          handleUpdateSettings({ confidenceThreshold: calibratedThreshold });
        }}
      />

      <TrainingModeModal
        isOpen={isTrainingOpen}
        onClose={() => setIsTrainingOpen(false)}
        gestureResult={gestureResult}
      />

      <GestureGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        activeMode={activeMode}
        mappings={mappings}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onComplete={() => {
          setIsOnboardingOpen(false);
          try {
            localStorage.setItem(STORAGE_KEY_ONBOARDED, 'true');
          } catch (e) {}
        }}
        onStartCamera={() => startCamera(selectedDeviceId)}
      />
    </div>
  );
}
