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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md animate-fade-in"
    >
      <div
        id="settings-modal"
        className="relative flex h-[90vh] max-h-[750px] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900/95 shadow-2xl backdrop-blur-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">GestureFlow Settings</h2>
              <p className="text-xs text-slate-400">Configure computer vision thresholds & custom gesture bindings</p>
            </div>
          </div>

          <button
            id="close-settings-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 px-6 overflow-x-auto">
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
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-cyan-400 text-cyan-400 bg-slate-900/40'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <IconC className="h-4 w-4" />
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
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/70 p-3 rounded-2xl border border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-300">Configuring Mode:</span>
                  <select
                    id="settings-mapping-mode-select"
                    value={selectedMode}
                    onChange={(e) => setSelectedMode(e.target.value as ControlMode)}
                    className="bg-slate-900 border border-slate-700 text-xs font-bold text-cyan-300 rounded-xl px-3 py-1.5 focus:outline-none focus:border-cyan-500"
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
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset {selectedMode} Defaults
                </button>
              </div>

              {/* Table of Gestures to Actions */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/40 overflow-hidden">
                <div className="grid grid-cols-12 bg-slate-900/90 px-4 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <div className="col-span-6">Gesture</div>
                  <div className="col-span-6">Assigned Action</div>
                </div>

                <div className="divide-y divide-slate-800/60 max-h-96 overflow-y-auto">
                  {GESTURE_METAS.map((g) => {
                    const currentAssigned = mappings[selectedMode]?.[g.type] || 'NONE';
                    return (
                      <div key={g.type} className="grid grid-cols-12 items-center px-4 py-2.5 hover:bg-slate-900/40 transition-colors">
                        <div className="col-span-6 flex items-center gap-2.5">
                          <span className="text-xl flex-shrink-0">{g.emoji}</span>
                          <div>
                            <span className="text-xs font-bold text-slate-200">{g.label}</span>
                            <p className="text-[11px] text-slate-400 line-clamp-1">{g.description}</p>
                          </div>
                        </div>

                        <div className="col-span-6">
                          <select
                            id={`mapping-select-${g.type}`}
                            value={currentAssigned}
                            onChange={(e) => handleMappingChange(g.type, e.target.value as ActionType)}
                            className="w-full bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none focus:border-cyan-500"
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
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Gesture Sensitivity
                </label>
                <div className="grid grid-cols-3 gap-3 pt-1">
                  {(['LOW', 'MEDIUM', 'HIGH'] as SensitivityLevel[]).map((level) => (
                    <button
                      key={level}
                      onClick={() => onUpdateSettings({ sensitivity: level })}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all text-center ${
                        settings.sensitivity === level
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 shadow-md shadow-cyan-500/10'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400">
                  Higher sensitivity triggers gestures faster with lower stability requirements.
                </p>
              </div>

              {/* Confidence Threshold */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Confidence Threshold
                  </label>
                  <span className="text-xs font-mono font-bold text-cyan-400">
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
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>55% (Permissive)</span>
                  <span>75% (Recommended)</span>
                  <span>95% (Strict)</span>
                </div>
              </div>

              {/* Cooldown Duration */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Gesture Cooldown & Debounce
                  </label>
                  <span className="text-xs font-mono font-bold text-cyan-400">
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
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <p className="text-[11px] text-slate-400">
                  Prevents repeated rapid triggers when holding a gesture.
                </p>
              </div>

              {/* Stability Threshold */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Gesture Stability Hold Time
                  </label>
                  <span className="text-xs font-mono font-bold text-cyan-400">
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
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <p className="text-[11px] text-slate-400">
                  Time hand must remain in steady pose before triggering action.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: CAMERA & VISION */}
          {activeTab === 'camera' && (
            <div className="space-y-4">
              {/* Toggle Items */}
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Mirror Camera Preview</h4>
                    <p className="text-[11px] text-slate-400">Inverts horizontal video feed for natural mirror movement</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ mirrorCamera: !settings.mirrorCamera })}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                      settings.mirrorCamera
                        ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    {settings.mirrorCamera ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>

                <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Show Hand Skeleton Landmarks</h4>
                    <p className="text-[11px] text-slate-400">Renders 21-point glowing coordinate mesh over detected hands</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ showLandmarks: !settings.showLandmarks })}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                      settings.showLandmarks
                        ? 'bg-purple-500/20 text-purple-400 border-purple-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    {settings.showLandmarks ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>

                <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Enable Two-Hand Bimanual Gestures</h4>
                    <p className="text-[11px] text-slate-400">Recognizes simultaneous double palms, double fists, and wrist distance zoom</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ enableTwoHand: !settings.enableTwoHand })}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                      settings.enableTwoHand
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    {settings.enableTwoHand ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>

                <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Processing Quality / Delegation</h4>
                    <p className="text-[11px] text-slate-400">Balances inference FPS and resolution on lower-powered devices</p>
                  </div>
                  <select
                    value={settings.processingQuality}
                    onChange={(e) => onUpdateSettings({ processingQuality: e.target.value as 'low' | 'medium' | 'high' })}
                    className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-xl px-2.5 py-1"
                  >
                    <option value="high">High (GPU 60fps)</option>
                    <option value="medium">Balanced</option>
                    <option value="low">Battery Saver (CPU)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: INTERFACE & THEME */}
          {activeTab === 'interface' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Web Audio Sound Feedback</h4>
                    <p className="text-[11px] text-slate-400">Synthesizes pleasant blips and chimes upon gesture execution</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ soundFeedback: !settings.soundFeedback })}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                      settings.soundFeedback
                        ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    {settings.soundFeedback ? 'ON' : 'MUTED'}
                  </button>
                </div>

                <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Floating HUD Action Notification</h4>
                    <p className="text-[11px] text-slate-400">Shows floating animated badge when action triggers</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ actionNotification: !settings.actionNotification })}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                      settings.actionNotification
                        ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    {settings.actionNotification ? 'SHOW' : 'HIDE'}
                  </button>
                </div>

                <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Reduced Motion Mode</h4>
                    <p className="text-[11px] text-slate-400">Disables non-essential continuous CSS and particle animations</p>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ reducedMotion: !settings.reducedMotion })}
                    className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                      settings.reducedMotion
                        ? 'bg-purple-500/20 text-purple-400 border-purple-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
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
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Shield className="h-5 w-5" />
                  <h4 className="text-sm font-bold">Privacy & Data Guarantee</h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  GestureFlow executes all machine-learning inference directly in your browser using client-side WebAssembly.
                  Video feeds and camera frames are <strong>never recorded, stored, or transmitted</strong> to any external cloud servers.
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Your custom mappings and sensitivity configurations are stored safely in your browser's private LocalStorage.
                </p>
              </div>

              {/* Reset All Settings Button */}
              <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-900/40 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-rose-300">Reset All Settings & Mappings</h4>
                  <p className="text-[11px] text-slate-400">Restore factory defaults and wipe stored preferences</p>
                </div>

                {showResetConfirm ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        onResetSettings();
                        setShowResetConfirm(false);
                      }}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition-colors"
                    >
                      Confirm Reset
                    </button>
                    <button
                      onClick={() => setShowResetConfirm(false)}
                      className="px-3 py-1.5 bg-slate-800 text-slate-300 text-xs rounded-xl"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-bold rounded-xl transition-colors"
                  >
                    Reset Defaults
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end border-t border-slate-800 px-6 py-3.5 bg-slate-950/60">
          <button
            id="done-settings-btn"
            onClick={onClose}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold shadow-lg shadow-cyan-500/25 hover:brightness-110 active:scale-95 transition-all"
          >
            <Check className="h-4 w-4" />
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
