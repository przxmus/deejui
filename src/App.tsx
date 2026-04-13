import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { CircleAlert, LoaderCircle, SlidersHorizontal, Trash2, Upload } from "lucide-react";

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
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useRuntimeModel } from "@/hooks/useRuntime";
import * as api from "@/lib/api";
import { upsertButtonMapping } from "@/lib/mapping";
import type {
  AppSettings,
  AudioTarget,
  AudioTargetCatalog,
  AudioTargetKind,
  ButtonAction,
  ButtonMapping,
  ChannelView,
} from "@/lib/types";

const BUTTON_ACTIONS: { value: ButtonAction; label: string }[] = [
  { value: "none", label: "No action" },
  { value: "media_play_pause", label: "Play / pause" },
  { value: "media_next", label: "Next track" },
  { value: "media_previous", label: "Previous track" },
  { value: "media_stop", label: "Stop playback" },
  { value: "mute_channel", label: "Mute channel" },
  { value: "global_mute", label: "Global mute" },
  { value: "toggle_input_output", label: "Toggle I/O" },
];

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
  const autoConnectTriedRef = useRef(false);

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
    }, 1500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void refreshAudioCatalog(false);
    }, 2500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!draftSettings || !isDirty) return;
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          await api.saveSettings({ ...draftSettings, theme: "dark" });
          setActionError(null);
          setIsDirty(false);
          await runtime.refresh();
        } catch (error) {
          setActionError(error instanceof Error ? error.message : String(error));
        }
      })();
    }, 350);
    return () => window.clearTimeout(timer);
  }, [draftSettings, isDirty, runtime]);

  useEffect(() => {
    if (!draftSettings || runtime.status?.serialConnected) return;
    if (autoConnectTriedRef.current) return;
    if (!draftSettings.serial.comPort) return;
    if (!serialPorts.includes(draftSettings.serial.comPort)) return;

    autoConnectTriedRef.current = true;
    void connectSerial();
  }, [draftSettings, runtime.status?.serialConnected, serialPorts]);

  const channels = runtime.status?.channels ?? [];
  const channelCount = useMemo(() => {
    const configured = draftSettings?.sliderTargets.length ?? 0;
    const detected = channels.length;
    return Math.max(configured, detected, 4);
  }, [channels.length, draftSettings?.sliderTargets.length]);
  const buttonCount = useMemo(() => {
    const configured = draftSettings?.buttonMappings.length ?? 0;
    const detected = runtime.status?.buttonStates.length ?? 0;
    return Math.max(configured, detected);
  }, [draftSettings?.buttonMappings.length, runtime.status?.buttonStates.length]);

  const visibleError = actionError ?? runtime.error ?? runtime.status?.serialError ?? null;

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
        const selectedExists = selected ? nextPorts.includes(selected) : false;
        if (selectedExists || nextPorts.length !== 1) return current;

        setIsDirty(true);
        return {
          ...current,
          serial: {
            ...current.serial,
            comPort: nextPorts[0],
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
    await runAction("disconnect", async () => {
      await api.disconnectSerial();
      await runtime.refresh();
    });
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
            <StatusItem label="Buttons" value={buttonCount === 0 ? "Detecting..." : String(buttonCount)} />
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
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="mixer">Mixer</TabsTrigger>
            <TabsTrigger value="buttons">Buttons</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="mixer" className="space-y-4">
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
                    catalog={audioCatalog}
                    catalogLoading={loadingCatalog}
                    onTargetsChange={(next) => {
                      patchSettings((current) => {
                        const sliderTargets = [...current.sliderTargets];
                        if (sliderTargets.length <= index) {
                          sliderTargets.length = index + 1;
                        }
                        sliderTargets[index] = next;
                        return {
                          ...current,
                          sliderTargets,
                        };
                      });
                    }}
                    onSliderChange={(value) => {
                      const values = Array.from({ length: channelCount }, (_, currentIndex) =>
                        currentIndex === index
                          ? value
                          : channels.find((entry) => entry.index === currentIndex)?.level ?? 0,
                      );
                      void api.applyVirtualSliderValues(values);
                    }}
                  />
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="buttons">
            <Card>
              <CardHeader>
                <CardTitle>Hardware buttons</CardTitle>
                <CardDescription>
                  Button count is detected from incoming hardware frames.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {buttonCount === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No buttons detected yet. Press any hardware button to detect count.
                  </p>
                ) : null}
                <div className="grid gap-4 lg:grid-cols-2">
                  {Array.from({ length: buttonCount }, (_, index) => {
                    const mapping = getButtonMapping(draftSettings.buttonMappings, index);
                    const pressed = runtime.status?.buttonStates[index] ?? false;
                    return (
                      <div key={index} className="rounded-lg border bg-card p-4">
                        <div className="mb-4 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">Button {index + 1}</p>
                            <p className="text-xs text-muted-foreground">{mapping.friendlyName}</p>
                          </div>
                          <Badge variant={pressed ? "default" : "secondary"}>
                            {pressed ? "Pressed" : "Idle"}
                          </Badge>
                        </div>
                        <div className="grid gap-4">
                          <div className="space-y-2">
                            <Label>Display name</Label>
                            <Input
                              value={mapping.friendlyName}
                              onChange={(event) =>
                                patchSettings((current) => ({
                                  ...current,
                                  buttonMappings: upsertButtonMapping(current.buttonMappings, {
                                    ...mapping,
                                    friendlyName: event.currentTarget.value,
                                  }),
                                }))
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Action</Label>
                            <Select
                              value={mapping.action}
                              onValueChange={(value) =>
                                patchSettings((current) => ({
                                  ...current,
                                  buttonMappings: upsertButtonMapping(current.buttonMappings, {
                                    ...mapping,
                                    action: value as ButtonAction,
                                  }),
                                }))
                              }
                            >
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {BUTTON_ACTIONS.map((action) => (
                                  <SelectItem key={action.value} value={action.value}>
                                    {action.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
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
                    label="Disable smoothing"
                    description="Apply raw serial values."
                    checked={draftSettings.disableSmoothing}
                    onChange={(checked) =>
                      patchSettings((current) => ({ ...current, disableSmoothing: checked }))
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
                  <div className="space-y-2">
                    <Label>Exponential factor</Label>
                    <Input
                      type="number"
                      min={1}
                      step={0.1}
                      value={draftSettings.exponentialVolumeFactor}
                      onChange={(event) =>
                        patchSettings((current) => ({
                          ...current,
                          exponentialVolumeFactor: Number(event.currentTarget.value) || 1,
                        }))
                      }
                    />
                  </div>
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
                    <div className="space-y-2">
                      <Label>Button value mode</Label>
                      <Select
                        value={draftSettings.serial.buttonValueMode}
                        onValueChange={(value) =>
                          patchSettings((current) => ({
                            ...current,
                            serial: {
                              ...current.serial,
                              buttonValueMode: value as AppSettings["serial"]["buttonValueMode"],
                            },
                          }))
                        }
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="auto">Auto detect</SelectItem>
                          <SelectItem value="legacy_binary">Legacy 0/1</SelectItem>
                          <SelectItem value="extended">Extended 10000/10001</SelectItem>
                        </SelectContent>
                      </Select>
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
    </main>
  );
}

function ChannelCard({
  channel,
  channelIndex,
  targets,
  catalog,
  catalogLoading,
  onTargetsChange,
  onSliderChange,
}: {
  channel: ChannelView | undefined;
  channelIndex: number;
  targets: AudioTarget[];
  catalog: AudioTargetCatalog;
  catalogLoading: boolean;
  onTargetsChange: (targets: AudioTarget[]) => void;
  onSliderChange: (value: number) => void;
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
          <Badge variant={channel?.inlineMuted ? "destructive" : "secondary"}>
            {channel?.inlineMuted ? "Inline mute" : "Live"}
          </Badge>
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
          <Slider
            value={[channel?.level ?? 0]}
            min={0}
            max={1}
            step={0.01}
            onValueChange={(next) => onSliderChange(next[0] ?? 0)}
          />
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
                  <span className="text-sm">
                    <strong>{target.kind}</strong> {target.name}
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
                      {processOptions.map((processName) => (
                        <SelectItem key={processName} value={processName}>
                          {processName}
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

function getButtonMapping(source: ButtonMapping[], index: number): ButtonMapping {
  return source.find((mapping) => mapping.buttonIndex === index) ?? {
    buttonIndex: index,
    action: "none",
    targetChannelIndex: null,
    friendlyName: `Button ${index + 1}`,
  };
}

export default App;
