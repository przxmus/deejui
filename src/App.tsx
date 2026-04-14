import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  AppWindow,
  CircleAlert,
  Gauge,
  ListMusic,
  LoaderCircle,
  Mic,
  Monitor,
  SlidersHorizontal,
  Speaker,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useRuntimeModel } from "@/hooks/useRuntime";
import * as api from "@/lib/api";
import { audioTargetLabel } from "@/lib/targets";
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

const TARGET_KIND_OPTIONS: { value: AudioTargetKind; label: string }[] = [
  { value: "process", label: "Process (.exe)" },
  { value: "master", label: "Master" },
  { value: "system", label: "System" },
  { value: "current", label: "Current window" },
  { value: "unmapped", label: "Unmapped apps" },
  { value: "input_device", label: "Input device" },
  { value: "output_device", label: "Output device" },
  { value: "microphone", label: "Microphone" },
];

const TARGET_ICON_CLASS = "h-5 w-5 shrink-0 text-muted-foreground";
const CALIBRATION_STEP_MS = 5_000;
const CALIBRATION_CONFIRM_LOCK_MS = 3_000;

type CalibrationStep =
  | "await_min"
  | "capture_min"
  | "await_max"
  | "capture_max"
  | "saving"
  | "done";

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

function App() {
  const runtime = useRuntimeModel();
  const [activeTab, setActiveTab] = useState("mixer");
  const [draftSettings, setDraftSettings] = useState<AppSettings | null>(null);
  const [serialPorts, setSerialPorts] = useState<string[]>([]);
  const [audioCatalog, setAudioCatalog] = useState<AudioTargetCatalog>({
    runningProcesses: [],
    inputDevices: [],
    outputDevices: [],
  });
  const [loadingPorts, setLoadingPorts] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [calibration, setCalibration] = useState<CalibrationState | null>(null);
  const [calibrationTick, setCalibrationTick] = useState(() => Date.now());
  const autoConnectHandledRef = useRef(false);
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
    const timer = window.setInterval(() => {
      void refreshSerialPorts(false);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (activeTab !== "mixer") {
      return;
    }
    void refreshAudioCatalog(false);
    const timer = window.setInterval(() => {
      void refreshAudioCatalog(false);
    }, 30000);
    return () => window.clearInterval(timer);
  }, [activeTab]);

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
    if (
      !calibration ||
      (calibration.step !== "await_min" &&
        calibration.step !== "capture_min" &&
        calibration.step !== "await_max" &&
        calibration.step !== "capture_max")
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setCalibrationTick(Date.now());
    }, 100);
    return () => window.clearInterval(timer);
  }, [calibration]);

  useEffect(() => {
    if (!calibration || (calibration.step !== "capture_min" && calibration.step !== "capture_max")) {
      return;
    }
    const elapsed = calibrationTick - calibration.startedAt;
    if (elapsed < CALIBRATION_STEP_MS) {
      return;
    }

    if (calibration.step === "capture_min") {
      void (async () => {
        try {
          await api.pauseMixerCalibrationCapture();
          setCalibration((current) => {
            if (!current || current.step !== "capture_min") return current;
            const now = Date.now();
            return {
              ...current,
              step: "await_max",
              startedAt: now,
              confirmEnabledAt: now + CALIBRATION_CONFIRM_LOCK_MS,
              error: null,
            };
          });
        } catch (error) {
          setCalibration((current) => {
            if (!current) return current;
            return {
              ...current,
              step: "await_min",
              error: error instanceof Error ? error.message : String(error),
            };
          });
        }
      })();
      return;
    }

    setCalibration((current) => {
      if (!current || current.step !== "capture_max") return current;
      return { ...current, step: "saving", error: null };
    });
    void (async () => {
      try {
        if (calibration.mode === "all") {
          const batchResult = await api.completeAllMixerCalibration();
          await refreshRuntime();
          setCalibration((current) => {
            if (!current) return current;
            return {
              ...current,
              step: "done",
              startedAt: Date.now(),
              confirmEnabledAt: Date.now(),
              batchResult,
              error: null,
            };
          });
          return;
        }

        const result = await api.completeMixerCalibration();
        await refreshRuntime();
        setCalibration((current) => {
          if (!current) return current;
          return {
            ...current,
            step: "done",
            startedAt: Date.now(),
            confirmEnabledAt: Date.now(),
            result,
            error: null,
          };
        });
      } catch (error) {
        setCalibration((current) => {
          if (!current) return current;
          return {
            ...current,
            step: "await_max",
            startedAt: Date.now(),
            confirmEnabledAt: Date.now() + CALIBRATION_CONFIRM_LOCK_MS,
            error: error instanceof Error ? error.message : String(error),
          };
        });
      }
    })();
  }, [calibration, calibrationTick, refreshRuntime]);

  const channels = runtime.status?.channels ?? [];
  const channelCount = useMemo(() => {
    const configured = draftSettings?.sliderTargets.length ?? 0;
    const detected = channels.length;
    return Math.max(configured, detected, 4);
  }, [channels.length, draftSettings?.sliderTargets.length]);
  const visibleError = actionError ?? runtime.error ?? runtime.status?.serialError ?? null;
  const calibrationActionBusy =
    busy !== null && (busy.startsWith("calibrate-") || busy.startsWith("calibrate_"));
  const calibrationRemainingMs =
    calibration &&
    (calibration.step === "capture_min" || calibration.step === "capture_max")
      ? Math.max(CALIBRATION_STEP_MS - (calibrationTick - calibration.startedAt), 0)
      : 0;
  const calibrationRemainingSeconds = Math.ceil(calibrationRemainingMs / 1000);
  const calibrationConfirmLockMs = calibration
    ? Math.max(calibration.confirmEnabledAt - calibrationTick, 0)
    : 0;
  const calibrationConfirmLockSeconds = Math.ceil(calibrationConfirmLockMs / 1000);

  async function runAction(name: string, work: () => Promise<void>) {
    setBusy(name);
    setActionError(null);
    try {
      await work();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(null);
    }
  }

  async function refreshSerialPorts(showLoading: boolean) {
    if (showLoading) {
      setLoadingPorts(true);
    }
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
          serial: {
            ...current.serial,
            comPort: fallbackPort,
          },
        };
      });
    } catch {
      setSerialPorts([]);
    } finally {
      if (showLoading) {
        setLoadingPorts(false);
      }
    }
  }

  async function refreshAudioCatalog(showLoading: boolean) {
    if (showLoading) {
      setLoadingCatalog(true);
    }
    try {
      setAudioCatalog(await api.listAudioTargetCatalog());
    } catch {
      setAudioCatalog({ runningProcesses: [], inputDevices: [], outputDevices: [] });
    } finally {
      if (showLoading) {
        setLoadingCatalog(false);
      }
    }
  }

  function patchSettings(updater: (current: AppSettings) => AppSettings) {
    setDraftSettings((current) => {
      if (!current) return current;
      setIsDirty(true);
      return updater(current);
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

  async function beginMixerCalibration(channelIndex: number) {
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

  async function confirmCalibrationStep() {
    if (!calibration) {
      return;
    }

    if (calibration.step === "await_min") {
      await runAction(
        calibration.mode === "all"
          ? "calibrate-all"
          : `calibrate-start-${calibration.channelIndex}`,
        async () => {
          if (calibration.mode === "all") {
            await api.startAllMixerCalibration();
          } else if (calibration.channelIndex !== null) {
            await api.startMixerCalibration(calibration.channelIndex);
          }

          setCalibration((current) => {
            if (!current || current.step !== "await_min") return current;
            const now = Date.now();
            return {
              ...current,
              step: "capture_min",
              startedAt: now,
              confirmEnabledAt: now,
              error: null,
            };
          });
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
          setCalibration((current) => {
            if (!current || current.step !== "await_max") return current;
            const now = Date.now();
            return {
              ...current,
              step: "capture_max",
              startedAt: now,
              confirmEnabledAt: now,
              error: null,
            };
          });
          setCalibrationTick(Date.now());
        },
      );
    }
  }

  async function closeCalibration() {
    try {
      await api.cancelMixerCalibration();
    } catch {
      // No-op. Session might already be completed or not started.
    }
    setCalibration(null);
  }

  if (runtime.loading || !draftSettings) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading DeeJ UI
            </CardTitle>
            <CardDescription>Reading runtime state.</CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
        <Card>
          <CardHeader className="gap-4 border-b">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-primary" />
                  <CardTitle className="text-2xl">DeeJ UI</CardTitle>
                </div>
                <CardDescription className="max-w-2xl">Serial mixer for deej-compatible Arduino hardware.</CardDescription>
              </div>
              <Button
                onClick={() => void (runtime.status?.serialConnected ? disconnectSerial() : connectSerial())}
                disabled={!draftSettings.serial.comPort || busy !== null}
              >
                {busy === "connect" || busy === "disconnect" ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
                {runtime.status?.serialConnected ? "Disconnect" : "Connect"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 pt-6 md:grid-cols-2 xl:grid-cols-4">
            <StatusItem label="Serial" value={runtime.status?.serialConnected ? "Connected" : "Offline"} />
            <StatusItem label="Port" value={draftSettings.serial.comPort ?? "Not selected"} />
            <StatusItem label="Mixers" value={String(channelCount)} />
          </CardContent>
        </Card>

        {visibleError ? (
          <Alert variant="destructive">
            <CircleAlert className="h-4 w-4" />
            <AlertTitle>Connection problem</AlertTitle>
            <AlertDescription>{visibleError}</AlertDescription>
          </Alert>
        ) : null}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="mixer">Mixer</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="mixer" className="space-y-4">
            <div className="flex items-center justify-end">
              <Button
                variant="outline"
                onClick={() => void beginAllMixerCalibration()}
                disabled={!runtime.status?.serialConnected || busy !== null || calibration !== null}
              >
                <Gauge className="mr-2 h-4 w-4" />
                Calibrate all
              </Button>
            </div>
            <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {Array.from({ length: channelCount }, (_, index) => {
                const channel = channels.find((entry) => entry.index === index);
                const targets = draftSettings.sliderTargets[index] ?? [];
                return (
                  <ChannelCard
                    key={index}
                    channel={channel}
                    channelIndex={index}
                    targets={targets}
                    hasCalibration={Boolean(draftSettings.serial.mixerCalibration[index])}
                    catalog={audioCatalog}
                    catalogLoading={loadingCatalog}
                    calibrating={
                      busy === `calibrate-${index}` ||
                      calibration?.mode === "all" ||
                      calibration?.channelIndex === index
                    }
                    canCalibrate={Boolean(runtime.status?.serialConnected)}
                    onCalibrate={() => void beginMixerCalibration(index)}
                    onTargetsChange={(next) => {
                      patchSettings((current) => {
                        const sliderTargets = Array.from(
                          { length: Math.max(current.sliderTargets.length, index + 1) },
                          (_, targetIndex) => current.sliderTargets[targetIndex] ?? [],
                        );
                        sliderTargets[index] = next;
                        return {
                          ...current,
                          sliderTargets,
                        };
                      });
                    }}
                  />
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <div className="grid gap-4 xl:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>General</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ToggleCard
                    label="Start on system boot"
                    description="Start DeeJ UI automatically after you log in."
                    checked={draftSettings.startOnBoot}
                    onChange={(checked) =>
                      patchSettings((current) => {
                        const nextHidden = checked ? current.startHiddenOnBoot : false;
                        return {
                          ...current,
                          startOnBoot: checked,
                          startHiddenOnBoot: nextHidden,
                        };
                      })
                    }
                  />
                  <ToggleCard
                    label="Start hidden to tray"
                    description="Only applies when 'Start on system boot' is enabled."
                    checked={draftSettings.startHiddenOnBoot}
                    disabled={!draftSettings.startOnBoot}
                    onChange={(checked) =>
                      patchSettings((current) => ({ ...current, startHiddenOnBoot: checked }))
                    }
                  />
                  <ToggleCard
                    label="Invert sliders"
                    description="Flip incoming slider direction."
                    checked={draftSettings.invertSliders}
                    onChange={(checked) =>
                      patchSettings((current) => ({ ...current, invertSliders: checked }))
                    }
                  />
                  <ToggleCard
                    label="Use exponential curve"
                    description="Improve low-end precision."
                    checked={draftSettings.useExponentialVolume}
                    onChange={(checked) =>
                      patchSettings((current) => ({ ...current, useExponentialVolume: checked }))
                    }
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Serial</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Serial port</Label>
                    <Select
                      value={draftSettings.serial.comPort ?? "__none__"}
                      onValueChange={(value) =>
                        patchSettings((current) => ({
                          ...current,
                          serial: { ...current.serial, comPort: value === "__none__" ? null : value },
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={loadingPorts ? "Loading ports..." : "Select a port"} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">Select a port</SelectItem>
                        {serialPorts.map((port) => (
                          <SelectItem key={port} value={port}>{port}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Baud rate</Label>
                      <Input
                        type="number"
                        value={draftSettings.serial.baudRate}
                        onChange={(event) =>
                          patchSettings((current) => ({
                            ...current,
                            serial: {
                              ...current.serial,
                              baudRate: Number(event.currentTarget.value) || current.serial.baudRate,
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <ToggleCard
                    label="Reconnect automatically"
                    description="Retry selected serial port after disconnect."
                    checked={draftSettings.serial.reconnect}
                    onChange={(checked) =>
                      patchSettings((current) => ({
                        ...current,
                        serial: { ...current.serial, reconnect: checked },
                      }))
                    }
                  />
                  <div className="space-y-2">
                    <Label>Unmapped exclusions (one line per exe)</Label>
                    <Textarea
                      rows={5}
                      value={draftSettings.excludedFromUnmapped.join("\n")}
                      onChange={(event) =>
                        patchSettings((current) => ({
                          ...current,
                          excludedFromUnmapped: event.currentTarget.value
                            .split("\n")
                            .map((line) => line.trim())
                            .filter(Boolean),
                        }))
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      {calibration ? (
        <CalibrationOverlay
          state={calibration}
          remainingSeconds={calibrationRemainingSeconds}
          confirmLockSeconds={calibrationConfirmLockSeconds}
          confirmDisabled={
            calibrationActionBusy ||
            calibrationConfirmLockMs > 0 ||
            calibration.step === "saving"
          }
          onConfirm={() => void confirmCalibrationStep()}
          onClose={() => void closeCalibration()}
        />
      ) : null}
    </main>
  );
}

function ChannelCard({
  channel,
  channelIndex,
  targets,
  hasCalibration,
  catalog,
  catalogLoading,
  calibrating,
  canCalibrate,
  onCalibrate,
  onTargetsChange,
}: {
  channel: ChannelView | undefined;
  channelIndex: number;
  targets: AudioTarget[];
  hasCalibration: boolean;
  catalog: AudioTargetCatalog;
  catalogLoading: boolean;
  calibrating: boolean;
  canCalibrate: boolean;
  onCalibrate: () => void;
  onTargetsChange: (targets: AudioTarget[]) => void;
}) {
  const [kind, setKind] = useState<AudioTargetKind>("process");
  const [name, setName] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const kindNeedsName =
    kind === "process" || kind === "input_device" || kind === "output_device";
  const canAdd = !kindNeedsName || name.trim().length > 0;

  const processOptions = catalog.runningProcesses;
  const inputDeviceOptions = catalog.inputDevices.map((device) => device.name);
  const outputDeviceOptions = catalog.outputDevices.map((device) => device.name);

  function addTarget() {
    if (!canAdd) return;
    const normalizedName = kindNeedsName ? name.trim() : kind;
    onTargetsChange([...targets, { kind, name: normalizedName }]);
    setName("");
  }

  function removeTarget(index: number) {
    onTargetsChange(targets.filter((_, targetIndex) => targetIndex !== index));
  }

  function handleExePicked(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    setKind("process");
    setName(file.name.toLowerCase());
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Channel {channelIndex + 1}</CardTitle>
            <CardDescription>Process and device routing.</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={hasCalibration ? "default" : "outline"}>
              {hasCalibration ? "Calibrated" : "Not calibrated"}
            </Badge>
            <Badge variant={channel?.inlineMuted ? "destructive" : "secondary"}>
              {channel?.inlineMuted ? "Inline mute" : "Live"}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={onCalibrate}
              disabled={!canCalibrate || calibrating}
            >
              {calibrating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Gauge className="mr-2 h-4 w-4" />}
              Calibrate
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Preview volume</Label>
            <span className="text-sm text-muted-foreground">
              {Math.round((channel?.level ?? 0) * 100)}%
            </span>
          </div>
          <Progress value={(channel?.smoothedLevel ?? 0) * 100} />
        </div>

        <Separator />

        <div className="space-y-3">
          <Label>Targets</Label>
          {targets.length === 0 ? (
            <p className="text-sm text-muted-foreground">No targets mapped.</p>
          ) : (
            <div className="space-y-2">
              {targets.map((target, index) => (
                <div
                  key={`${target.kind}-${target.name}-${index}`}
                  className="flex items-center justify-between rounded-md border px-3 py-2"
                >
                  <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                    <TargetIcon target={target} catalog={catalog} />
                    <span className="truncate">{audioTargetLabel(target)}</span>
                  </span>
                  <Button variant="ghost" size="icon" onClick={() => removeTarget(index)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-md border bg-card p-3">
            <div className="grid gap-2 md:grid-cols-3">
              <div className="space-y-1">
                <Label>Type</Label>
                <Select value={kind} onValueChange={(value) => setKind(value as AudioTargetKind)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TARGET_KIND_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1 md:col-span-2">
                <Label>Name</Label>
                {kind === "process" ? (
                  <Select
                    value={name || "__none__"}
                    onValueChange={(value) => setName(value === "__none__" ? "" : value)}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={catalogLoading ? "Refreshing process list..." : "Select running process"}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">Select running process</SelectItem>
                      {processOptions.map((processItem) => (
                        <SelectItem key={`${processItem.processName}-${processItem.windowTitle}`} value={processItem.processName}>
                          <div className="flex items-center gap-2">
                            {processItem.iconDataUrl ? (
                              <img
                                src={processItem.iconDataUrl}
                                alt=""
                                className="process-icon-soft h-5 w-5 rounded-sm"
                                aria-hidden="true"
                              />
                            ) : (
                              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-muted text-[10px] font-semibold">
                                {processItem.iconLetter}
                              </span>
                            )}
                            <span>{processItem.windowTitle}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : kind === "input_device" ? (
                  <Select
                    value={name || "__none__"}
                    onValueChange={(value) => setName(value === "__none__" ? "" : value)}
                  >
                    <SelectTrigger><SelectValue placeholder="Select input device" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">Select input device</SelectItem>
                      {inputDeviceOptions.map((deviceName) => (
                        <SelectItem key={deviceName} value={deviceName}>
                          {deviceName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : kind === "output_device" ? (
                  <Select
                    value={name || "__none__"}
                    onValueChange={(value) => setName(value === "__none__" ? "" : value)}
                  >
                    <SelectTrigger><SelectValue placeholder="Select output device" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">Select output device</SelectItem>
                      {outputDeviceOptions.map((deviceName) => (
                        <SelectItem key={deviceName} value={deviceName}>
                          {deviceName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input value={kind} disabled />
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".exe"
                  className="hidden"
                  onChange={handleExePicked}
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={kind !== "process"}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Choose .exe file
                </Button>
              </div>
              <Button onClick={addTarget} disabled={!canAdd}>
                Add target
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CalibrationOverlay({
  state,
  remainingSeconds,
  confirmLockSeconds,
  confirmDisabled,
  onConfirm,
  onClose,
}: {
  state: CalibrationState;
  remainingSeconds: number;
  confirmLockSeconds: number;
  confirmDisabled: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const isAllCalibration = state.mode === "all";
  const confirmVisible = state.step === "await_min" || state.step === "await_max";
  const isCapturing = state.step === "capture_min" || state.step === "capture_max";
  const title = isAllCalibration
    ? "All mixers calibration"
    : `Mixer ${state.channelIndex !== null ? state.channelIndex + 1 : "?"} calibration`;
  const waitingText =
    state.step === "await_min"
      ? isAllCalibration
        ? "Set every dial to minimum, then confirm to start a 5-second stability capture."
        : "Set this dial to minimum, then confirm to start a 5-second stability capture."
      : state.step === "capture_min"
        ? isAllCalibration
          ? "Keep every dial at minimum and do not move it."
          : "Keep the dial at minimum and do not move it."
        : state.step === "await_max"
          ? isAllCalibration
            ? "Set every dial to maximum, then confirm to start a 5-second stability capture."
            : "Set this dial to maximum, then confirm to start a 5-second stability capture."
          : state.step === "capture_max"
            ? isAllCalibration
              ? "Keep every dial at maximum and do not move it."
              : "Keep the dial at maximum and do not move it."
            : state.step === "saving"
              ? isAllCalibration
                ? "Building adaptive profiles from captured samples."
                : "Building adaptive profile from captured samples."
              : isAllCalibration
                ? "Calibration profiles were saved for every mixer."
                : "Calibration profile was saved for this mixer.";
  const stepLabel =
    state.step === "await_min"
      ? isAllCalibration
        ? "Step 1 of 2: Set all minimums and confirm"
        : "Step 1 of 2: Set minimum and confirm"
      : state.step === "capture_min"
        ? isAllCalibration
          ? "Step 1 of 2: Capturing all minimums"
          : "Step 1 of 2: Capturing minimum"
        : state.step === "await_max"
          ? isAllCalibration
            ? "Step 2 of 2: Set all maximums and confirm"
            : "Step 2 of 2: Set maximum and confirm"
          : state.step === "capture_max"
            ? isAllCalibration
              ? "Step 2 of 2: Capturing all maximums"
              : "Step 2 of 2: Capturing maximum"
            : state.step === "saving"
              ? isAllCalibration
                ? "Processing profiles"
                : "Processing profile"
              : "Calibration complete";
  const batchSummary =
    state.batchResult && state.batchResult.results.length > 0
      ? state.batchResult.results.reduce(
          (acc, entry) => {
            acc.count += 1;
            acc.effectiveRange += entry.result.quality.effectiveRange;
            acc.minJitter += entry.result.quality.minJitter;
            acc.maxJitter += entry.result.quality.maxJitter;
            return acc;
          },
          { count: 0, effectiveRange: 0, minJitter: 0, maxJitter: 0 },
        )
      : null;
  const batchAverage =
    batchSummary && batchSummary.count > 0
      ? {
          effectiveRange: batchSummary.effectiveRange / batchSummary.count,
          minJitter: batchSummary.minJitter / batchSummary.count,
          maxJitter: batchSummary.maxJitter / batchSummary.count,
        }
      : null;

  return (
    <div className="calibration-cinematic fixed inset-0 z-50">
      <div className="calibration-grain absolute inset-0" />
      <div className="relative z-10 flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-4xl rounded-3xl border border-white/20 bg-black/35 p-6 shadow-2xl backdrop-blur-xl md:p-10">
          <p className="text-sm uppercase tracking-[0.32em] text-white/70">{stepLabel}</p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight text-white md:text-5xl">
            {title}
          </h2>
          <p className="mt-4 max-w-2xl text-base text-white/80 md:text-lg">{waitingText}</p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/20 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-white/60">Timer</p>
              <p className="mt-2 text-4xl font-semibold text-white">
                {isCapturing ? `${remainingSeconds}s` : "--"}
              </p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/5 p-4 md:col-span-2">
              <p className="text-xs uppercase tracking-[0.24em] text-white/60">What is measured</p>
              <p className="mt-2 text-white/85">
                {isAllCalibration
                  ? "Real dial ranges and micro-jitter are learned for every mixer at once, then mapped to stable 0-100% output with edge snap and noise gating."
                  : "Real dial range and micro-jitter are learned for this mixer, then mapped to stable 0-100% output with edge snap and noise gating."}
              </p>
            </div>
          </div>

          {state.error ? (
            <p className="mt-6 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-100">
              {state.error}
            </p>
          ) : null}

          {state.step === "done" && (state.result || state.batchResult) ? (
            <div className="mt-6 rounded-2xl border border-emerald-300/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
              {state.result ? (
                <p>
                  Effective range: {(state.result.quality.effectiveRange * 100).toFixed(1)}%, min
                  jitter: {(state.result.quality.minJitter * 100).toFixed(2)}%, max jitter:{" "}
                  {(state.result.quality.maxJitter * 100).toFixed(2)}%.
                </p>
              ) : null}
              {state.batchResult ? (
                <p>
                  Saved {batchSummary?.count ?? 0} calibration profiles.
                  {batchAverage ? (
                    <>
                      {" "}
                      Average effective range: {(batchAverage.effectiveRange * 100).toFixed(1)}%,
                      min jitter: {(batchAverage.minJitter * 100).toFixed(2)}%, max jitter:{" "}
                      {(batchAverage.maxJitter * 100).toFixed(2)}%.
                    </>
                  ) : null}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="mt-8 flex items-center justify-end">
            {confirmVisible ? (
              <Button className="mr-2" onClick={onConfirm} disabled={confirmDisabled}>
                {confirmLockSeconds > 0 ? `Read first (${confirmLockSeconds}s)` : "Confirm position"}
              </Button>
            ) : null}
            <Button
              variant={state.step === "done" ? "default" : "outline"}
              onClick={onClose}
              disabled={state.step === "saving" || isCapturing}
            >
              {state.step === "done" ? "Finish" : "Cancel"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TargetIcon({
  target,
  catalog,
}: {
  target: AudioTarget;
  catalog: AudioTargetCatalog;
}) {
  if (target.kind === "process") {
    const processItem = catalog.runningProcesses.find(
      (item) => item.processName.toLowerCase() === target.name.toLowerCase(),
    );
    if (processItem?.iconDataUrl) {
      return (
        <img
          src={processItem.iconDataUrl}
          alt=""
          className="process-icon-soft h-5 w-5 shrink-0 rounded-sm"
          aria-hidden="true"
        />
      );
    }

    return <AppWindow className={TARGET_ICON_CLASS} aria-hidden="true" />;
  }

  if (target.kind === "master") return <Volume2 className={TARGET_ICON_CLASS} aria-hidden="true" />;
  if (target.kind === "system") return <Monitor className={TARGET_ICON_CLASS} aria-hidden="true" />;
  if (target.kind === "input_device" || target.kind === "microphone") {
    return <Mic className={TARGET_ICON_CLASS} aria-hidden="true" />;
  }
  if (target.kind === "output_device") return <Speaker className={TARGET_ICON_CLASS} aria-hidden="true" />;
  if (target.kind === "unmapped") return <ListMusic className={TARGET_ICON_CLASS} aria-hidden="true" />;

  return <AppWindow className={TARGET_ICON_CLASS} aria-hidden="true" />;
}

function StatusItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="mb-2 text-sm text-muted-foreground">{label}</p>
      <Badge variant="outline">{value}</Badge>
    </div>
  );
}

function ToggleCard({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border bg-card p-4">
      <div className="space-y-1">
        <Label>{label}</Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </div>
  );
}

export default App;
