export type ConnectionMode = "serial" | "web_socket";

export type NoiseReductionLevel = "low" | "default" | "high";

export type ButtonValueMode = "auto" | "legacy_binary" | "extended";

export type AudioTargetKind =
  | "system"
  | "process"
  | "current"
  | "unmapped"
  | "input_device"
  | "output_device"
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

export interface SerialSettings {
  comPort: string | null;
  baudRate: number;
  noiseReduction: NoiseReductionLevel;
  buttonValueMode: ButtonValueMode;
  reconnect: boolean;
}

export interface WebSocketSettings {
  host: string;
  port: number;
  screensaverTimeoutSeconds: number;
  encoderSensitivity: number;
  reconnect: boolean;
}

export interface AppSettings {
  sliderTargets: AudioTarget[][];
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
  connectionMode: ConnectionMode;
  serial: SerialSettings;
  websocket: WebSocketSettings;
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
  mode: ConnectionMode;
  serialConnected: boolean;
  websocketConnected: boolean;
  channels: ChannelView[];
  buttonStates: boolean[];
}

export interface BootstrapState {
  settings: AppSettings;
  profiles: ProfileCollection;
  status: RuntimeStatusSnapshot;
}
