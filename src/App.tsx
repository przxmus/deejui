import { useEffect, useMemo, useRef, useState } from "react";
import { getVersion } from "@tauri-apps/api/app";
import { relaunch } from "@tauri-apps/plugin-process";
import { check, type DownloadEvent, type Update } from "@tauri-apps/plugin-updater";
import {
  AppWindow,
  CircleAlert,
  Gauge,
  ListMusic,
  LoaderCircle,
  Mic,
  Monitor,
  SlidersVertical,
  Speaker,
  Trash2,
  Upload,
  Volume2,
  Settings,
  Power
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useRuntimeModel } from "@/hooks/useRuntime";
import * as api from "@/lib/api";
import { audioTargetLabel } from "@/lib/targets";
import {
  getAvailableProcessesForChannel,
  isProcessTargetAssigned,
} from "@/lib/processes";
import { resolveFallbackSerialPort } from "@/lib/serial";
import type {
  AppSettings,
  AudioTarget,
  AudioTargetCatalog,
  AudioTargetKind,
  ChannelView,
  MixerCalibrationBatchResult,
  MixerCalibrationResult,
} from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const TARGET_KIND_OPTIONS: { value: AudioTargetKind; label: string }[] = [
  { value: "process", label: "Process (.exe)" },
  { value: "master", label: "Master" },
  { value: "system", label: "System" },
  { value: "current", label: "Current window" },
  { value: "unmapped", label: "Unmapped apps" },
  { value: "input_device", label: "Input device" },
  { value: "output_device", label: "Output device" },
  { value: "monitor", label: "Display brightness" },
  { value: "microphone", label: "Microphone" },
];

const TARGET_ICON_CLASS = "h-4 w-4 shrink-0 text-zinc-400";
const CALIBRATION_STEP_MS = 5_000;
const CALIBRATION_CONFIRM_LOCK_MS = 3_000;
const UPDATE_CHECK_INTERVAL_MS = 10 * 60 * 1000;
const AUDIO_CATALOG_POLL_INTERVAL_MS = 10_000;
const AUDIO_CATALOG_FAST_POLL_INTERVAL_MS = 1_500;

type CalibrationStep = "await_min" | "capture_min" | "await_max" | "capture_max" | "saving" | "done";
type CalibrationMode = "single" | "all";

interface CalibrationState {
  mode: CalibrationMode;
  channelIndex: number | null;
  channelCount: number;
  step: CalibrationStep;
  startedAt: number;
  confirmEnabledAt: number;
  result: MixerCalibrationResult | null;
  batchResult: MixerCalibrationBatchResult | null;
  error: string | null;
}

interface AppUpdateState {
  available: Update | null;
  checking: boolean;
  installing: boolean;
  downloadedBytes: number;
  contentLength: number | null;
  error: string | null;
}

export default function App() {
  const runtime = useRuntimeModel();
  const [activeTab, setActiveTab] = useState<"mixer" | "settings">("mixer");
  const [appVersion, setAppVersion] = useState("0.1.0");
  const [appUpdate, setAppUpdate] = useState<AppUpdateState>({
    available: null,
    checking: false,
    installing: false,
    downloadedBytes: 0,
    contentLength: null,
    error: null,
  });
  const [draftSettings, setDraftSettings] = useState<AppSettings | null>(null);
  const [serialPorts, setSerialPorts] = useState<string[]>([]);
  const [audioCatalog, setAudioCatalog] = useState<AudioTargetCatalog>({
    runningProcesses: [],
    inputDevices: [],
    outputDevices: [],
    monitorDevices: [],
  });
  const [loadingPorts, setLoadingPorts] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [openProcessTargetPickerChannels, setOpenProcessTargetPickerChannels] =
    useState<number[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [calibration, setCalibration] = useState<CalibrationState | null>(null);
  const [calibrationTick, setCalibrationTick] = useState(() => Date.now());
  const autoConnectHandledRef = useRef(false);
  const updateCheckingRef = useRef(false);
  const refreshRuntime = runtime.refresh;

  useEffect(() => {
    if (!runtime.settings) return;
    setDraftSettings(runtime.settings);
    setIsDirty(false);
  }, [runtime.settings]);

  useEffect(() => {
    void refreshSerialPorts(true);
    void refreshAudioCatalog(true);
  }, []);

  useEffect(() => {
    void getVersion().then(setAppVersion).catch(() => {});
    void checkForUpdates(true);
    const timer = window.setInterval(() => void checkForUpdates(true), UPDATE_CHECK_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => void refreshSerialPorts(false), 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (activeTab !== "mixer") return;
    void refreshAudioCatalog(false);
    const pollIntervalMs =
      openProcessTargetPickerChannels.length > 0
        ? AUDIO_CATALOG_FAST_POLL_INTERVAL_MS
        : AUDIO_CATALOG_POLL_INTERVAL_MS;
    const timer = window.setInterval(
      () => void refreshAudioCatalog(false),
      pollIntervalMs,
    );
    return () => window.clearInterval(timer);
  }, [activeTab, openProcessTargetPickerChannels.length]);

  useEffect(() => {
    if (!draftSettings || !isDirty) return;
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          await api.saveSettings({ ...draftSettings, theme: "dark" });
          setActionError(null);
          setIsDirty(false);
          await refreshRuntime();
        } catch (error) {
          setActionError(error instanceof Error ? error.message : String(error));
        }
      })();
    }, 350);
    return () => window.clearTimeout(timer);
  }, [draftSettings, isDirty, refreshRuntime]);

  useEffect(() => {
    if (!draftSettings || runtime.status?.serialConnected) return;
    if (autoConnectHandledRef.current) return;
    if (!draftSettings.serial.comPort) return;
    if (!serialPorts.includes(draftSettings.serial.comPort)) return;

    autoConnectHandledRef.current = true;
    void connectSerial();
  }, [draftSettings, runtime.status?.serialConnected, serialPorts]);

  useEffect(() => {
    if (!calibration || !["await_min", "capture_min", "await_max", "capture_max"].includes(calibration.step)) return;
    const timer = window.setInterval(() => setCalibrationTick(Date.now()), 100);
    return () => window.clearInterval(timer);
  }, [calibration]);

  useEffect(() => {
    if (!calibration || (calibration.step !== "capture_min" && calibration.step !== "capture_max")) return;
    const elapsed = calibrationTick - calibration.startedAt;
    if (elapsed < CALIBRATION_STEP_MS) return;

    if (calibration.step === "capture_min") {
      void (async () => {
        try {
          await api.pauseMixerCalibrationCapture();
          setCalibration((c) => {
            if (!c || c.step !== "capture_min") return c;
            const now = Date.now();
            return { ...c, step: "await_max", startedAt: now, confirmEnabledAt: now + CALIBRATION_CONFIRM_LOCK_MS, error: null };
          });
        } catch (error) {
          setCalibration((c) => c ? { ...c, step: "await_min", error: String(error) } : c);
        }
      })();
      return;
    }

    setCalibration((c) => c && c.step === "capture_max" ? { ...c, step: "saving", error: null } : c);
    void (async () => {
      try {
        if (calibration.mode === "all") {
          const batchResult = await api.completeAllMixerCalibration();
          await refreshRuntime();
          setCalibration((c) => c ? { ...c, step: "done", startedAt: Date.now(), confirmEnabledAt: Date.now(), batchResult, error: null } : c);
          return;
        }
        const result = await api.completeMixerCalibration();
        await refreshRuntime();
        setCalibration((c) => c ? { ...c, step: "done", startedAt: Date.now(), confirmEnabledAt: Date.now(), result, error: null } : c);
      } catch (error) {
        setCalibration((c) => c ? { ...c, step: "await_max", startedAt: Date.now(), confirmEnabledAt: Date.now() + CALIBRATION_CONFIRM_LOCK_MS, error: String(error) } : c);
      }
    })();
  }, [calibration, calibrationTick, refreshRuntime]);

  const channels = runtime.status?.channels ?? [];
  const channelCount = useMemo(() => Math.max(draftSettings?.sliderTargets.length ?? 0, draftSettings?.channelNames.length ?? 0, channels.length, 4), [channels.length, draftSettings?.channelNames.length, draftSettings?.sliderTargets.length]);
  const visibleError = actionError ?? runtime.error ?? runtime.status?.serialError ?? null;
  const calibrationActionBusy = busy !== null && (busy.startsWith("calibrate-") || busy.startsWith("calibrate_"));
  const calibrationRemainingMs = calibration && ["capture_min", "capture_max"].includes(calibration.step) ? Math.max(CALIBRATION_STEP_MS - (calibrationTick - calibration.startedAt), 0) : 0;
  const calibrationConfirmLockMs = calibration ? Math.max(calibration.confirmEnabledAt - calibrationTick, 0) : 0;
  const calibrationChannelLabel = calibration && calibration.channelIndex !== null
    ? getChannelDisplayName(draftSettings, calibration.channelIndex)
    : null;

  async function runAction(name: string, work: () => Promise<void>) {
    setBusy(name);
    setActionError(null);
    try { await work(); }
    catch (error) { setActionError(String(error)); }
    finally { setBusy(null); }
  }

  async function checkForUpdates(silent: boolean) {
    if (updateCheckingRef.current) return;
    updateCheckingRef.current = true;
    setAppUpdate((current) => ({ ...current, checking: true, error: silent ? null : current.error }));
    try {
      const available = await check();
      setAppUpdate((current) => ({
        ...current,
        available,
        checking: false,
        downloadedBytes: 0,
        contentLength: null,
        error: null,
      }));
    } catch (error) {
      setAppUpdate((current) => ({
        ...current,
        checking: false,
        error: silent ? null : String(error),
      }));
    } finally {
      updateCheckingRef.current = false;
    }
  }

  async function installUpdate() {
    const update = appUpdate.available;
    if (!update) return;

    setAppUpdate((current) => ({
      ...current,
      installing: true,
      downloadedBytes: 0,
      contentLength: null,
      error: null,
    }));

    try {
      await update.downloadAndInstall((event: DownloadEvent) => {
        setAppUpdate((current) => {
          if (event.event === "Started") {
            return { ...current, contentLength: event.data.contentLength ?? null, downloadedBytes: 0 };
          }
          if (event.event === "Progress") {
            return { ...current, downloadedBytes: current.downloadedBytes + event.data.chunkLength };
          }
          return current;
        });
      });
      await relaunch();
    } catch (error) {
      setAppUpdate((current) => ({ ...current, installing: false, error: String(error) }));
    }
  }

  async function refreshSerialPorts(showLoading: boolean) {
    if (showLoading) setLoadingPorts(true);
    try {
      const nextPorts = await api.listSerialPorts();
      setSerialPorts(nextPorts);
      setDraftSettings((current) => {
        if (!current || runtime.status?.serialConnected) return current;
        const selected = current.serial.comPort;
        const fallbackPort = resolveFallbackSerialPort(selected, nextPorts);
        if (!fallbackPort || fallbackPort === selected) return current;
        setIsDirty(true);
        return { ...current, serial: { ...current.serial, comPort: fallbackPort } };
      });
    } catch { setSerialPorts([]); }
    finally { if (showLoading) setLoadingPorts(false); }
  }

  async function refreshAudioCatalog(showLoading: boolean) {
    if (showLoading) setLoadingCatalog(true);
    try { setAudioCatalog(await api.listAudioTargetCatalog()); }
    catch { setAudioCatalog({ runningProcesses: [], inputDevices: [], outputDevices: [], monitorDevices: [] }); }
    finally { if (showLoading) setLoadingCatalog(false); }
  }

  function patchSettings(updater: (current: AppSettings) => AppSettings) {
    setDraftSettings((c) => { if (!c) return c; setIsDirty(true); return updater(c); });
  }

  async function connectSerial() {
    if (!draftSettings?.serial.comPort) return;
    autoConnectHandledRef.current = true;
    await runAction("connect", async () => {
      if (isDirty) { await api.saveSettings({ ...draftSettings, theme: "dark" }); setIsDirty(false); }
      await api.connectSerial();
      await runtime.refresh();
    });
  }

  async function disconnectSerial() {
    autoConnectHandledRef.current = true;
    await runAction("disconnect", async () => { await api.disconnectSerial(); await runtime.refresh(); });
  }

  async function beginAllMixerCalibration() {
    const now = Date.now();
    setCalibration({ mode: "all", channelIndex: null, channelCount, step: "await_min", startedAt: now, confirmEnabledAt: now + CALIBRATION_CONFIRM_LOCK_MS, result: null, batchResult: null, error: null });
    setCalibrationTick(now);
  }

  async function beginChannelMixerCalibration(channelIndex: number) {
    const now = Date.now();
    setCalibration({
      mode: "single",
      channelIndex,
      channelCount: 1,
      step: "await_min",
      startedAt: now,
      confirmEnabledAt: now + CALIBRATION_CONFIRM_LOCK_MS,
      result: null,
      batchResult: null,
      error: null,
    });
    setCalibrationTick(now);
  }

  async function confirmCalibrationStep() {
    if (!calibration) return;
    if (calibration.step === "await_min") {
      await runAction(calibration.mode === "all" ? "calibrate-all" : `calibrate-start-${calibration.channelIndex}`, async () => {
        if (calibration.mode === "all") await api.startAllMixerCalibration();
        else if (calibration.channelIndex !== null) await api.startMixerCalibration(calibration.channelIndex);
        setCalibration((c) => c && c.step === "await_min" ? { ...c, step: "capture_min", startedAt: Date.now(), confirmEnabledAt: Date.now(), error: null } : c);
        setCalibrationTick(Date.now());
      });
      return;
    }
    if (calibration.step === "await_max") {
      await runAction(calibration.mode === "all" ? "calibrate-all-max" : `calibrate-max-${calibration.channelIndex}`, async () => {
        await api.advanceMixerCalibrationStage();
        setCalibration((c) => c && c.step === "await_max" ? { ...c, step: "capture_max", startedAt: Date.now(), confirmEnabledAt: Date.now(), error: null } : c);
        setCalibrationTick(Date.now());
      });
    }
  }

  async function closeCalibration() {
    try { await api.cancelMixerCalibration(); } catch {}
    setCalibration(null);
  }

  if (runtime.loading || !draftSettings) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-50 font-sans">
        <div className="flex flex-col items-center gap-4 animate-in fade-in duration-1000">
          <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl">
            <img src="/logo.svg" alt="Deej UI" className="w-8 h-8 animate-pulse" />
          </div>
          <p className="text-zinc-400 text-sm font-medium tracking-wide uppercase">Initializing Hardware</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800/60 bg-zinc-950/50 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-zinc-800/60">
          <div className="flex items-center gap-3 text-indigo-400">
            <img src="/logo.svg" alt="Deej UI logo" className="w-5 h-5 shrink-0" />
            <h1 className="font-semibold text-lg tracking-tight text-zinc-100">Deej UI</h1>
          </div>
        </div>
        
        <div className="p-4 flex-1 flex flex-col gap-2">
          <button
            onClick={() => setActiveTab("mixer")}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              activeTab === "mixer" ? "bg-indigo-500/10 text-indigo-400" : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50"
            )}
          >
            <SlidersVertical className="w-4 h-4" />
            Channels
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              activeTab === "settings" ? "bg-indigo-500/10 text-indigo-400" : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50"
            )}
          >
            <Settings className="w-4 h-4" />
            Configuration
          </button>
        </div>

        <div className="p-4 border-t border-zinc-800/60 space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs text-zinc-500 font-medium">
              <span>Status</span>
              {runtime.status?.serialConnected ? (
                <span className="flex items-center gap-1.5 text-emerald-400"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live</span>
              ) : (
                <span className="flex items-center gap-1.5 text-rose-400"><span className="w-1.5 h-1.5 rounded-full bg-rose-400" /> Offline</span>
              )}
            </div>
            <div className="flex justify-between items-center text-xs text-zinc-500 font-medium">
              <span>Port</span>
              <span className="text-zinc-300">{draftSettings.serial.comPort || "Unset"}</span>
            </div>
            <div className="flex justify-between items-center text-xs text-zinc-500 font-medium">
              <span>Channels</span>
              <span className="text-zinc-300">{channelCount} Active</span>
            </div>
            <div className="flex justify-between items-center text-xs text-zinc-500 font-medium">
              <span>Version</span>
              <span className="text-zinc-300">v{appVersion}</span>
            </div>
          </div>

          <UpdatePanel
            state={appUpdate}
            onInstall={() => void installUpdate()}
          />
          
          <Button 
            className={cn(
              "w-full gap-2 transition-all",
              runtime.status?.serialConnected 
                ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 hover:text-rose-300 border border-rose-500/20" 
                : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 border border-emerald-500/20"
            )}
            variant="ghost"
            disabled={!draftSettings.serial.comPort || busy !== null}
            onClick={() => void (runtime.status?.serialConnected ? disconnectSerial() : connectSerial())}
          >
            {busy === "connect" || busy === "disconnect" ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <Power className="w-4 h-4" />}
            {runtime.status?.serialConnected ? "Disconnect Device" : "Connect Device"}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full min-h-0 bg-[#0a0a0c] relative">
        <ScrollArea className="flex-1 min-h-0 w-full">
          <div className="p-8">
            <div className="w-full space-y-8">
              {visibleError && (
                <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 flex items-start gap-3">
                  <CircleAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-semibold text-rose-300">System Alert</h4>
                    <p className="text-sm text-rose-200/70 mt-1">{visibleError}</p>
                  </div>
                </div>
              )}

              {activeTab === "mixer" && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold tracking-tight text-white">Channels</h2>
                      <p className="text-sm text-zinc-400 mt-1">Configure hardware slider mappings and calibration.</p>
                    </div>
                    <Button
                      onClick={() => void beginAllMixerCalibration()}
                      disabled={!runtime.status?.serialConnected || busy !== null || calibration !== null}
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700"
                    >
                      <Gauge className="w-4 h-4 mr-2 text-white" />
                      Calibrate
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-6">
                    {Array.from({ length: channelCount }, (_, index) => (
                      <ChannelModule
                        key={index}
                        channel={channels.find((e) => e.index === index)}
                        index={index}
                        targets={draftSettings.sliderTargets[index] ?? []}
                        channelName={draftSettings.channelNames[index] ?? ""}
                        hasCalibration={Boolean(draftSettings.serial.mixerCalibration[index])}
                        canRecalibrate={Boolean(runtime.status?.serialConnected) && busy === null && calibration === null}
                        onRecalibrate={() => void beginChannelMixerCalibration(index)}
                        catalog={audioCatalog}
                        loadingCatalog={loadingCatalog}
                        onTargetsChange={(next: AudioTarget[]) => {
                          patchSettings((current) => {
                            const sliderTargets = Array.from(
                              { length: Math.max(current.sliderTargets.length, index + 1) },
                              (_, ti) => current.sliderTargets[ti] ?? []
                            );
                            sliderTargets[index] = next;
                            return { ...current, sliderTargets };
                          });
                        }}
                        onChannelNameChange={(nextName: string) => {
                          patchSettings((current) => {
                            const channelNames = Array.from(
                              { length: Math.max(current.channelNames.length, index + 1) },
                              (_, ti) => current.channelNames[ti] ?? ""
                            );
                            channelNames[index] = nextName;
                            return { ...current, channelNames };
                          });
                        }}
                        onProcessTargetPickerOpenChange={(open: boolean) => {
                          setOpenProcessTargetPickerChannels((current) => {
                            const hasCurrent = current.includes(index);
                            if (open && !hasCurrent) {
                              return [...current, index];
                            }
                            if (!open && hasCurrent) {
                              return current.filter((channelIndex) => channelIndex !== index);
                            }
                            return current;
                          });
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "settings" && (
                <div className="w-full space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight text-white">Configuration</h2>
                    <p className="text-sm text-zinc-400 mt-1">Manage core system behavior and serial connectivity.</p>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 overflow-hidden">
                      <div className="px-5 py-4 border-b border-zinc-800/60 bg-zinc-900/50">
                        <h3 className="font-medium text-zinc-200">System Behavior</h3>
                      </div>
                      <div className="p-5 space-y-6">
                        <SettingToggle 
                          label="Launch on System Boot" 
                          desc="Automatically start Deej UI when you log in." 
                          checked={draftSettings.startOnBoot}
                          onChange={(c) => patchSettings((s) => ({ ...s, startOnBoot: c, startHiddenOnBoot: c ? s.startHiddenOnBoot : false }))}
                        />
                        <SettingToggle 
                          label="Launch Minimized" 
                          desc="Start silently in the system tray." 
                          checked={draftSettings.startHiddenOnBoot}
                          disabled={!draftSettings.startOnBoot}
                          onChange={(c) => patchSettings((s) => ({ ...s, startHiddenOnBoot: c }))}
                        />
                        <SettingToggle 
                          label="Invert Hardware Sliders" 
                          desc="Flip the read direction of incoming physical sliders." 
                          checked={draftSettings.invertSliders}
                          onChange={(c) => patchSettings((s) => ({ ...s, invertSliders: c }))}
                        />
                        <SettingToggle 
                          label="Exponential Volume Curve" 
                          desc="Provides finer precision at lower volumes." 
                          checked={draftSettings.useExponentialVolume}
                          onChange={(c) => patchSettings((s) => ({ ...s, useExponentialVolume: c }))}
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 overflow-hidden">
                      <div className="px-5 py-4 border-b border-zinc-800/60 bg-zinc-900/50">
                        <h3 className="font-medium text-zinc-200">Hardware Interface</h3>
                      </div>
                      <div className="p-5 space-y-6">
                        <div className="space-y-2.5">
                          <Label className="text-zinc-400">Communication Port</Label>
                          <Select
                            value={draftSettings.serial.comPort ?? "__none__"}
                            onValueChange={(v) => patchSettings((s) => ({ ...s, serial: { ...s.serial, comPort: v === "__none__" ? null : v } }))}
                          >
                            <SelectTrigger className="bg-zinc-950/50 border-zinc-800 text-zinc-200 h-10">
                              <SelectValue placeholder={loadingPorts ? "Scanning..." : "Select port..."} />
                            </SelectTrigger>
                            <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-200">
                              <SelectItem value="__none__">No Port Selected</SelectItem>
                              {serialPorts.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2.5">
                          <Label className="text-zinc-400">Baud Rate</Label>
                          <Input 
                            type="number" 
                            value={draftSettings.serial.baudRate}
                            className="bg-zinc-950/50 border-zinc-800 text-zinc-200 h-10"
                            onChange={(e) => patchSettings((s) => ({ ...s, serial: { ...s.serial, baudRate: Number(e.currentTarget.value) || s.serial.baudRate } }))}
                          />
                        </div>

                        <SettingToggle 
                          label="Auto-Reconnect" 
                          desc="Attempt to recover connection upon dropout." 
                          checked={draftSettings.serial.reconnect}
                          onChange={(c) => patchSettings((s) => ({ ...s, serial: { ...s.serial, reconnect: c } }))}
                        />

                        <div className="space-y-2.5">
                          <Label className="text-zinc-400">Unmapped Exclusions (one per line)</Label>
                          <Textarea 
                            rows={4} 
                            value={draftSettings.excludedFromUnmapped.join("\n")}
                            className="bg-zinc-950/50 border-zinc-800 text-zinc-200 resize-none"
                            onChange={(e) => patchSettings((s) => ({ ...s, excludedFromUnmapped: e.currentTarget.value.split("\n").map(l => l.trim()).filter(Boolean) }))}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </main>

      {calibration && (
        <CalibrationOverlay
          state={calibration}
          channelLabel={calibrationChannelLabel}
          remainingSeconds={Math.ceil(calibrationRemainingMs / 1000)}
          confirmLockSeconds={Math.ceil(calibrationConfirmLockMs / 1000)}
          confirmDisabled={calibrationActionBusy || calibrationConfirmLockMs > 0 || calibration.step === "saving"}
          onConfirm={() => void confirmCalibrationStep()}
          onClose={() => void closeCalibration()}
        />
      )}
    </div>
  );
}

function UpdatePanel({ state, onInstall }: { state: AppUpdateState; onInstall: () => void }) {
  const progress = state.contentLength && state.contentLength > 0
    ? Math.min(100, Math.round((state.downloadedBytes / state.contentLength) * 100))
    : null;

  if (!state.available) {
    return null;
  }

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950/30 p-3 space-y-3">
      {state.available && (
        <>
          <div className="space-y-1">
            <p className="text-xs font-medium text-emerald-400">Update available</p>
            <p className="text-xs text-zinc-500">Version v{state.available.version}</p>
          </div>
          {state.installing && (
            <div className="space-y-1.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-zinc-900">
                <div className="h-full bg-emerald-500 transition-all" style={{ width: `${progress ?? 8}%` }} />
              </div>
              <p className="text-[11px] text-zinc-500">{progress === null ? "Installing update..." : `Downloading ${progress}%`}</p>
            </div>
          )}
          <Button
            className="w-full bg-indigo-500 text-white hover:bg-indigo-400 shadow-lg shadow-indigo-500/20"
            variant="default"
            disabled={state.installing}
            onClick={onInstall}
          >
            {state.installing ? "Updating..." : "Install update"}
          </Button>
          {state.error && (
            <p className="text-[11px] text-rose-400">{state.error}</p>
          )}
        </>
      )}
    </div>
  );
}

function SettingToggle({ label, desc, checked, disabled, onChange }: { label: string; desc: string; checked: boolean; disabled?: boolean; onChange: (c: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <Label className={cn("text-sm font-medium", disabled ? "text-zinc-600" : "text-zinc-200")}>{label}</Label>
        <p className="text-xs text-zinc-500 mt-0.5">{desc}</p>
      </div>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} className="data-[state=checked]:bg-indigo-500" />
    </div>
  );
}

function ChannelModule({ channel, index, targets, channelName, hasCalibration, canRecalibrate, onRecalibrate, catalog, loadingCatalog, onTargetsChange, onChannelNameChange, onProcessTargetPickerOpenChange }: { channel: ChannelView | undefined; index: number; targets: AudioTarget[]; channelName: string; hasCalibration: boolean; canRecalibrate: boolean; onRecalibrate: () => void; catalog: AudioTargetCatalog; loadingCatalog: boolean; onTargetsChange: (targets: AudioTarget[]) => void; onChannelNameChange: (name: string) => void; onProcessTargetPickerOpenChange: (open: boolean) => void }) {
  const [kind, setKind] = useState<AudioTargetKind>("process");
  const [name, setName] = useState("");
  const [showAllTargets, setShowAllTargets] = useState(false);
  const [isProcessSelectOpen, setIsProcessSelectOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const kindNeedsName = ["process", "input_device", "output_device", "monitor"].includes(kind);
  const normalizedName = name.trim();
  const isDuplicateProcess = kind === "process" && normalizedName.length > 0 && isProcessTargetAssigned(targets, normalizedName);
  const canAdd = (!kindNeedsName || normalizedName.length > 0) && !isDuplicateProcess;
  const fallbackChannelName = `Channel ${index + 1}`;
  const selectedProcess = useMemo(
    () => catalog.runningProcesses.find((p) => p.processName.toLowerCase() === name.toLowerCase()),
    [catalog.runningProcesses, name]
  );
  const availableProcesses = useMemo(
    () => getAvailableProcessesForChannel(catalog.runningProcesses, targets),
    [catalog.runningProcesses, targets],
  );
  const indexedTargets = useMemo(
    () => targets.map((target, originalIndex) => ({ target, originalIndex })).reverse(),
    [targets]
  );
  const collapsibleTargets = indexedTargets.length > 5;
  const visibleTargets = showAllTargets ? indexedTargets : indexedTargets.slice(0, 5);

  useEffect(() => {
    onProcessTargetPickerOpenChange(kind === "process" && isProcessSelectOpen);
  }, [isProcessSelectOpen, kind, onProcessTargetPickerOpenChange]);

  useEffect(() => {
    return () => {
      onProcessTargetPickerOpenChange(false);
    };
  }, [onProcessTargetPickerOpenChange]);

  function addTarget() {
    if (!canAdd) return;
    onTargetsChange([...targets, { kind, name: kindNeedsName ? normalizedName : kind }]);
    setName("");
  }

  return (
    <div className="group rounded-2xl border border-zinc-800/60 bg-zinc-900/40 flex flex-col overflow-hidden transition-colors hover:border-zinc-700/60">
      <div className="p-5 border-b border-zinc-800/60 bg-zinc-900/50 space-y-3">
        <div className="flex items-start justify-between gap-4">
          <Input
            value={channelName}
            placeholder="Channel name"
            aria-label={`Channel name ${index + 1}`}
            spellCheck={false}
            onChange={(e) => onChannelNameChange(e.currentTarget.value)}
            className={cn(
              "h-7 min-h-0 rounded-none border-0 bg-transparent p-0 text-base font-semibold text-zinc-100 shadow-none",
              "placeholder:text-zinc-500 focus-visible:ring-0 focus-visible:ring-offset-0"
            )}
          />
          <div className="flex items-center gap-2 shrink-0">
            {!hasCalibration && <span className="mt-0.5 w-2 h-2 rounded-full bg-amber-500" title="Needs Calibration" />}
            <Button
              variant="outline"
              size="sm"
              className="h-7 w-7 rounded-md border-zinc-700 bg-zinc-900/80 p-0 text-zinc-300 hover:text-zinc-100 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              disabled={!canRecalibrate}
              onClick={onRecalibrate}
              title={hasCalibration ? "Recalibrate channel" : "Calibrate channel"}
              aria-label={hasCalibration ? "Recalibrate channel" : "Calibrate channel"}
            >
              <Gauge className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
        <p className="text-xs text-zinc-500">{fallbackChannelName}</p>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-zinc-400 font-medium tracking-wide uppercase">Output Level</span>
            <span className="text-indigo-400 font-mono">{Math.round((channel?.level ?? 0) * 100)}%</span>
          </div>
          <div className="h-2 rounded-full bg-zinc-950 overflow-hidden relative">
            <div 
              className="absolute top-0 left-0 h-full bg-indigo-500 transition-all duration-75 ease-out" 
              style={{ width: `${(channel?.smoothedLevel ?? 0) * 100}%` }}
            />
            {channel?.inlineMuted && (
              <div className="absolute inset-0 bg-rose-500/50 mix-blend-overlay" />
            )}
          </div>
        </div>

        <div className="space-y-3 flex-1">
          <h4 className="text-xs font-medium tracking-wide uppercase text-zinc-500">Assigned Targets</h4>
          <div className="space-y-2">
            {targets.length === 0 ? (
              <div className="px-4 py-6 border border-dashed border-zinc-800 rounded-xl flex items-center justify-center">
                <p className="text-xs text-zinc-500">Unassigned</p>
              </div>
            ) : (
              visibleTargets.map(({ target: t, originalIndex }) => (
                <div key={`${t.kind}-${t.name}-${originalIndex}`} className="flex items-center justify-between p-2.5 rounded-xl border border-zinc-800 bg-zinc-950/30 group">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                      <TargetIcon target={t} catalog={catalog} />
                    </div>
                    <span className="text-sm text-zinc-300 truncate font-medium">
                      {t.kind === "monitor"
                        ? (catalog.monitorDevices.find((device) => device.id === t.name)?.name ?? "Display")
                        : audioTargetLabel(t)}
                    </span>
                  </div>
                  <button onClick={() => onTargetsChange(targets.filter((_: any, idx: number) => idx !== originalIndex))} className="p-1.5 text-zinc-600 hover:text-rose-400 transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
            {collapsibleTargets && (
              <button
                type="button"
                onClick={() => setShowAllTargets((current) => !current)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950/20 py-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-200 transition-colors flex items-center justify-center"
                title={showAllTargets ? "Show less" : "Show all"}
                aria-label={showAllTargets ? "Show less assigned targets" : "Show all assigned targets"}
              >
                {showAllTargets ? "Show less" : `Show all (${indexedTargets.length})`}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 bg-zinc-950/50 border-t border-zinc-800/60">
        <div className="flex gap-2">
          <Select value={kind} onValueChange={(v) => setKind(v as AudioTargetKind)}>
            <SelectTrigger className="w-40 shrink-0 bg-zinc-900 border-zinc-800 text-zinc-300 text-xs h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-300">
              {TARGET_KIND_OPTIONS.map(o => <SelectItem key={o.value} value={o.value} className="text-xs">{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
          
          <div className="flex-1 min-w-0 flex gap-2">
            {kind === "process" ? (
              <div className="flex-1 min-w-0">
                <Select
                  value={name || "__none__"}
                  onValueChange={(v) => setName(v === "__none__" ? "" : v)}
                  onOpenChange={setIsProcessSelectOpen}
                >
                  <SelectTrigger className="w-full min-w-0 bg-zinc-900 border-zinc-800 text-zinc-300 text-xs h-9">
                    {name && selectedProcess ? (
                      <div className="flex min-w-0 items-center gap-2 overflow-hidden">
                        <ProcessCatalogIcon iconDataUrl={selectedProcess.iconDataUrl} />
                        <span className="block min-w-0 truncate">{selectedProcess.windowTitle}</span>
                      </div>
                    ) : (
                      <SelectValue placeholder={loadingCatalog ? "Loading..." : "Process..."} />
                    )}
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-300">
                    <SelectItem value="__none__">Select process</SelectItem>
                    {availableProcesses.map((p: any) => (
                      <SelectItem key={`${p.processName}-${p.windowTitle}`} value={p.processName} className="text-xs">
                        <div className="flex min-w-0 items-center gap-2">
                          <ProcessCatalogIcon iconDataUrl={p.iconDataUrl} />
                          <span className="block min-w-0 truncate">{p.windowTitle}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : kind === "input_device" || kind === "output_device" ? (
              <div className="flex-1 min-w-0">
                <Select value={name || "__none__"} onValueChange={(v) => setName(v === "__none__" ? "" : v)}>
                  <SelectTrigger className="w-full min-w-0 bg-zinc-900 border-zinc-800 text-zinc-300 text-xs h-9">
                    <SelectValue placeholder="Device..." />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-300">
                    <SelectItem value="__none__">Select device</SelectItem>
                    {(kind === "input_device" ? catalog.inputDevices : catalog.outputDevices).map((d: any) => (
                      <SelectItem key={d.name} value={d.name} className="text-xs">{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : kind === "monitor" ? (
              <div className="flex-1 min-w-0">
                <Select value={name || "__none__"} onValueChange={(v) => setName(v === "__none__" ? "" : v)}>
                  <SelectTrigger className="w-full min-w-0 bg-zinc-900 border-zinc-800 text-zinc-300 text-xs h-9">
                    <SelectValue placeholder="Display..." />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-300">
                    <SelectItem value="__none__">Select display</SelectItem>
                    {catalog.monitorDevices.map((d: any) => (
                      <SelectItem key={d.id} value={d.id} className="text-xs">{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <Input className="flex-1 bg-zinc-900 border-zinc-800 text-zinc-500 text-xs h-9" value={kind} disabled />
            )}
            
            {kind === "process" && (
              <>
                <input ref={fileInputRef} type="file" accept=".exe" className="hidden" onChange={(e) => {
                  const f = e.currentTarget.files?.[0];
                  if (f) { setKind("process"); setName(f.name.toLowerCase()); }
                }} />
                <Button variant="outline" size="icon" className="h-9 w-9 bg-zinc-900 border-zinc-800 shrink-0" onClick={() => fileInputRef.current?.click()} title="Browse .exe">
                  <Upload className="w-4 h-4 text-zinc-400" />
                </Button>
              </>
            )}
            <Button size="icon" className="h-9 w-9 bg-indigo-500 hover:bg-indigo-400 text-white shrink-0" onClick={addTarget} disabled={!canAdd}>
              +
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TargetIcon({ target, catalog }: { target: AudioTarget; catalog: AudioTargetCatalog }) {
  if (target.kind === "process") {
    const p = catalog.runningProcesses.find(i => i.processName.toLowerCase() === target.name.toLowerCase());
    return <ProcessCatalogIcon iconDataUrl={p?.iconDataUrl ?? null} />;
  }
  if (target.kind === "master") return <Volume2 className={TARGET_ICON_CLASS} />;
  if (target.kind === "monitor") return <Monitor className={TARGET_ICON_CLASS} />;
  if (target.kind === "system") return <Monitor className={TARGET_ICON_CLASS} />;
  if (["input_device", "microphone"].includes(target.kind)) return <Mic className={TARGET_ICON_CLASS} />;
  if (target.kind === "output_device") return <Speaker className={TARGET_ICON_CLASS} />;
  if (target.kind === "unmapped") return <ListMusic className={TARGET_ICON_CLASS} />;
  return <AppWindow className={TARGET_ICON_CLASS} />;
}

function ProcessCatalogIcon({ iconDataUrl }: { iconDataUrl: string | null }) {
  if (iconDataUrl) return <img src={iconDataUrl} alt="" className="w-4 h-4 rounded-[3px] shrink-0" />;
  return <AppWindow className={TARGET_ICON_CLASS} />;
}

function CalibrationOverlay({ state, channelLabel, remainingSeconds, confirmLockSeconds, confirmDisabled, onConfirm, onClose }: any) {
  const isAll = state.mode === "all";
  const capturing = ["capture_min", "capture_max"].includes(state.step);
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-950/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 shadow-2xl rounded-2xl overflow-hidden flex flex-col">
        <div className="p-8 border-b border-zinc-800/60 bg-gradient-to-br from-zinc-900 to-zinc-950">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Gauge className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Hardware Calibration</h2>
              <p className="text-sm text-zinc-400 mt-0.5">{isAll ? "All Channels" : (channelLabel || `Channel ${state.channelIndex + 1}`)}</p>
            </div>
          </div>
          
          <div className="mt-6 p-4 rounded-xl bg-zinc-950/50 border border-zinc-800/60 flex items-center justify-between">
            <span className="text-zinc-300 font-medium text-sm">
              {state.step === "await_min" ? "Move slider(s) to bottom, then confirm." :
               state.step === "capture_min" ? "Hold slider(s) at bottom..." :
               state.step === "await_max" ? "Move slider(s) to top, then confirm." :
               state.step === "capture_max" ? "Hold slider(s) at top..." :
               state.step === "saving" ? "Finalizing profile..." : "Calibration complete."}
            </span>
            {capturing && <span className="text-xl font-mono text-indigo-400">{remainingSeconds}s</span>}
          </div>
        </div>

        {(state.error || state.step === "done") && (
          <div className="p-6 border-b border-zinc-800/60 bg-zinc-900">
            {state.error && <p className="text-sm text-rose-400">{state.error}</p>}
            {state.step === "done" && <p className="text-sm text-emerald-400">Profile saved successfully. Hardware mapping is now active.</p>}
          </div>
        )}

        <div className="p-6 bg-zinc-950 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={state.step === "saving" || capturing} className="border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white">
            {state.step === "done" ? "Close" : "Cancel"}
          </Button>
          {["await_min", "await_max"].includes(state.step) && (
            <Button onClick={onConfirm} disabled={confirmDisabled} className="bg-indigo-500 hover:bg-indigo-400 text-white min-w-[140px]">
              {confirmLockSeconds > 0 ? `Wait ${confirmLockSeconds}s` : "Confirm Position"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function getChannelDisplayName(settings: AppSettings | null, index: number): string {
  if (!settings) {
    return `Channel ${index + 1}`;
  }

  const customName = settings.channelNames[index]?.trim();
  return customName && customName.length > 0 ? customName : `Channel ${index + 1}`;
}
