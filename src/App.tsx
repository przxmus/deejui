import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  CircleAlert,
  CircleCheckBig,
  LoaderCircle,
  RefreshCcw,
  Save,
  SlidersHorizontal,
  Trash2,
  Upload,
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
  const [channelTargetsDraft, setChannelTargetsDraft] = useState<
    Record<number, AudioTarget[]>
  >({});
  const [loadingPorts, setLoadingPorts] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!runtime.settings) return;
    setDraftSettings(runtime.settings);
    setChannelTargetsDraft(
      Object.fromEntries(
        runtime.settings.sliderTargets.map((targets, index) => [index, [...targets]]),
      ),
    );
  }, [runtime.settings]);

  useEffect(() => {
    void refreshSerialPorts(true);
    void refreshAudioCatalog();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void refreshSerialPorts(false);
    }, 1500);

    return () => window.clearInterval(timer);
  }, [runtime.status?.serialConnected]);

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

  async function runAction(name: string, work: () => Promise<void>, message?: string) {
    setBusy(name);
    setActionError(null);
    try {
      await work();
      setActionMessage(message ?? null);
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
        if (!current) return current;
        if (runtime.status?.serialConnected) return current;
        const selected = current.serial.comPort;
        const selectedExists = selected ? nextPorts.includes(selected) : false;
        if (selectedExists) return current;
        if (nextPorts.length !== 1) return current;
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

  async function refreshAudioCatalog() {
    setLoadingCatalog(true);
    try {
      setAudioCatalog(await api.listAudioTargetCatalog());
    } finally {
      setLoadingCatalog(false);
    }
  }

  function patchSettings(updater: (current: AppSettings) => AppSettings) {
    setDraftSettings((current) => (current ? updater(current) : current));
  }

  async function saveSettings(message?: string) {
    if (!draftSettings) return;
    await runAction(
      "save-settings",
      async () => {
        await api.saveSettings({ ...draftSettings, theme: "dark" });
        await runtime.refresh();
      },
      message,
    );
  }

  async function connectSerial() {
    if (!draftSettings) return;
    await runAction(
      "connect",
      async () => {
        await api.saveSettings({ ...draftSettings, theme: "dark" });
        await api.connectSerial();
        await runtime.refresh();
        await refreshAudioCatalog();
      },
      "Serial connection started.",
    );
  }

  async function disconnectSerial() {
    await runAction(
      "disconnect",
      async () => {
        await api.disconnectSerial();
        await runtime.refresh();
      },
      "Serial connection stopped.",
    );
  }

  if (runtime.loading || !draftSettings) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <Card className="w-full max-w-md border border-border/70">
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
        <Card className="border border-border/70">
          <CardHeader className="gap-4 border-b border-border/70">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-primary" />
                  <CardTitle className="text-2xl">DeeJ UI</CardTitle>
                </div>
                <CardDescription className="max-w-2xl">
                  Serial mixer for deej-compatible Arduino hardware.
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => void refreshSerialPorts(true)}
                  disabled={loadingPorts || busy !== null}
                >
                  {loadingPorts ? (
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCcw className="mr-2 h-4 w-4" />
                  )}
                  Refresh ports
                </Button>
                <Button
                  variant="outline"
                  onClick={() => void refreshAudioCatalog()}
                  disabled={loadingCatalog || busy !== null}
                >
                  {loadingCatalog ? (
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCcw className="mr-2 h-4 w-4" />
                  )}
                  Refresh processes
                </Button>
                <Button onClick={() => void connectSerial()} disabled={!draftSettings.serial.comPort || busy !== null}>
                  Connect
                </Button>
                <Button variant="secondary" onClick={() => void disconnectSerial()} disabled={busy !== null}>
                  Disconnect
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 pt-6 md:grid-cols-2 xl:grid-cols-4">
            <StatusItem label="Serial" value={runtime.status?.serialConnected ? "Connected" : "Offline"} />
            <StatusItem label="Port" value={draftSettings.serial.comPort ?? "Not selected"} />
            <StatusItem label="Mixers" value={String(channelCount)} />
            <StatusItem label="Buttons" value={String(buttonCount)} />
          </CardContent>
        </Card>

        {visibleError ? (
          <Alert variant="destructive">
            <CircleAlert className="h-4 w-4" />
            <AlertTitle>Connection problem</AlertTitle>
            <AlertDescription>{visibleError}</AlertDescription>
          </Alert>
        ) : null}

        {actionMessage ? (
          <Alert>
            <CircleCheckBig className="h-4 w-4" />
            <AlertTitle>Done</AlertTitle>
            <AlertDescription>{actionMessage}</AlertDescription>
          </Alert>
        ) : null}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="mixer">Mixer</TabsTrigger>
            <TabsTrigger value="buttons">Buttons</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="mixer">
            <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {Array.from({ length: channelCount }, (_, index) => {
                const channel = channels.find((entry) => entry.index === index);
                const targets = channelTargetsDraft[index] ?? [];
                return (
                  <ChannelCard
                    key={index}
                    channel={channel}
                    channelIndex={index}
                    targets={targets}
                    catalog={audioCatalog}
                    busy={busy === `channel-save-${index}` || busy === `channel-mute-${index}`}
                    onTargetsChange={(next) =>
                      setChannelTargetsDraft((current) => ({ ...current, [index]: next }))
                    }
                    onSaveTargets={() =>
                      void runAction(
                        `channel-save-${index}`,
                        async () => {
                          await api.setChannelTargets(index, targets);
                          await runtime.refresh();
                        },
                        `Saved targets for channel ${index + 1}.`,
                      )
                    }
                    onSliderChange={(value) => {
                      const values = Array.from({ length: channelCount }, (_, currentIndex) =>
                        currentIndex === index
                          ? value
                          : channels.find((entry) => entry.index === currentIndex)?.level ?? 0,
                      );
                      void api.applyVirtualSliderValues(values);
                    }}
                    onMuteChange={(muted) =>
                      void runAction(
                        `channel-mute-${index}`,
                        async () => {
                          await api.setChannelMute(index, muted);
                          await runtime.refresh();
                        },
                        `Channel ${index + 1} updated.`,
                      )
                    }
                  />
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="buttons">
            <Card className="border border-border/70">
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
                      <div key={index} className="rounded-lg border border-border/70 bg-muted/20 p-4">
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
                <div className="flex justify-end">
                  <Button onClick={() => void saveSettings("Saved button mappings.")} disabled={busy !== null}>
                    <Save className="mr-2 h-4 w-4" />
                    Save button mappings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <div className="grid gap-4 xl:grid-cols-2">
              <Card className="border border-border/70">
                <CardHeader>
                  <CardTitle>General</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ToggleCard
                    label="Start on boot"
                    description="Register the app in system autostart."
                    checked={draftSettings.startOnBoot}
                    onChange={(checked) => patchSettings((current) => ({ ...current, startOnBoot: checked }))}
                  />
                  <ToggleCard
                    label="Start hidden on boot"
                    description="Launch straight to tray when started automatically."
                    checked={draftSettings.startHiddenOnBoot}
                    onChange={(checked) =>
                      patchSettings((current) => ({ ...current, startHiddenOnBoot: checked }))
                    }
                  />
                  <ToggleCard
                    label="Invert sliders"
                    description="Flip incoming slider direction."
                    checked={draftSettings.invertSliders}
                    onChange={(checked) => patchSettings((current) => ({ ...current, invertSliders: checked }))}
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

              <Card className="border border-border/70">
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
                      <SelectTrigger><SelectValue /></SelectTrigger>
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
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={() => void runtime.refresh()} disabled={busy !== null}>
                Reload runtime
              </Button>
              <Button onClick={() => void saveSettings("Settings saved.")} disabled={busy !== null}>
                <Save className="mr-2 h-4 w-4" />
                Save settings
              </Button>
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
  busy,
  onTargetsChange,
  onSaveTargets,
  onSliderChange,
  onMuteChange,
}: {
  channel: ChannelView | undefined;
  channelIndex: number;
  targets: AudioTarget[];
  catalog: AudioTargetCatalog;
  busy: boolean;
  onTargetsChange: (targets: AudioTarget[]) => void;
  onSaveTargets: () => void;
  onSliderChange: (value: number) => void;
  onMuteChange: (muted: boolean) => void;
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
    <Card className="border border-border/70">
      <CardHeader className="border-b border-border/70">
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
          <Slider value={[channel?.level ?? 0]} min={0} max={1} step={0.01} onValueChange={(next) => onSliderChange(next[0] ?? 0)} />
          <Progress value={(channel?.smoothedLevel ?? 0) * 100} />
        </div>

        <ToggleCard
          label="Mute channel"
          description="Mute all mapped targets for this channel."
          checked={channel?.muted ?? false}
          onChange={onMuteChange}
        />

        <Separator />
        <div className="space-y-3">
          <Label>Targets</Label>
          {targets.length === 0 ? (
            <p className="text-sm text-muted-foreground">No targets mapped.</p>
          ) : (
            <div className="space-y-2">
              {targets.map((target, index) => (
                <div key={`${target.kind}-${target.name}-${index}`} className="flex items-center justify-between rounded-md border border-border/70 px-3 py-2">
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

          <div className="rounded-md border border-border/70 bg-muted/20 p-3">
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
                  <Select value={name || "__none__"} onValueChange={(value) => setName(value === "__none__" ? "" : value)}>
                    <SelectTrigger><SelectValue placeholder="Select running process" /></SelectTrigger>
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
                  <Select value={name || "__none__"} onValueChange={(value) => setName(value === "__none__" ? "" : value)}>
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
                  <Select value={name || "__none__"} onValueChange={(value) => setName(value === "__none__" ? "" : value)}>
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

          <div className="flex justify-end">
            <Button variant="outline" onClick={onSaveTargets} disabled={busy}>
              {busy ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save targets
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/70 bg-muted/20 p-4">
      <p className="mb-2 text-sm text-muted-foreground">{label}</p>
      <Badge variant="outline">{value}</Badge>
    </div>
  );
}

function ToggleCard({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-border/70 bg-muted/20 p-4">
      <div className="space-y-1">
        <Label>{label}</Label>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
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
