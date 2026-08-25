import React, { useRef, useEffect, useState } from 'react';
import {
  Camera,
  CameraOff,
  FlipHorizontal,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Sparkles,
  Maximize2,
  Activity,
  Layers,
  Hand,
  Waves,
  Play,
  Keyboard,
  ExternalLink,
  HelpCircle,
} from 'lucide-react';
import { AppSettings, DetectedHand, GestureRecognitionResult } from '../types';
import { drawHandOverlay } from '../utils/handTracker';

interface CameraViewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  isCameraActive: boolean;
  onToggleCamera: () => void;
  isLoadingAI: boolean;
  cameraError: string | null;
  onRetryCamera: () => void;
  detectedHands: DetectedHand[];
  gestureResult: GestureRecognitionResult | null;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  fps: number;
  availableDevices: MediaDeviceInfo[];
  selectedDeviceId: string;
  onSelectDevice: (deviceId: string) => void;
  onOpenSimulator?: () => void;
  onOpenShortcuts?: () => void;
}

export const CameraView: React.FC<CameraViewProps> = ({
  videoRef,
  canvasRef,
  isCameraActive,
  onToggleCamera,
  isLoadingAI,
  cameraError,
  onRetryCamera,
  detectedHands,
  gestureResult,
  settings,
  onUpdateSettings,
  fps,
  availableDevices,
  selectedDeviceId,
  onSelectDevice,
  onOpenSimulator,
  onOpenShortcuts,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showTroubleshootDetails, setShowTroubleshootDetails] = useState(false);

  // Redraw canvas whenever detectedHands or settings change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawHandOverlay(ctx, detectedHands, canvas.width, canvas.height, {
      showLandmarks: settings.showLandmarks,
      showBoundingBox: true,
      activeGesture: gestureResult?.gesture,
      mirror: settings.mirrorCamera,
      highContrast: settings.highContrast,
    });
  }, [detectedHands, settings.showLandmarks, settings.mirrorCamera, settings.highContrast, gestureResult?.gesture]);

  const hasHands = detectedHands && detectedHands.length > 0;
  const isStable = gestureResult?.stability ? gestureResult.stability >= 0.7 : false;

  return (
    <div
      id="camera-view-panel"
      ref={containerRef}
      className="relative flex flex-col overflow-hidden border border-[#1C1C1C] bg-[#EFECE6] shadow-sm transition-all"
    >
      {/* Top Camera Controls Editorial Header */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[#1C1C1C]/15 bg-[#E5E1D8] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#8B4513]">
            FIG. 01 — OPTICAL SENSOR
          </span>

          <div className="flex items-center gap-1.5 bg-[#F9F7F2] px-2.5 py-1 border border-[#1C1C1C]/15">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isCameraActive ? (hasHands ? 'bg-[#8B4513]' : 'bg-[#1C1C1C]') : 'bg-[#1C1C1C]/30'
              }`}
            />
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#1C1C1C]">
              {isCameraActive ? (hasHands ? 'Tracking Active' : 'Scanning...') : 'Offline'}
            </span>
          </div>

          {availableDevices.length > 1 && (
            <select
              id="camera-select-dropdown"
              value={selectedDeviceId}
              onChange={(e) => onSelectDevice(e.target.value)}
              className="bg-[#F9F7F2] border border-[#1C1C1C]/20 text-xs text-[#1C1C1C] px-2 py-1 focus:outline-none focus:border-[#8B4513] max-w-[150px] truncate"
            >
              {availableDevices.map((dev, i) => (
                <option key={dev.deviceId || i} value={dev.deviceId}>
                  {dev.label || `Camera ${i + 1}`}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Quick Overlay Action Toggles */}
        <div className="flex items-center gap-1.5">
          {/* Mirror toggle */}
          <button
            id="mirror-camera-btn"
            onClick={() => onUpdateSettings({ mirrorCamera: !settings.mirrorCamera })}
            className={`p-1.5 border text-xs transition-colors ${
              settings.mirrorCamera
                ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                : 'bg-[#F9F7F2] text-[#1C1C1C]/70 border-[#1C1C1C]/20 hover:border-[#1C1C1C]'
            }`}
            title="Mirror Camera Preview"
          >
            <FlipHorizontal className="h-3.5 w-3.5" />
          </button>

          {/* Skeleton Overlay toggle */}
          <button
            id="landmarks-toggle-btn"
            onClick={() => onUpdateSettings({ showLandmarks: !settings.showLandmarks })}
            className={`p-1.5 border text-xs transition-colors ${
              settings.showLandmarks
                ? 'bg-[#8B4513] text-[#F9F7F2] border-[#8B4513]'
                : 'bg-[#F9F7F2] text-[#1C1C1C]/70 border-[#1C1C1C]/20 hover:border-[#1C1C1C]'
            }`}
            title="Toggle Hand Skeleton Landmarks"
          >
            {settings.showLandmarks ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>

          {/* Dynamic Temporal Smoothing toggle */}
          <button
            id="smoothing-toggle-btn"
            onClick={() => onUpdateSettings({ temporalSmoothing: !settings.temporalSmoothing })}
            className={`p-1.5 border text-xs transition-colors ${
              settings.temporalSmoothing
                ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                : 'bg-[#F9F7F2] text-[#1C1C1C]/50 border-[#1C1C1C]/20 hover:border-[#1C1C1C]'
            }`}
            title={settings.temporalSmoothing ? 'Dynamic Temporal Smoothing: ON (1-Euro Adaptive Filter)' : 'Dynamic Temporal Smoothing: OFF (Raw Video Stream)'}
          >
            <Waves className="h-3.5 w-3.5" />
          </button>

          {/* FPS Badge */}
          {settings.fpsDisplay && (
            <div className="bg-[#F9F7F2] border border-[#1C1C1C]/20 px-2 py-1 text-[10px] font-mono text-[#1C1C1C] flex items-center gap-1">
              <Activity className="h-3 w-3 text-[#8B4513]" />
              <span>{fps} FPS</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Video & Tracking Stage */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#1C1C1C] flex items-center justify-center min-h-[300px] md:min-h-[380px]">
        {/* Hidden or Active Video Element */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-200 ${
            settings.mirrorCamera ? 'scale-x-[-1]' : ''
          } ${!isCameraActive || cameraError ? 'opacity-0' : 'opacity-100'}`}
        />

        {/* Real-time Hand Landmark Rendering Canvas */}
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className={`absolute inset-0 h-full w-full pointer-events-none z-10 ${
            settings.mirrorCamera ? 'scale-x-[-1]' : ''
          }`}
        />

        {/* State 1: Camera Permission Denied or Error */}
        {cameraError && (
          <div className="relative z-20 flex flex-col items-center justify-center p-5 text-center max-w-lg bg-[#F9F7F2] border border-[#1C1C1C] m-3 shadow-xl max-h-[92%] overflow-y-auto">
            <div className="p-2.5 border border-[#8B4513]/30 text-[#8B4513] mb-2.5 bg-[#EFECE6]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <span className="text-[9px] font-mono uppercase font-bold tracking-widest text-[#8B4513] block mb-0.5">
              SECURITY & PERMISSIONS
            </span>
            <h3 className="text-base font-bold italic font-serif text-[#1C1C1C] mb-1">Camera Access Restricted</h3>
            <p className="text-xs text-[#1C1C1C]/80 mb-3 leading-relaxed max-w-sm">
              {cameraError}
            </p>

            {/* Quick Actions Row */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
              <button
                id="retry-camera-btn"
                onClick={onRetryCamera}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1C1C1C] hover:bg-[#8B4513] text-[#F9F7F2] text-xs font-mono font-bold uppercase tracking-wider transition-all"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Camera
              </button>

              {onOpenSimulator && (
                <button
                  id="error-open-simulator-btn"
                  onClick={onOpenSimulator}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#EFECE6] hover:bg-[#E5E1D8] border border-[#1C1C1C] text-[#1C1C1C] text-xs font-mono font-bold uppercase tracking-wider transition-all"
                >
                  <Play className="h-3.5 w-3.5 text-[#8B4513]" />
                  Virtual Simulator
                </button>
              )}

              {onOpenShortcuts && (
                <button
                  id="error-open-shortcuts-btn"
                  onClick={onOpenShortcuts}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#EFECE6] hover:bg-[#E5E1D8] border border-[#1C1C1C]/30 text-[#1C1C1C] text-xs font-mono font-bold uppercase tracking-wider transition-all"
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  Keys
                </button>
              )}
            </div>

            {/* Step-by-Step Resolution Toggle / Guidance */}
            <div className="w-full text-left bg-[#EFECE6] border border-[#1C1C1C]/20 p-3 text-xs space-y-2 mt-1">
              <div className="flex items-center justify-between font-mono font-bold text-[10px] text-[#8B4513] uppercase border-b border-[#1C1C1C]/15 pb-1">
                <span className="flex items-center gap-1">
                  <HelpCircle className="h-3.5 w-3.5" />
                  Troubleshooting Resolution:
                </span>
              </div>
              <ul className="list-decimal list-inside space-y-1 text-[11px] font-serif text-[#1C1C1C]/85">
                <li>
                  <strong>Browser Permissions:</strong> Click the lock/camera icon in your address bar and toggle <em>Camera</em> to <strong>Allow</strong>.
                </li>
                <li>
                  <strong>System OS Permissions:</strong> In Mac (<em>System Settings &gt; Privacy &gt; Camera</em>) or Windows (<em>Settings &gt; Camera Privacy</em>), verify camera access is enabled for your browser.
                </li>
                <li>
                  <strong>Simulation Playground:</strong> Click <em>Virtual Simulator</em> above to test all gestures, slides, media player, and air-mouse without camera hardware.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* State 2: Camera Inactive / Disabled */}
        {!isCameraActive && !cameraError && !isLoadingAI && (
          <div className="relative z-20 flex flex-col items-center justify-center p-8 text-center max-w-sm bg-[#F9F7F2] border border-[#1C1C1C] m-4 shadow-sm">
            <div className="p-3.5 bg-[#E5E1D8] border border-[#1C1C1C]/30 text-[#8B4513] mb-3">
              <CameraOff className="h-7 w-7" />
            </div>
            <h3 className="text-lg font-serif font-bold italic text-[#1C1C1C] mb-1">Optical Stream Offline</h3>
            <p className="text-xs text-[#1C1C1C]/70 mb-5 leading-relaxed">
              Camera access enables local on-device computer vision for gesture navigation and spatial manipulation.
            </p>
            <button
              id="enable-camera-btn"
              onClick={onToggleCamera}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#1C1C1C] hover:bg-[#8B4513] text-[#F9F7F2] text-xs font-bold uppercase tracking-wider active:scale-98 transition-all"
            >
              <Camera className="h-4 w-4" />
              Initialize Camera
            </button>
          </div>
        )}

        {/* State 3: Initializing AI Model / MediaPipe */}
        {isLoadingAI && (
          <div className="relative z-20 flex flex-col items-center justify-center p-6 text-center bg-[#F9F7F2] border border-[#1C1C1C] m-4">
            <div className="relative flex h-10 w-10 items-center justify-center mb-3">
              <div className="absolute inset-0 border-2 border-[#8B4513] border-t-transparent animate-spin" />
              <Sparkles className="h-4 w-4 text-[#8B4513]" />
            </div>
            <h4 className="text-sm font-serif font-bold italic text-[#1C1C1C]">Loading Vision Pipeline...</h4>
            <p className="text-xs text-[#1C1C1C]/60 mt-1 font-mono">WASM Hand Landmarker v2</p>
          </div>
        )}

        {/* State 4: Camera Active but No Hand Detected prompt */}
        {isCameraActive && !cameraError && !isLoadingAI && !hasHands && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-[#F9F7F2] px-4 py-2 border border-[#1C1C1C] text-xs text-[#1C1C1C] flex items-center gap-2.5 shadow-md animate-fade-in">
            <Hand className="h-4 w-4 text-[#8B4513]" />
            <span className="font-medium tracking-wide uppercase text-[11px]">Position Hand Within Frame</span>
          </div>
        )}

        {/* HUD Live Overlay in Bottom Corner */}
        {isCameraActive && hasHands && (
          <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
            {/* Detected Gesture Badge */}
            <div className="bg-[#F9F7F2] px-3.5 py-2 border border-[#1C1C1C] shadow-md flex items-center gap-3">
              <div>
                <span className="text-[9px] uppercase font-mono tracking-widest text-[#1C1C1C]/60 block">
                  ACTIVE POSE
                </span>
                <span className="text-xs font-serif font-bold italic text-[#8B4513]">
                  {gestureResult?.gesture !== 'NONE'
                    ? gestureResult?.gesture?.replace(/_/g, ' ')
                    : 'Awaiting Gesture...'}
                </span>
              </div>

              {settings.showConfidence && gestureResult && (
                <div className="border-l border-[#1C1C1C]/20 pl-3">
                  <span className="text-[9px] uppercase font-mono tracking-widest text-[#1C1C1C]/60 block">
                    CONFIDENCE
                  </span>
                  <span
                    className={`text-xs font-mono font-bold ${
                      gestureResult.confidence >= 0.85
                        ? 'text-[#8B4513]'
                        : 'text-[#1C1C1C]'
                    }`}
                  >
                    {Math.round(gestureResult.confidence * 100)}%
                  </span>
                </div>
              )}

              <div className="border-l border-[#1C1C1C]/20 pl-3">
                <span className="text-[9px] uppercase font-mono tracking-widest text-[#1C1C1C]/60 block">
                  STATUS
                </span>
                <span
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    isStable ? 'text-[#8B4513]' : 'text-[#1C1C1C]/70'
                  }`}
                >
                  {isStable ? 'Stable' : 'Calibrating'}
                </span>
              </div>
            </div>

            {/* Hand count pill */}
            <div className="bg-[#F9F7F2] px-3 py-1.5 border border-[#1C1C1C] text-[10px] font-mono uppercase tracking-wider text-[#1C1C1C]">
              {detectedHands.length === 1
                ? `${detectedHands[0].handedness} Hand`
                : `${detectedHands.length} Hands`}
            </div>
          </div>
        )}
      </div>

      {/* Footer Privacy Banner */}
      <div className="relative z-20 flex items-center justify-between border-t border-[#1C1C1C]/15 bg-[#E5E1D8] px-4 py-2 text-[11px] text-[#1C1C1C]/70">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8B4513]" />
          <span>Local On-Device Inference (Zero Media Transmitted)</span>
        </div>

        <button
          id="camera-stop-quick-btn"
          onClick={onToggleCamera}
          className="text-xs uppercase tracking-wider font-semibold text-[#8B4513] hover:underline"
        >
          {isCameraActive ? 'Halt Feed' : 'Start Feed'}
        </button>
      </div>
    </div>
  );
};

