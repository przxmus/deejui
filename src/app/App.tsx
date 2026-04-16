import { useEffect, useMemo, useRef, useState } from "react";
import { getVersion } from "@tauri-apps/api/app";
import { relaunch } from "@tauri-apps/plugin-process";
import { check, type DownloadEvent } from "@tauri-apps/plugin-updater";
import {
  CircleAlert,
  Gauge,
  LoaderCircle,
  Power,
  Settings,
  SlidersVertical,
} from "lucide-react";

import {
  AUDIO_CATALOG_FAST_POLL_INTERVAL_MS,
  AUDIO_CATALOG_POLL_INTERVAL_MS,
  CALIBRATION_CONFIRM_LOCK_MS,
  CALIBRATION_STEP_MS,
  UPDATE_CHECK_INTERVAL_MS,
} from "@/app/constants";
import type { ActiveTab, AppUpdateState, CalibrationState } from "@/app/types";
import { CalibrationOverlay } from "@/features/calibration/components/CalibrationOverlay";
import { ChannelModule } from "@/features/mixer/components/ChannelModule";
import { getChannelDisplayName } from "@/features/mixer/getChannelDisplayName";
import { SettingToggle } from "@/features/settings/components/SettingToggle";
import { UpdatePanel } from "@/features/updates/components/UpdatePanel";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { Textarea } from "@/components/ui/textarea";
import { useRuntimeModel } from "@/hooks/useRuntime";
import * as api from "@/lib/api";
import {
  changeLocale,
  getCurrentLocale,
  getLanguageOptions,
  syncDocumentLanguage,
  type SupportedLocale,
} from "@/lib/i18n";
import { resolveFallbackSerialPort } from "@/lib/serial";
import type { AppSettings, AudioTarget, AudioTargetCatalog } from "@/lib/types";
import { cn } from "@/lib/utils";
import { m } from "@/paraglide/messages.js";

export default function App() {
  const runtime = useRuntimeModel();
  const [activeTab, setActiveTab] = useState<ActiveTab>("mixer");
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
    void getVersion()
      .then(setAppVersion)
      .catch(() => {});
    void checkForUpdates(true);
    const timer = window.setInterval(
      () => void checkForUpdates(true),
      UPDATE_CHECK_INTERVAL_MS,
    );
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(
      () => void refreshSerialPorts(false),
      5000,
    );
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
          setActionError(
            error instanceof Error ? error.message : String(error),
          );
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
    if (
      !calibration ||
      !["await_min", "capture_min", "await_max", "capture_max"].includes(
        calibration.step,
      )
    )
      return;
    const timer = window.setInterval(() => setCalibrationTick(Date.now()), 100);
    return () => window.clearInterval(timer);
  }, [calibration]);

  useEffect(() => {
    if (
      !calibration ||
      (calibration.step !== "capture_min" && calibration.step !== "capture_max")
    )
      return;
    const elapsed = calibrationTick - calibration.startedAt;
    if (elapsed < CALIBRATION_STEP_MS) return;

    if (calibration.step === "capture_min") {
      void (async () => {
        try {
          await api.pauseMixerCalibrationCapture();
          setCalibration((c) => {
            if (!c || c.step !== "capture_min") return c;
            const now = Date.now();
            return {
              ...c,
              step: "await_max",
              startedAt: now,
              confirmEnabledAt: now + CALIBRATION_CONFIRM_LOCK_MS,
              error: null,
            };
          });
        } catch (error) {
          setCalibration((c) =>
            c ? { ...c, step: "await_min", error: String(error) } : c,
          );
        }
      })();
      return;
    }

    setCalibration((c) =>
      c && c.step === "capture_max" ? { ...c, step: "saving", error: null } : c,
    );
    void (async () => {
      try {
        if (calibration.mode === "all") {
          const batchResult = await api.completeAllMixerCalibration();
          await refreshRuntime();
          setCalibration((c) =>
            c
              ? {
                  ...c,
                  step: "done",
                  startedAt: Date.now(),
                  confirmEnabledAt: Date.now(),
                  batchResult,
                  error: null,
                }
              : c,
          );
          return;
        }
        const result = await api.completeMixerCalibration();
        await refreshRuntime();
        setCalibration((c) =>
          c
            ? {
                ...c,
                step: "done",
                startedAt: Date.now(),
                confirmEnabledAt: Date.now(),
                result,
                error: null,
              }
            : c,
        );
      } catch (error) {
        setCalibration((c) =>
          c
            ? {
                ...c,
                step: "await_max",
                startedAt: Date.now(),
                confirmEnabledAt: Date.now() + CALIBRATION_CONFIRM_LOCK_MS,
                error: String(error),
              }
            : c,
        );
      }
    })();
  }, [calibration, calibrationTick, refreshRuntime]);

  const channels = runtime.status?.channels ?? [];
  const languageOptions = getLanguageOptions();
  const currentLocale = getCurrentLocale();
  const channelCount = useMemo(
    () =>
      Math.max(
        draftSettings?.sliderTargets.length ?? 0,
        draftSettings?.channelNames.length ?? 0,
        channels.length,
        4,
      ),
    [
      channels.length,
      draftSettings?.channelNames.length,
      draftSettings?.sliderTargets.length,
    ],
  );
  const visibleError =
    actionError ?? runtime.error ?? runtime.status?.serialError ?? null;
  const calibrationActionBusy =
    busy !== null &&
    (busy.startsWith("calibrate-") || busy.startsWith("calibrate_"));
  const calibrationRemainingMs =
    calibration && ["capture_min", "capture_max"].includes(calibration.step)
      ? Math.max(
          CALIBRATION_STEP_MS - (calibrationTick - calibration.startedAt),
          0,
        )
      : 0;
  const calibrationConfirmLockMs = calibration
    ? Math.max(calibration.confirmEnabledAt - calibrationTick, 0)
    : 0;
  const calibrationChannelLabel =
    calibration && calibration.channelIndex !== null
      ? getChannelDisplayName(draftSettings, calibration.channelIndex)
      : null;

  useEffect(() => {
    syncDocumentLanguage(currentLocale);
    document.title = m.app_title();
  }, [currentLocale]);

  async function runAction(name: string, work: () => Promise<void>) {
    setBusy(name);
    setActionError(null);
    try {
      await work();
    } catch (error) {
      setActionError(String(error));
    } finally {
      setBusy(null);
    }
  }

  async function checkForUpdates(silent: boolean) {
    if (updateCheckingRef.current) return;
    updateCheckingRef.current = true;
    setAppUpdate((current) => ({
      ...current,
      checking: true,
      error: silent ? null : current.error,
    }));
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
            return {
              ...current,
              contentLength: event.data.contentLength ?? null,
              downloadedBytes: 0,
            };
          }
          if (event.event === "Progress") {
            return {
              ...current,
              downloadedBytes: current.downloadedBytes + event.data.chunkLength,
            };
          }
          return current;
        });
      });
      await relaunch();
    } catch (error) {
      setAppUpdate((current) => ({
        ...current,
        installing: false,
        error: String(error),
      }));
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
        return {
          ...current,
          serial: { ...current.serial, comPort: fallbackPort },
        };
      });
    } catch {
      setSerialPorts([]);
    } finally {
      if (showLoading) setLoadingPorts(false);
    }
  }

  async function refreshAudioCatalog(showLoading: boolean) {
    if (showLoading) setLoadingCatalog(true);
    try {
      setAudioCatalog(await api.listAudioTargetCatalog());
    } catch {
      setAudioCatalog({
        runningProcesses: [],
        inputDevices: [],
        outputDevices: [],
        monitorDevices: [],
      });
    } finally {
      if (showLoading) setLoadingCatalog(false);
    }
  }

  function patchSettings(updater: (current: AppSettings) => AppSettings) {
    setDraftSettings((c) => {
      if (!c) return c;
      setIsDirty(true);
      return updater(c);
    });
  }

  async function connectSerial() {
    if (!draftSettings?.serial.comPort) return;
    autoConnectHandledRef.current = true;
    await runAction("connect", async () => {
      if (isDirty) {
        await api.saveSettings({ ...draftSettings, theme: "dark" });
        setIsDirty(false);
      }
      await api.connectSerial();
      await runtime.refresh();
    });
  }

  async function disconnectSerial() {
    autoConnectHandledRef.current = true;
    await runAction("disconnect", async () => {
      await api.disconnectSerial();
      await runtime.refresh();
    });
  }

  async function beginAllMixerCalibration() {
    const now = Date.now();
    setCalibration({
      mode: "all",
      channelIndex: null,
      channelCount,
      step: "await_min",
      startedAt: now,
      confirmEnabledAt: now + CALIBRATION_CONFIRM_LOCK_MS,
      result: null,
      batchResult: null,
      error: null,
    });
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
      await runAction(
        calibration.mode === "all"
          ? "calibrate-all"
          : `calibrate-start-${calibration.channelIndex}`,
        async () => {
          if (calibration.mode === "all") await api.startAllMixerCalibration();
          else if (calibration.channelIndex !== null)
            await api.startMixerCalibration(calibration.channelIndex);
          setCalibration((c) =>
            c && c.step === "await_min"
              ? {
                  ...c,
                  step: "capture_min",
                  startedAt: Date.now(),
                  confirmEnabledAt: Date.now(),
                  error: null,
                }
              : c,
          );
          setCalibrationTick(Date.now());
        },
      );
      return;
    }
    if (calibration.step === "await_max") {
      await runAction(
        calibration.mode === "all"
          ? "calibrate-all-max"
          : `calibrate-max-${calibration.channelIndex}`,
        async () => {
          await api.advanceMixerCalibrationStage();
          setCalibration((c) =>
            c && c.step === "await_max"
              ? {
                  ...c,
                  step: "capture_max",
                  startedAt: Date.now(),
                  confirmEnabledAt: Date.now(),
                  error: null,
                }
              : c,
          );
          setCalibrationTick(Date.now());
        },
      );
    }
  }

  async function closeCalibration() {
    try {
      await api.cancelMixerCalibration();
    } catch {}
    setCalibration(null);
  }

  async function handleLocaleChange(locale: string) {
    await changeLocale(locale as SupportedLocale);
  }

  if (runtime.loading || !draftSettings) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-50 font-sans">
        <div className="flex flex-col items-center gap-4 animate-in fade-in duration-1000">
          <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl">
            <img
              src="/logo.svg"
              alt={m.app_title()}
              className="w-8 h-8 animate-pulse"
            />
          </div>
          <p className="text-zinc-400 text-sm font-medium tracking-wide uppercase">
            {m.initializing_hardware()}
          </p>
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
            <img
              src="/logo.svg"
              alt={m.app_logo_alt()}
              className="w-5 h-5 shrink-0"
            />
            <h1 className="font-semibold text-lg tracking-tight text-zinc-100">
              {m.app_title()}
            </h1>
          </div>
        </div>

        <div className="p-4 flex-1 flex flex-col gap-2">
          <button
            onClick={() => setActiveTab("mixer")}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              activeTab === "mixer"
                ? "bg-indigo-500/10 text-indigo-400"
                : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50",
            )}
          >
            <SlidersVertical className="w-4 h-4" />
            {m.nav_channels()}
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              activeTab === "settings"
                ? "bg-indigo-500/10 text-indigo-400"
                : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50",
            )}
          >
            <Settings className="w-4 h-4" />
            {m.nav_configuration()}
          </button>
        </div>

        <div className="p-4 border-t border-zinc-800/60 space-y-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs text-zinc-500 font-medium">
              <span>{m.sidebar_status()}</span>
              {runtime.status?.serialConnected ? (
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />{" "}
                  {m.sidebar_live()}
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-rose-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />{" "}
                  {m.sidebar_offline()}
                </span>
              )}
            </div>
            <div className="flex justify-between items-center text-xs text-zinc-500 font-medium">
              <span>{m.sidebar_port()}</span>
              <span className="text-zinc-300">
                {draftSettings.serial.comPort || m.sidebar_unset()}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs text-zinc-500 font-medium">
              <span>{m.sidebar_channels()}</span>
              <span className="text-zinc-300">
                {m.sidebar_active_count({ count: channelCount })}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs text-zinc-500 font-medium">
              <span>{m.sidebar_version()}</span>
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
                : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 border border-emerald-500/20",
            )}
            variant="ghost"
            disabled={!draftSettings.serial.comPort || busy !== null}
            onClick={() =>
              void (runtime.status?.serialConnected
                ? disconnectSerial()
                : connectSerial())
            }
          >
            {busy === "connect" || busy === "disconnect" ? (
              <LoaderCircle className="w-4 h-4 animate-spin" />
            ) : (
              <Power className="w-4 h-4" />
            )}
            {runtime.status?.serialConnected
              ? m.device_disconnect()
              : m.device_connect()}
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
                    <h4 className="text-sm font-semibold text-rose-300">
                      {m.system_alert()}
                    </h4>
                    <p className="text-sm text-rose-200/70 mt-1">
                      {visibleError}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "mixer" && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold tracking-tight text-white">
                        {m.channels_title()}
                      </h2>
                      <p className="text-sm text-zinc-400 mt-1">
                        {m.channels_description()}
                      </p>
                    </div>
                    <Button
                      onClick={() => void beginAllMixerCalibration()}
                      disabled={
                        !runtime.status?.serialConnected ||
                        busy !== null ||
                        calibration !== null
                      }
                      className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700"
                    >
                      <Gauge className="w-4 h-4 mr-2 text-white" />
                      {m.channels_calibrate()}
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
                        hasCalibration={Boolean(
                          draftSettings.serial.mixerCalibration[index],
                        )}
                        canRecalibrate={
                          Boolean(runtime.status?.serialConnected) &&
                          busy === null &&
                          calibration === null
                        }
                        onRecalibrate={() =>
                          void beginChannelMixerCalibration(index)
                        }
                        catalog={audioCatalog}
                        loadingCatalog={loadingCatalog}
                        onTargetsChange={(next: AudioTarget[]) => {
                          patchSettings((current) => {
                            const sliderTargets = Array.from(
                              {
                                length: Math.max(
                                  current.sliderTargets.length,
                                  index + 1,
                                ),
                              },
                              (_, ti) => current.sliderTargets[ti] ?? [],
                            );
                            sliderTargets[index] = next;
                            return { ...current, sliderTargets };
                          });
                        }}
                        onChannelNameChange={(nextName: string) => {
                          patchSettings((current) => {
                            const channelNames = Array.from(
                              {
                                length: Math.max(
                                  current.channelNames.length,
                                  index + 1,
                                ),
                              },
                              (_, ti) => current.channelNames[ti] ?? "",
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
                              return current.filter(
                                (channelIndex) => channelIndex !== index,
                              );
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
                    <h2 className="text-2xl font-semibold tracking-tight text-white">
                      {m.settings_title()}
                    </h2>
                    <p className="text-sm text-zinc-400 mt-1">
                      {m.settings_description()}
                    </p>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 overflow-hidden">
                      <div className="px-5 py-4 border-b border-zinc-800/60 bg-zinc-900/50">
                        <h3 className="font-medium text-zinc-200">
                          {m.settings_language_section()}
                        </h3>
                      </div>
                      <div className="p-5 space-y-3">
                        <Label className="text-zinc-400">
                          {m.settings_language_label()}
                        </Label>
                        <Select
                          value={currentLocale}
                          onValueChange={(locale) =>
                            void handleLocaleChange(locale)
                          }
                        >
                          <SelectTrigger className="bg-zinc-950/50 border-zinc-800 text-zinc-200 h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-200">
                            {languageOptions.map((language) => (
                              <SelectItem
                                key={language.value}
                                value={language.value}
                              >
                                {language.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 overflow-hidden">
                      <div className="px-5 py-4 border-b border-zinc-800/60 bg-zinc-900/50">
                        <h3 className="font-medium text-zinc-200">
                          {m.settings_system_behavior()}
                        </h3>
                      </div>
                      <div className="p-5 space-y-6">
                        <SettingToggle
                          label={m.settings_launch_on_boot_label()}
                          desc={m.settings_launch_on_boot_desc()}
                          checked={draftSettings.startOnBoot}
                          onChange={(c) =>
                            patchSettings((s) => ({
                              ...s,
                              startOnBoot: c,
                              startHiddenOnBoot: c
                                ? s.startHiddenOnBoot
                                : false,
                            }))
                          }
                        />
                        <SettingToggle
                          label={m.settings_launch_minimized_label()}
                          desc={m.settings_launch_minimized_desc()}
                          checked={draftSettings.startHiddenOnBoot}
                          disabled={!draftSettings.startOnBoot}
                          onChange={(c) =>
                            patchSettings((s) => ({
                              ...s,
                              startHiddenOnBoot: c,
                            }))
                          }
                        />
                        <SettingToggle
                          label={m.settings_invert_sliders_label()}
                          desc={m.settings_invert_sliders_desc()}
                          checked={draftSettings.invertSliders}
                          onChange={(c) =>
                            patchSettings((s) => ({ ...s, invertSliders: c }))
                          }
                        />
                        <SettingToggle
                          label={m.settings_exponential_volume_label()}
                          desc={m.settings_exponential_volume_desc()}
                          checked={draftSettings.useExponentialVolume}
                          onChange={(c) =>
                            patchSettings((s) => ({
                              ...s,
                              useExponentialVolume: c,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/30 overflow-hidden">
                      <div className="px-5 py-4 border-b border-zinc-800/60 bg-zinc-900/50">
                        <h3 className="font-medium text-zinc-200">
                          {m.settings_hardware_interface()}
                        </h3>
                      </div>
                      <div className="p-5 space-y-6">
                        <div className="space-y-2.5">
                          <Label className="text-zinc-400">
                            {m.settings_communication_port()}
                          </Label>
                          <Select
                            value={draftSettings.serial.comPort ?? "__none__"}
                            onValueChange={(v) =>
                              patchSettings((s) => ({
                                ...s,
                                serial: {
                                  ...s.serial,
                                  comPort: v === "__none__" ? null : v,
                                },
                              }))
                            }
                          >
                            <SelectTrigger className="bg-zinc-950/50 border-zinc-800 text-zinc-200 h-10">
                              <SelectValue
                                placeholder={
                                  loadingPorts
                                    ? m.settings_scanning()
                                    : m.settings_select_port()
                                }
                              />
                            </SelectTrigger>
                            <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-200">
                              <SelectItem value="__none__">
                                {m.settings_no_port_selected()}
                              </SelectItem>
                              {serialPorts.map((p) => (
                                <SelectItem key={p} value={p}>
                                  {p}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2.5">
                          <Label className="text-zinc-400">
                            {m.settings_baud_rate()}
                          </Label>
                          <Input
                            type="number"
                            value={draftSettings.serial.baudRate}
                            className="bg-zinc-950/50 border-zinc-800 text-zinc-200 h-10"
                            onChange={(e) =>
                              patchSettings((s) => ({
                                ...s,
                                serial: {
                                  ...s.serial,
                                  baudRate:
                                    Number(e.currentTarget.value) ||
                                    s.serial.baudRate,
                                },
                              }))
                            }
                          />
                        </div>

                        <SettingToggle
                          label={m.settings_auto_reconnect_label()}
                          desc={m.settings_auto_reconnect_desc()}
                          checked={draftSettings.serial.reconnect}
                          onChange={(c) =>
                            patchSettings((s) => ({
                              ...s,
                              serial: { ...s.serial, reconnect: c },
                            }))
                          }
                        />

                        <div className="space-y-2.5">
                          <Label className="text-zinc-400">
                            {m.settings_unmapped_exclusions()}
                          </Label>
                          <Textarea
                            rows={4}
                            value={draftSettings.excludedFromUnmapped.join(
                              "\n",
                            )}
                            className="bg-zinc-950/50 border-zinc-800 text-zinc-200 resize-none"
                            onChange={(e) =>
                              patchSettings((s) => ({
                                ...s,
                                excludedFromUnmapped: e.currentTarget.value
                                  .split("\n")
                                  .map((l) => l.trim())
                                  .filter(Boolean),
                              }))
                            }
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
          confirmDisabled={
            calibrationActionBusy ||
            calibrationConfirmLockMs > 0 ||
            calibration.step === "saving"
          }
          onConfirm={() => void confirmCalibrationStep()}
          onClose={() => void closeCalibration()}
        />
      )}
    </div>
  );
}
