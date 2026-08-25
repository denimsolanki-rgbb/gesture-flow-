import React from 'react';
import {
  Sparkles,
  Camera,
  CameraOff,
  Sliders,
  Settings,
  HelpCircle,
  BookOpen,
  GraduationCap,
  Target,
  Power,
  AlertOctagon,
  Shield,
  Activity,
  Layers,
  Keyboard,
  Sun,
  Moon,
} from 'lucide-react';
import { ControlMode } from '../types';

interface HeaderProps {
  isGestureControlActive: boolean;
  onToggleGestureControl: () => void;
  isCameraActive: boolean;
  onToggleCamera: () => void;
  activeMode: ControlMode;
  onModeChange: (mode: ControlMode) => void;
  onOpenSettings: () => void;
  onOpenCalibration: () => void;
  onOpenTraining: () => void;
  onOpenGuide: () => void;
  onOpenShortcuts: () => void;
  onEmergencyStop: () => void;
  isEmergencyStopped: boolean;
  fps: number;
  theme: 'dark' | 'light' | 'system';
  onToggleTheme: () => void;
  onOpenDebug: () => void;
  debugMode: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  isGestureControlActive,
  onToggleGestureControl,
  isCameraActive,
  onToggleCamera,
  activeMode,
  onModeChange,
  onOpenSettings,
  onOpenCalibration,
  onOpenTraining,
  onOpenGuide,
  onOpenShortcuts,
  onEmergencyStop,
  isEmergencyStopped,
  fps,
  theme,
  onToggleTheme,
  onOpenDebug,
  debugMode,
}) => {
  return (
    <header
      id="app-header"
      className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl px-4 lg:px-8 py-3.5 transition-all"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Logo and Brand Name */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 shadow-lg shadow-cyan-500/25">
            <Sparkles className="h-5 w-5 text-white animate-pulse" />
            <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 opacity-30 blur-sm" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
                GestureFlow
                <span className="text-[10px] uppercase font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  AI Vision
                </span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Control your digital world with your hands
            </p>
          </div>
        </div>

        {/* Center: Live Status Indicator */}
        <div className="hidden md:flex items-center gap-3 bg-slate-900/90 px-3.5 py-1.5 rounded-full border border-slate-800 shadow-inner">
          <div className="flex items-center gap-2">
            <span
              className={`relative flex h-2.5 w-2.5 rounded-full ${
                isEmergencyStopped
                  ? 'bg-rose-500'
                  : isGestureControlActive && isCameraActive
                  ? 'bg-emerald-400'
                  : 'bg-amber-400'
              }`}
            >
              {(isGestureControlActive && isCameraActive && !isEmergencyStopped) && (
                <span className="absolute -inset-1 rounded-full bg-emerald-400/40 animate-ping" />
              )}
            </span>

            <span className="text-xs font-semibold tracking-wide text-slate-200">
              {isEmergencyStopped
                ? 'EMERGENCY STOPPED'
                : isGestureControlActive && isCameraActive
                ? '● Gesture Control Active'
                : isCameraActive
                ? '○ Gesture Control Paused'
                : '○ Camera Offline'}
            </span>
          </div>

          <span className="text-slate-600">|</span>

          {/* Mode Selector */}
          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            <select
              id="header-mode-select"
              value={activeMode}
              onChange={(e) => onModeChange(e.target.value as ControlMode)}
              className="bg-transparent text-xs font-semibold text-cyan-300 focus:outline-none cursor-pointer pr-1"
            >
              <option value="NAVIGATION" className="bg-slate-900 text-slate-100">Navigation Mode</option>
              <option value="MEDIA" className="bg-slate-900 text-slate-100">Media Mode</option>
              <option value="PRESENTATION" className="bg-slate-900 text-slate-100">Presentation Mode</option>
              <option value="VIRTUAL_MOUSE" className="bg-slate-900 text-slate-100">Virtual Mouse</option>
              <option value="CUSTOM" className="bg-slate-900 text-slate-100">Custom Mode</option>
            </select>
          </div>

          {fps > 0 && (
            <>
              <span className="text-slate-600">|</span>
              <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                <Activity className="h-3 w-3 text-cyan-400" />
                {fps} FPS
              </span>
            </>
          )}
        </div>

        {/* Right Action Tools */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Gesture Toggle Button */}
          <button
            id="toggle-gesture-btn"
            onClick={onToggleGestureControl}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              isGestureControlActive
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
            title="Toggle Gesture Recognition (Hotkey: G)"
          >
            <Power className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Gesture:</span>
            <span>{isGestureControlActive ? 'ON' : 'OFF'}</span>
          </button>

          {/* Camera Toggle */}
          <button
            id="toggle-camera-btn"
            onClick={onToggleCamera}
            className={`p-2 rounded-xl border text-xs font-medium transition-all ${
              isCameraActive
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/20'
                : 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
            }`}
            title="Toggle Camera (Hotkey: C)"
          >
            {isCameraActive ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
          </button>

          {/* Emergency Stop Button */}
          <button
            id="emergency-stop-btn"
            onClick={onEmergencyStop}
            className={`p-2 rounded-xl border text-xs font-medium transition-all ${
              isEmergencyStopped
                ? 'bg-rose-600 text-white border-rose-500 shadow-lg shadow-rose-600/30 animate-bounce'
                : 'bg-slate-900 text-rose-400 border-slate-800 hover:bg-rose-950/40 hover:border-rose-800'
            }`}
            title="Emergency Stop (Gesture: Two Fists)"
          >
            <AlertOctagon className="h-4 w-4" />
          </button>

          {/* Training Mode */}
          <button
            id="open-training-btn"
            onClick={onOpenTraining}
            className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 text-xs font-medium transition-all"
            title="Interactive Gesture Training Dojo"
          >
            <GraduationCap className="h-3.5 w-3.5 text-amber-400" />
            <span>Practice</span>
          </button>

          {/* Calibration */}
          <button
            id="open-calibration-btn"
            onClick={onOpenCalibration}
            className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 text-xs font-medium transition-all"
            title="Calibrate Hand Sensitivity"
          >
            <Target className="h-3.5 w-3.5 text-cyan-400" />
            <span>Calibrate</span>
          </button>

          {/* Gesture Guide */}
          <button
            id="open-guide-btn"
            onClick={onOpenGuide}
            className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700 transition-colors"
            title="Gesture Reference Guide"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          {/* Keyboard Shortcuts */}
          <button
            id="open-shortcuts-btn"
            onClick={onOpenShortcuts}
            className="hidden sm:flex p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white border border-slate-800 hover:border-slate-700 transition-colors"
            title="Keyboard Shortcuts"
          >
            <Keyboard className="h-4 w-4" />
          </button>

          {/* Settings Button */}
          <button
            id="open-settings-btn"
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-slate-900 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-colors"
            title="Settings (Hotkey: S)"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
