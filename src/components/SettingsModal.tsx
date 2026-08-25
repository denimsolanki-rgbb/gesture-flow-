import React, { useState } from 'react';
import {
  X,
  Sliders,
  Camera,
  Layers,
  Volume2,
  Eye,
  Shield,
  RotateCcw,
  Sparkles,
  Check,
  MousePointer,
  HelpCircle,
  Activity,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AppSettings,
  GestureMappingConfig,
  ControlMode,
  GestureType,
  ActionType,
  SensitivityLevel,
} from '../types';
import { GESTURE_METAS, ACTION_METAS, DEFAULT_GESTURE_MAPPINGS, DEFAULT_SETTINGS } from '../utils/constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  mappings: GestureMappingConfig;
  onUpdateMappings: (newMappings: GestureMappingConfig) => void;
  onResetSettings: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  mappings,
  onUpdateMappings,
  onResetSettings,
}) => {
  const [activeTab, setActiveTab] = useState<'mappings' | 'camera' | 'recognition' | 'interface' | 'privacy'>('mappings');
  const [selectedMode, setSelectedMode] = useState<ControlMode>('NAVIGATION');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  if (!isOpen) return null;

  const handleMappingChange = (gesture: GestureType, action: ActionType) => {
    const updated = {
      ...mappings,
      [selectedMode]: {
        ...mappings[selectedMode],
        [gesture]: action,
      },
    };
    onUpdateMappings(updated);
  };

  return (
    <div
      id="settings-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1C1C]/75 p-4 backdrop-blur-sm animate-fade-in"
    >
      <div
        id="settings-modal"
        className="relative flex h-[90vh] max-h-[750px] w-full max-w-4xl flex-col overflow-hidden border border-[#1C1C1C] bg-[#F9F7F2] text-[#1C1C1C] shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#1C1C1C]/20 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#EFECE6] border border-[#1C1C1C]/20 text-[#8B4513]">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-mono uppercase font-bold tracking-widest text-[#8B4513] block">
                SYSTEM CONFIGURATION
              </span>
              <h2 className="text-lg font-serif font-bold text-[#1C1C1C]">Gesture Engine Preferences</h2>
            </div>
          </div>

          <button
            id="close-settings-btn"
            onClick={onClose}
            className="p-2 text-[#1C1C1C]/60 hover:text-[#1C1C1C] hover:bg-[#EFECE6] border border-transparent hover:border-[#1C1C1C]/20 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-[#1C1C1C]/15 bg-[#EFECE6]/50 px-6 overflow-x-auto">
          {[
            { id: 'mappings', label: 'Gesture Mapping', icon: Layers },
            { id: 'recognition', label: 'Recognition & Tuning', icon: Sliders },
            { id: 'camera', label: 'Camera & Vision', icon: Camera },
            { id: 'interface', label: 'Theme & Audio', icon: Volume2 },
            { id: 'privacy', label: 'Privacy & Storage', icon: Shield },
          ].map((tab) => {
            const IconC = tab.icon;
            return (
              <button
                key={tab.id}
                id={`settings-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-[11px] font-mono uppercase font-bold whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-[#8B4513] text-[#8B4513] bg-[#F9F7F2]'
                    : 'border-transparent text-[#1C1C1C]/60 hover:text-[#1C1C1C]'
                }`}
              >
                <IconC className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: GESTURE MAPPINGS */}
          {activeTab === 'mappings' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EFECE6] p-3.5 border border-[#1C1C1C]/20">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-serif font-bold text-[#1C1C1C]">Active Mode:</span>
                  <select
                    id="settings-mapping-mode-select"
                    value={selectedMode}
                    onChange={(e) => setSelectedMode(e.target.value as ControlMode)}
                    className="bg-[#F9F7F2] border border-[#1C1C1C]/30 text-xs font-mono font-bold text-[#8B4513] px-3 py-1.5 focus:outline-none focus:border-[#8B4513]"
                  >
                    <option value="NAVIGATION">Navigation Mode</option>
                    <option value="MEDIA">Media Mode</option>
                    <option value="PRESENTATION">Presentation Mode</option>
                    <option value="VIRTUAL_MOUSE">Virtual Mouse Mode</option>
                    <option value="CUSTOM">Custom Mode</option>
                  </select>
                </div>

                <button
                  id="reset-mode-mappings-btn"
                  onClick={() => {
                    const updated = {
                      ...mappings,
                      [selectedMode]: { ...DEFAULT_GESTURE_MAPPINGS[selectedMode] },
                    };
                    onUpdateMappings(updated);
                  }}
                  className="flex items-center gap-1.5 text-xs font-mono uppercase text-[#1C1C1C]/70 hover:text-[#8B4513] transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset {selectedMode} Defaults
                </button>
              </div>

              {/* Table of Gestures to Actions */}
              <div className="border border-[#1C1C1C]/20 bg-[#F9F7F2] overflow-hidden">
                <div className="grid grid-cols-12 bg-[#EFECE6] px-4 py-2.5 text-[10px] font-mono font-bold text-[#1C1C1C]/70 uppercase tracking-widest border-b border-[#1C1C1C]/15">
                  <div className="col-span-6">Gesture Vector</div>
                  <div className="col-span-6">Assigned System Binding</div>
                </div>

                <div className="divide-y divide-[#1C1C1C]/10 max-h-96 overflow-y-auto">
                  {GESTURE_METAS.map((g) => {
                    const currentAssigned = mappings[selectedMode]?.[g.type] || 'NONE';
                    return (
                      <div key={g.type} className="grid grid-cols-12 items-center px-4 py-2.5 hover:bg-[#EFECE6]/50 transition-colors">
                        <div className="col-span-6 flex items-center gap-2.5">
                          <span className="text-xl flex-shrink-0">{g.emoji}</span>
                          <div>
                            <span className="text-xs font-serif font-bold text-[#1C1C1C]">{g.label}</span>
                            <p className="text-[11px] font-serif italic text-[#1C1C1C]/60 line-clamp-1">{g.description}</p>
                          </div>
                        </div>

                        <div className="col-span-6">
                          <select
                            id={`mapping-select-${g.type}`}
                            value={currentAssigned}
                            onChange={(e) => handleMappingChange(g.type, e.target.value as ActionType)}
                            className="w-full bg-[#F9F7F2] border border-[#1C1C1C]/30 text-xs font-mono text-[#1C1C1C] px-3 py-1.5 focus:outline-none focus:border-[#8B4513]"
                          >
                            {ACTION_METAS.map((a) => (
                              <option key={a.type} value={a.type}>
                                {a.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: RECOGNITION TUNING */}
          {activeTab === 'recognition' && (
            <div className="space-y-5">
              {/* Sensitivity Levels */}
              <div className="p-4 bg-[#EFECE6] border border-[#1C1C1C]/20 space-y-2">
                <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#8B4513] block">
                  Gesture Sensitivity
                </label>
                <div className="grid grid-cols-3 gap-3 pt-1">
                  {(['LOW', 'MEDIUM', 'HIGH'] as SensitivityLevel[]).map((level) => (
                    <button
                      key={level}
                      onClick={() => onUpdateSettings({ sensitivity: level })}
                      className={`p-3 border text-xs font-mono font-bold uppercase transition-all text-center ${
                        settings.sensitivity === level
                          ? 'bg-[#1C1C1C] border-[#1C1C1C] text-[#F9F7F2] shadow-sm'
                          : 'bg-[#F9F7F2] border-[#1C1C1C]/20 text-[#1C1C1C] hover:bg-[#E5E1D8]'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
                <p className="text-xs font-serif italic text-[#1C1C1C]/70">
                  Higher sensitivity triggers gestures faster with lower stability requirements.
                </p>
              </div>

              {/* Confidence Threshold */}
              <div className="p-4 bg-[#EFECE6] border border-[#1C1C1C]/20 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#8B4513]">
                    Confidence Threshold
                  </label>
                  <span className="text-xs font-mono font-bold text-[#1C1C1C]">
                    {Math.round(settings.confidenceThreshold * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.55"
                  max="0.95"
                  step="0.05"
                  value={settings.confidenceThreshold}
                  onChange={(e) => onUpdateSettings({ confidenceThreshold: Number(e.target.value) })}
                  className="w-full h-1.5 bg-[#E5E1D8] appearance-none cursor-pointer accent-[#8B4513]"
                />
                <div className="flex justify-between text-[10px] font-mono text-[#1C1C1C]/60 uppercase">
                  <span>55% (Permissive)</span>
                  <span>75% (Standard)</span>
                  <span>95% (Strict)</span>
                </div>
              </div>

              {/* Cooldown Duration */}
              <div className="p-4 bg-[#EFECE6] border border-[#1C1C1C]/20 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#8B4513]">
                    Gesture Cooldown & Debounce
                  </label>
                  <span className="text-xs font-mono font-bold text-[#1C1C1C]">
                    {settings.cooldownMs} ms
                  </span>
                </div>
                <input
                  type="range"
                  min="300"
                  max="1500"
                  step="50"
                  value={settings.cooldownMs}
                  onChange={(e) => onUpdateSettings({ cooldownMs: Number(e.target.value) })}
                  className="w-full h-1.5 bg-[#E5E1D8] appearance-none cursor-pointer accent-[#8B4513]"
                />
                <p className="text-xs font-serif italic text-[#1C1C1C]/70">
                  Prevents repeated rapid triggers when holding a gesture.
                </p>
              </div>

              {/* Stability Threshold */}
              <div className="p-4 bg-[#EFECE6] border border-[#1C1C1C]/20 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#8B4513]">
                    Gesture Stability Hold Time
                  </label>
                  <span className="text-xs font-mono font-bold text-[#1C1C1C]">
                    {settings.stabilityThresholdMs} ms
                  </span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="600"
                  step="25"
                  value={settings.stabilityThresholdMs}
                  onChange={(e) => onUpdateSettings({ stabilityThresholdMs: Number(e.target.value) })}
                  className="w-full h-1.5 bg-[#E5E1D8] appearance-none cursor-pointer accent-[#8B4513]"
                />
                <p className="text-xs font-serif italic text-[#1C1C1C]/70">
                  Duration hand pose must remain static before registering execution.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: CAMERA & VISION */}
          {activeTab === 'camera' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#EFECE6] border border-[#1C1C1C]/20 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-serif font-bold text-[#1C1C1C]">Mirror Camera Preview</h4>
                    <p className="text-xs font-serif italic text-[#1C1C1C]/70">Inverts horizontal video feed for natural mirror movement</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ mirrorCamera: !settings.mirrorCamera })}
                    className={`px-3 py-1 text-xs font-mono font-bold uppercase border transition-colors ${
                      settings.mirrorCamera
                        ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                        : 'bg-[#F9F7F2] text-[#1C1C1C]/70 border-[#1C1C1C]/20'
                    }`}
                  >
                    {settings.mirrorCamera ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>

                <div className="border-t border-[#1C1C1C]/15 pt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-serif font-bold text-[#1C1C1C]">Show Hand Skeleton Landmarks</h4>
                    <p className="text-xs font-serif italic text-[#1C1C1C]/70">Renders 21-point coordinate skeleton mesh over detected hands</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ showLandmarks: !settings.showLandmarks })}
                    className={`px-3 py-1 text-xs font-mono font-bold uppercase border transition-colors ${
                      settings.showLandmarks
                        ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                        : 'bg-[#F9F7F2] text-[#1C1C1C]/70 border-[#1C1C1C]/20'
                    }`}
                  >
                    {settings.showLandmarks ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>

                <div className="border-t border-[#1C1C1C]/15 pt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-serif font-bold text-[#1C1C1C]">Dynamic Temporal Smoothing (1-Euro)</h4>
                      <p className="text-xs font-serif italic text-[#1C1C1C]/70">
                        Adaptive velocity-aware temporal filtering to eliminate micro-jitter and skeleton flickering
                      </p>
                    </div>
                    <button
                      onClick={() => onUpdateSettings({ temporalSmoothing: !settings.temporalSmoothing })}
                      className={`px-3 py-1 text-xs font-mono font-bold uppercase border transition-colors ${
                        settings.temporalSmoothing
                          ? 'bg-[#8B4513] text-[#F9F7F2] border-[#8B4513]'
                          : 'bg-[#F9F7F2] text-[#1C1C1C]/70 border-[#1C1C1C]/20'
                      }`}
                    >
                      {settings.temporalSmoothing ? 'ACTIVE' : 'RAW FEED'}
                    </button>
                  </div>

                  {settings.temporalSmoothing && (
                    <div className="pt-2 pl-3 border-l-2 border-[#8B4513] space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-[#1C1C1C]/80">Filter Dynamic Responsiveness</span>
                        <span className="font-bold text-[#8B4513]">{Math.round(settings.smoothingResponsiveness * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1.0"
                        step="0.05"
                        value={settings.smoothingResponsiveness}
                        onChange={(e) => onUpdateSettings({ smoothingResponsiveness: Number(e.target.value) })}
                        className="w-full h-1.5 bg-[#E5E1D8] appearance-none cursor-pointer accent-[#8B4513]"
                      />
                      <div className="flex justify-between text-[9px] font-mono text-[#1C1C1C]/60 uppercase">
                        <span>Maximum Stability</span>
                        <span>Balanced (Recommended)</span>
                        <span>Ultra-High Velocity</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-[#1C1C1C]/15 pt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-serif font-bold text-[#1C1C1C]">Enable Two-Hand Bimanual Gestures</h4>
                    <p className="text-xs font-serif italic text-[#1C1C1C]/70">Recognizes simultaneous double palms, double fists, and wrist distance zoom</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ enableTwoHand: !settings.enableTwoHand })}
                    className={`px-3 py-1 text-xs font-mono font-bold uppercase border transition-colors ${
                      settings.enableTwoHand
                        ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                        : 'bg-[#F9F7F2] text-[#1C1C1C]/70 border-[#1C1C1C]/20'
                    }`}
                  >
                    {settings.enableTwoHand ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>

                <div className="border-t border-[#1C1C1C]/15 pt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-serif font-bold text-[#1C1C1C]">Processing Delegation Mode</h4>
                    <p className="text-xs font-serif italic text-[#1C1C1C]/70">Balances inference FPS and resolution</p>
                  </div>
                  <select
                    value={settings.processingQuality}
                    onChange={(e) => onUpdateSettings({ processingQuality: e.target.value as 'low' | 'medium' | 'high' })}
                    className="bg-[#F9F7F2] border border-[#1C1C1C]/30 text-xs font-mono text-[#1C1C1C] px-2.5 py-1"
                  >
                    <option value="high">High Precision (60 FPS)</option>
                    <option value="medium">Balanced Standard</option>
                    <option value="low">Battery Conserving</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: INTERFACE & THEME */}
          {activeTab === 'interface' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#EFECE6] border border-[#1C1C1C]/20 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-serif font-bold text-[#1C1C1C]">Web Audio Acoustic Feedback</h4>
                    <p className="text-xs font-serif italic text-[#1C1C1C]/70">Synthesizes tactile chimes upon gesture actuation</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ soundFeedback: !settings.soundFeedback })}
                    className={`px-3 py-1 text-xs font-mono font-bold uppercase border transition-colors ${
                      settings.soundFeedback
                        ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                        : 'bg-[#F9F7F2] text-[#1C1C1C]/70 border-[#1C1C1C]/20'
                    }`}
                  >
                    {settings.soundFeedback ? 'ON' : 'MUTED'}
                  </button>
                </div>

                <div className="border-t border-[#1C1C1C]/15 pt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-serif font-bold text-[#1C1C1C]">Floating Toast Dispatch Notification</h4>
                    <p className="text-xs font-serif italic text-[#1C1C1C]/70">Displays bottom-right HUD confirmation badge</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ actionNotification: !settings.actionNotification })}
                    className={`px-3 py-1 text-xs font-mono font-bold uppercase border transition-colors ${
                      settings.actionNotification
                        ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                        : 'bg-[#F9F7F2] text-[#1C1C1C]/70 border-[#1C1C1C]/20'
                    }`}
                  >
                    {settings.actionNotification ? 'SHOW' : 'HIDE'}
                  </button>
                </div>

                <div className="border-t border-[#1C1C1C]/15 pt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-serif font-bold text-[#1C1C1C]">Reduced Motion Mode</h4>
                    <p className="text-xs font-serif italic text-[#1C1C1C]/70">Disables non-essential motion transitions</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
                    className={`px-3 py-1 text-xs font-mono font-bold uppercase border transition-colors ${
                      settings.reducedMotion
                        ? 'bg-[#1C1C1C] text-[#F9F7F2] border-[#1C1C1C]'
                        : 'bg-[#F9F7F2] text-[#1C1C1C]/70 border-[#1C1C1C]/20'
                    }`}
                  >
                    {settings.reducedMotion ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PRIVACY & STORAGE */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="p-4 bg-[#EFECE6] border border-[#1C1C1C]/20 space-y-3">
                <div className="flex items-center gap-2 text-[#8B4513]">
                  <Shield className="h-5 w-5" />
                  <h4 className="text-sm font-serif font-bold text-[#1C1C1C]">Privacy & Data Integrity Guarantee</h4>
                </div>
                <p className="text-xs font-serif italic text-[#1C1C1C]/80 leading-relaxed">
                  GestureFlow executes all machine-learning inference directly in your browser client via WebAssembly.
                  Video streams and individual optical frames are <strong>never recorded, stored, or transmitted</strong> over network connections.
                </p>
                <p className="text-xs font-serif text-[#1C1C1C]/70 leading-relaxed">
                  Your custom mappings and sensitivity configurations are stored strictly within your browser's private LocalStorage.
                </p>
              </div>

              {/* Reset All Settings Button */}
              <div className="p-4 bg-[#EFECE6] border border-[#1C1C1C]/20 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-serif font-bold text-[#1C1C1C]">Reset All Preferences & Bindings</h4>
                  <p className="text-xs font-serif italic text-[#1C1C1C]/60">Restore factory defaults and clear stored cache</p>
                </div>

                {showResetConfirm ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        onResetSettings();
                        setShowResetConfirm(false);
                      }}
                      className="px-3 py-1.5 bg-[#8B4513] hover:bg-[#1C1C1C] text-[#F9F7F2] text-xs font-mono font-bold uppercase transition-colors"
                    >
                      Confirm Wipe
                    </button>
                    <button
                      onClick={() => setShowResetConfirm(false)}
                      className="px-3 py-1.5 bg-[#E5E1D8] text-[#1C1C1C] text-xs font-mono uppercase"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    className="px-3.5 py-1.5 bg-[#F9F7F2] hover:bg-[#E5E1D8] border border-[#1C1C1C]/30 text-[#1C1C1C] text-xs font-mono uppercase font-bold transition-colors"
                  >
                    Reset Defaults
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end border-t border-[#1C1C1C]/20 px-6 py-3.5 bg-[#EFECE6]/40">
          <button
            id="done-settings-btn"
            onClick={onClose}
            className="flex items-center gap-2 px-6 py-2 bg-[#1C1C1C] hover:bg-[#8B4513] text-[#F9F7F2] text-xs font-mono uppercase font-bold tracking-wider shadow-md active:scale-95 transition-all"
          >
            <Check className="h-4 w-4" />
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

