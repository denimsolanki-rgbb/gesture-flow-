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
      className="sticky top-0 z-40 w-full border-b border-[#1C1C1C] bg-[#F9F7F2]/95 backdrop-blur-md transition-all font-sans"
    >
      {/* Top Editorial Masthead Metadata Line */}
      <div className="border-b border-[#1C1C1C]/10 px-4 lg:px-8 py-1.5 flex items-center justify-between text-[10px] tracking-[0.25em] uppercase text-[#1C1C1C]/60">
        <div className="flex items-center gap-2">
          <span>VOL. 01 / ISSUE 2026</span>
          <span className="opacity-40">•</span>
          <span className="hidden sm:inline">TOUCHLESS SPATIAL INTERACTION</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden md:inline font-mono">LATENCY: ~16MS</span>
          <span className="hidden md:inline opacity-40">•</span>
          <span>WASM ON-DEVICE VISION</span>
        </div>
      </div>

      {/* Main Masthead & Navigation Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 lg:px-8 py-3.5">
        {/* Brand Masthead */}
        <div className="flex items-center gap-4">
          <div className="h-10 w-10 border border-[#1C1C1C] bg-[#E5E1D8] flex items-center justify-center relative">
            <div className="absolute inset-1 border border-[#1C1C1C]/20" />
            <span className="text-xs font-mono font-bold text-[#8B4513]">GF</span>
          </div>

          <div>
            <div className="flex items-baseline gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold italic tracking-tight font-serif text-[#1C1C1C]">
                GestureFlow
              </h1>
              <span className="text-[9px] uppercase tracking-[0.2em] font-sans font-semibold text-[#8B4513] border-b border-[#8B4513]/40 pb-0.5">
                AI Vision
              </span>
            </div>
            <p className="text-[11px] text-[#1C1C1C]/60 hidden sm:block tracking-wide">
              An Architectural Hand-Tracking & Spatial Control Engine
            </p>
          </div>
        </div>

        {/* Center: Curated Status & Mode Strip */}
        <div className="hidden lg:flex items-center gap-3 bg-[#EFECE6] px-4 py-1.5 border border-[#1C1C1C]/15 shadow-sm">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isEmergencyStopped
                  ? 'bg-rose-600'
                  : isGestureControlActive && isCameraActive
                  ? 'bg-[#8B4513]'
                  : 'bg-[#1C1C1C]/40'
              }`}
            />
            <span className="text-xs font-medium uppercase tracking-wider text-[#1C1C1C]">
              {isEmergencyStopped
                ? 'EMERGENCY HALTED'
                : isGestureControlActive && isCameraActive
                ? 'CONTROL ACTIVE'
                : isCameraActive
                ? 'CONTROL PAUSED'
                : 'CAMERA OFFLINE'}
            </span>
          </div>

          <span className="text-[#1C1C1C]/20">|</span>

          {/* Mode Selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase tracking-widest text-[#1C1C1C]/60 font-semibold">MODE:</span>
            <select
              id="header-mode-select"
              value={activeMode}
              onChange={(e) => onModeChange(e.target.value as ControlMode)}
              className="bg-transparent text-xs font-bold text-[#8B4513] focus:outline-none cursor-pointer uppercase tracking-wider font-sans border-b border-[#8B4513]/40 pb-0.5"
            >
              <option value="NAVIGATION" className="bg-[#F9F7F2] text-[#1C1C1C]">Navigation</option>
              <option value="MEDIA" className="bg-[#F9F7F2] text-[#1C1C1C]">Media Suite</option>
              <option value="PRESENTATION" className="bg-[#F9F7F2] text-[#1C1C1C]">Presentation</option>
              <option value="VIRTUAL_MOUSE" className="bg-[#F9F7F2] text-[#1C1C1C]">Air Mouse</option>
              <option value="CUSTOM" className="bg-[#F9F7F2] text-[#1C1C1C]">Custom Bindings</option>
            </select>
          </div>

          {fps > 0 && (
            <>
              <span className="text-[#1C1C1C]/20">|</span>
              <span className="text-[10px] font-mono text-[#1C1C1C]/70">
                {fps} FPS
              </span>
            </>
          )}
        </div>

        {/* Right Editorial Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Gesture Toggle */}
          <button
            id="toggle-gesture-btn"
            onClick={onToggleGestureControl}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider border transition-all ${
              isGestureControlActive
                ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                : 'bg-transparent text-[#1C1C1C]/60 border-[#1C1C1C]/20 hover:border-[#1C1C1C] hover:text-[#1C1C1C]'
            }`}
            title="Toggle Gesture Recognition (Hotkey: G)"
          >
            <Power className="h-3 w-3" />
            <span className="hidden sm:inline">GESTURE:</span>
            <span>{isGestureControlActive ? 'ON' : 'OFF'}</span>
          </button>

          {/* Camera Toggle */}
          <button
            id="toggle-camera-btn"
            onClick={onToggleCamera}
            className={`p-2 border text-xs transition-all ${
              isCameraActive
                ? 'bg-[#8B4513] text-[#F9F7F2] border-[#8B4513]'
                : 'bg-transparent text-[#1C1C1C] border-[#1C1C1C]/30 hover:border-[#1C1C1C]'
            }`}
            title="Toggle Camera (Hotkey: C)"
          >
            {isCameraActive ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
          </button>

          {/* Emergency Stop */}
          <button
            id="emergency-stop-btn"
            onClick={onEmergencyStop}
            className={`p-2 border text-xs transition-all ${
              isEmergencyStopped
                ? 'bg-rose-700 text-white border-rose-700'
                : 'bg-transparent text-rose-800 border-rose-800/40 hover:bg-rose-50 hover:border-rose-800'
            }`}
            title="Emergency Stop (Gesture: Two Fists)"
          >
            <AlertOctagon className="h-4 w-4" />
          </button>

          {/* Training Practice */}
          <button
            id="open-training-btn"
            onClick={onOpenTraining}
            className="hidden md:flex items-center gap-1 px-3 py-1.5 bg-[#EFECE6] text-[#1C1C1C] hover:bg-[#E5E1D8] border border-[#1C1C1C]/20 text-xs font-semibold uppercase tracking-wider transition-all"
            title="Interactive Gesture Training Dojo"
          >
            <GraduationCap className="h-3.5 w-3.5 text-[#8B4513]" />
            <span>Practice</span>
          </button>

          {/* Calibration */}
          <button
            id="open-calibration-btn"
            onClick={onOpenCalibration}
            className="hidden md:flex items-center gap-1 px-3 py-1.5 bg-[#EFECE6] text-[#1C1C1C] hover:bg-[#E5E1D8] border border-[#1C1C1C]/20 text-xs font-semibold uppercase tracking-wider transition-all"
            title="Calibrate Hand Sensitivity"
          >
            <Target className="h-3.5 w-3.5 text-[#8B4513]" />
            <span>Calibrate</span>
          </button>

          {/* Gesture Guide */}
          <button
            id="open-guide-btn"
            onClick={onOpenGuide}
            className="p-2 bg-[#EFECE6] text-[#1C1C1C] hover:bg-[#E5E1D8] border border-[#1C1C1C]/20 transition-colors"
            title="Gesture Reference Guide"
          >
            <BookOpen className="h-4 w-4" />
          </button>

          {/* Keyboard Shortcuts */}
          <button
            id="open-shortcuts-btn"
            onClick={onOpenShortcuts}
            className="hidden sm:flex p-2 bg-[#EFECE6] text-[#1C1C1C] hover:bg-[#E5E1D8] border border-[#1C1C1C]/20 transition-colors"
            title="Keyboard Shortcuts"
          >
            <Keyboard className="h-4 w-4" />
          </button>

          {/* Settings */}
          <button
            id="open-settings-btn"
            onClick={onOpenSettings}
            className="p-2 bg-[#1C1C1C] text-[#F9F7F2] hover:bg-[#1C1C1C]/80 border border-[#1C1C1C] transition-colors"
            title="Settings (Hotkey: S)"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

