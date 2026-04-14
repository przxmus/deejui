import { invoke } from "@tauri-apps/api/core";

import type {
  AudioTargetCatalog,
  AppSettings,
  AudioTarget,
  BootstrapState,
  MixerCalibrationBatchResult,
  MixerCalibrationProgress,
  MixerCalibrationResult,
  RuntimeStatusSnapshot,
} from "@/lib/types";
import { normalizeSettingsForSave } from "@/lib/settings";

export async function bootstrap(): Promise<BootstrapState> {
  return invoke<BootstrapState>("cmd_bootstrap");
}

export async function getStatus(): Promise<RuntimeStatusSnapshot> {
  return invoke<RuntimeStatusSnapshot>("cmd_status");
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  return invoke("cmd_save_settings", { settings: normalizeSettingsForSave(settings) });
}

export async function listSerialPorts(): Promise<string[]> {
  return invoke<string[]>("cmd_list_serial_ports");
}

export async function listAudioTargetCatalog(): Promise<AudioTargetCatalog> {
  return invoke<AudioTargetCatalog>("cmd_list_audio_target_catalog");
}

export async function connectSerial(): Promise<void> {
  return invoke("cmd_connect_serial");
}

export async function disconnectSerial(): Promise<void> {
  return invoke("cmd_disconnect_serial");
}

export async function setRealtimeStatusUpdates(enabled: boolean): Promise<void> {
  return invoke("cmd_set_realtime_status_updates", { enabled });
}

export async function switchProfile(profileName: string): Promise<void> {
  return invoke("cmd_switch_profile", { profileName });
}

export async function createProfile(
  profileName: string,
  copyFromActive: boolean,
): Promise<void> {
  return invoke("cmd_create_profile", { profileName, copyFromActive });
}

export async function deleteProfile(profileName: string): Promise<void> {
  return invoke("cmd_delete_profile", { profileName });
}

export async function renameProfile(
  oldName: string,
  newName: string,
): Promise<void> {
  return invoke("cmd_rename_profile", { oldName, newName });
}

export async function setChannelMute(
  channelIndex: number,
  muted: boolean,
): Promise<void> {
  return invoke("cmd_set_channel_mute", { channelIndex, muted });
}

export async function setChannelTargets(
  channelIndex: number,
  targets: AudioTarget[],
): Promise<void> {
  return invoke("cmd_set_channel_targets", { channelIndex, targets });
}

export async function applyVirtualSliderValues(values: number[]): Promise<void> {
  return invoke("cmd_apply_virtual_slider_values", { values });
}

export async function startMixerCalibration(
  channelIndex: number,
): Promise<MixerCalibrationProgress> {
  return invoke("cmd_start_mixer_calibration", { channelIndex });
}

export async function startAllMixerCalibration(): Promise<void> {
  return invoke("cmd_start_all_mixer_calibration");
}

export async function advanceMixerCalibrationStage(): Promise<MixerCalibrationProgress> {
  return invoke("cmd_advance_mixer_calibration_stage");
}

export async function pauseMixerCalibrationCapture(): Promise<MixerCalibrationProgress> {
  return invoke("cmd_pause_mixer_calibration_capture");
}

export async function cancelMixerCalibration(): Promise<void> {
  return invoke("cmd_cancel_mixer_calibration");
}

export async function completeMixerCalibration(): Promise<MixerCalibrationResult> {
  return invoke("cmd_complete_mixer_calibration");
}

export async function completeAllMixerCalibration(): Promise<MixerCalibrationBatchResult> {
  return invoke("cmd_complete_all_mixer_calibration");
}

export async function showMainWindow(): Promise<void> {
  return invoke("cmd_show_main_window");
}
