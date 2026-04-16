export type NoiseReductionLevel = "low" | "default" | "high";

export type ButtonValueMode = "auto" | "legacy_binary" | "extended";

export type AudioTargetKind =
  | "system"
  | "process"
  | "current"
  | "unmapped"
  | "input_device"
  | "output_device"
  | "monitor"
  | "master"
  | "microphone";

export type ButtonAction =
  | "none"
  | "media_play_pause"
  | "media_next"
  | "media_previous"
  | "media_stop"
  | "mute_channel"
  | "global_mute"
  | "toggle_input_output";

export interface AudioTarget {
  kind: AudioTargetKind;
  name: string;
}

export interface AudioDevice {
  id: string;
  name: string;
}

export interface MonitorDevice {
  id: string;
  name: string;
}

export interface ProcessCatalogItem {
  processName: string;
  windowTitle: string;
  iconLetter: string;
  iconDataUrl: string | null;
}

export interface AudioTargetCatalog {
  runningProcesses: ProcessCatalogItem[];
  inputDevices: AudioDevice[];
  outputDevices: AudioDevice[];
  monitorDevices: MonitorDevice[];
}

export interface ButtonMapping {
  buttonIndex: number;
  action: ButtonAction;
  targetChannelIndex: number | null;
  friendlyName: string;
}

export interface OverlaySettings {
  enabled: boolean;
  timeoutSeconds: number;
  opacity: number;
  textColor: string;
  x: number | null;
  y: number | null;
}

export interface MixerCalibrationProfile {
  minInput: number;
  maxInput: number;
  noiseGate: number;
  edgeSnap: number;
}

export interface SerialSettings {
  comPort: string | null;
  baudRate: number;
  noiseReduction: NoiseReductionLevel;
  buttonValueMode: ButtonValueMode;
  reconnect: boolean;
  mixerCalibration: Array<MixerCalibrationProfile | null>;
}

export interface AppSettings {
  sliderTargets: AudioTarget[][];
  channelNames: string[];
  inputModes: boolean[];
  muteStates: boolean[];
  buttonMappings: ButtonMapping[];
  excludedFromUnmapped: string[];
  disableSmoothing: boolean;
  useExponentialVolume: boolean;
  exponentialVolumeFactor: number;
  invertSliders: boolean;
  showVuMeters: boolean;
  theme: string;
  startOnBoot: boolean;
  startHiddenOnBoot: boolean;
  overlay: OverlaySettings;
  serial: SerialSettings;
}

export interface Profile {
  name: string;
  settings: AppSettings;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileCollection {
  activeProfileName: string;
  profiles: Profile[];
}

export interface ChannelView {
  index: number;
  level: number;
  smoothedLevel: number;
  muted: boolean;
  inlineMuted: boolean;
}

export interface RuntimeStatusSnapshot {
  serialConnected: boolean;
  serialError: string | null;
  channels: ChannelView[];
  buttonStates: boolean[];
}

export interface BootstrapState {
  settings: AppSettings;
  profiles: ProfileCollection;
  status: RuntimeStatusSnapshot;
}

export type MixerCalibrationStage = "min" | "max";

export interface MixerCalibrationProgress {
  channelIndex: number;
  stage: MixerCalibrationStage;
  minSamples: number;
  maxSamples: number;
}

export interface CalibrationQuality {
  minJitter: number;
  maxJitter: number;
  effectiveRange: number;
}

export interface MixerCalibrationResult {
  profile: MixerCalibrationProfile;
  quality: CalibrationQuality;
}

export interface MixerCalibrationBatchEntry {
  channelIndex: number;
  result: MixerCalibrationResult;
}

export interface MixerCalibrationBatchResult {
  results: MixerCalibrationBatchEntry[];
}
