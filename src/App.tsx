import { useEffect, useMemo, useState } from "react";
import {
  CircleAlert,
  CircleCheckBig,
  LoaderCircle,
  RefreshCcw,
  Save,
  SlidersHorizontal,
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
import {
  parseTargetsText,
  serializeTargetsText,
  upsertButtonMapping,
} from "@/lib/mapping";
import type {
  AppSettings,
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

function App() {
  const runtime = useRuntimeModel();
  const [draftSettings, setDraftSettings] = useState<AppSettings | null>(null);
  const [serialPorts, setSerialPorts] = useState<string[]>([]);
  const [loadingPorts, setLoadingPorts] = useState(false);
  const [targetDrafts, setTargetDrafts] = useState<Record<number, string>>({});
  const [renameInputs, setRenameInputs] = useState<Record<string, string>>({});
  const [newProfileName, setNewProfileName] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!runtime.settings) return;
    setDraftSettings(runtime.settings);
    setTargetDrafts(
      Object.fromEntries(
        runtime.settings.sliderTargets.map((targets, index) => [
          index,
          serializeTargetsText(targets),
        ]),
      ),
    );
  }, [runtime.settings]);

  useEffect(() => {
    void refreshPorts();
  }, []);

  const channels = runtime.status?.channels ?? [];
  const channelCount = useMemo(() => {
    const configured = draftSettings?.sliderTargets.length ?? 0;
    return Math.max(channels.length, configured, 4);
  }, [channels.length, draftSettings?.sliderTargets.length]);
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

  async function refreshPorts() {
    setLoadingPorts(true);
    try {
      setSerialPorts(await api.listSerialPorts());
    } catch {
      setSerialPorts([]);
    } finally {
      setLoadingPorts(false);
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
            <CardDescription>Reading runtime state and profiles.</CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
        <Card className="border border-border/70">
          <CardHeader className="gap-4 border-b border-border/70">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-primary" />
                  <CardTitle className="text-2xl">DeeJ UI</CardTitle>
                </div>
                <CardDescription className="max-w-2xl">
                  Serial-only desktop mixer for deej-compatible Arduino hardware.
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" onClick={() => void refreshPorts()} disabled={loadingPorts || busy !== null}>
                  {loadingPorts ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCcw className="mr-2 h-4 w-4" />}
                  Refresh ports
                </Button>
                <Button variant="outline" onClick={() => void api.showMainWindow()} disabled={busy !== null}>
                  Focus window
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
            <StatusItem label="Channels" value={String(channelCount)} />
            <StatusItem label="Profiles" value={String(runtime.profiles?.profiles.length ?? 0)} />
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

        <Tabs defaultValue="mixer">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
            <TabsTrigger value="mixer">Mixer</TabsTrigger>
            <TabsTrigger value="profiles">Profiles</TabsTrigger>
            <TabsTrigger value="buttons">Buttons</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="mixer">
            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: channelCount }, (_, index) => {
                const channel = channels.find((entry) => entry.index === index);
                return (
                  <ChannelCard
                    key={index}
                    channelIndex={index}
                    channel={channel}
                    value={targetDrafts[index] ?? ""}
                    busy={busy === `targets-${index}` || busy === `mute-${index}`}
                    onValueChange={(value) =>
                      setTargetDrafts((current) => ({ ...current, [index]: value }))
                    }
                    onSave={() =>
                      void runAction(
                        `targets-${index}`,
                        async () => {
                          await api.setChannelTargets(index, parseTargetsText(targetDrafts[index] ?? ""));
                          await runtime.refresh();
                        },
                        `Saved routing for channel ${index + 1}.`,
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
                        `mute-${index}`,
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

          <TabsContent value="profiles">
            <div className="grid gap-4 xl:grid-cols-[1fr_1.8fr]">
              <Card className="border border-border/70">
                <CardHeader>
                  <CardTitle>Create profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Profile name</Label>
                    <Input value={newProfileName} onChange={(event) => setNewProfileName(event.currentTarget.value)} placeholder="Streaming" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => void runAction("create-copy", async () => {
                      if (!newProfileName.trim()) return;
                      await api.createProfile(newProfileName.trim(), true);
                      await runtime.refresh();
                      setNewProfileName("");
                    }, "Profile created.")} disabled={busy !== null}>
                      Create from current
                    </Button>
                    <Button variant="secondary" onClick={() => void runAction("create-blank", async () => {
                      if (!newProfileName.trim()) return;
                      await api.createProfile(newProfileName.trim(), false);
                      await runtime.refresh();
                      setNewProfileName("");
                    }, "Profile created.")} disabled={busy !== null}>
                      Create blank
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-border/70">
                <CardHeader>
                  <CardTitle>Saved profiles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {(runtime.profiles?.profiles ?? []).map((profile) => {
                    const active = runtime.profiles?.activeProfileName === profile.name;
                    return (
                      <div key={profile.name} className="rounded-lg border border-border/70 bg-muted/20 p-4">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant={active ? "default" : "secondary"}>{active ? "Active" : "Saved"}</Badge>
                              <span className="text-sm font-medium">{profile.name}</span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Updated {new Date(profile.updatedAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Button variant="outline" onClick={() => void runAction(`activate-${profile.name}`, async () => {
                              await api.switchProfile(profile.name);
                              await runtime.refresh();
                            }, `Activated ${profile.name}.`)} disabled={busy !== null}>
                              Activate
                            </Button>
                            <Button variant="secondary" onClick={() => void runAction(`delete-${profile.name}`, async () => {
                              await api.deleteProfile(profile.name);
                              await runtime.refresh();
                            }, `Deleted ${profile.name}.`)} disabled={busy !== null}>
                              Delete
                            </Button>
                          </div>
                        </div>
                        <Separator className="my-4" />
                        <div className="flex flex-col gap-2 md:flex-row">
                          <Input
                            value={renameInputs[profile.name] ?? ""}
                            onChange={(event) =>
                              setRenameInputs((current) => ({ ...current, [profile.name]: event.currentTarget.value }))
                            }
                            placeholder="Rename profile"
                          />
                          <Button variant="outline" onClick={() => void runAction(`rename-${profile.name}`, async () => {
                            const nextName = renameInputs[profile.name]?.trim();
                            if (!nextName) return;
                            await api.renameProfile(profile.name, nextName);
                            await runtime.refresh();
                            setRenameInputs((current) => ({ ...current, [profile.name]: "" }));
                          }, `Renamed ${profile.name}.`)} disabled={busy !== null}>
                            Rename
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="buttons">
            <Card className="border border-border/70">
              <CardHeader>
                <CardTitle>Hardware buttons</CardTitle>
                <CardDescription>Supports both `10000/10001` and legacy `0/1` frames.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 lg:grid-cols-2">
                  {Array.from({ length: 8 }, (_, index) => {
                    const mapping = getButtonMapping(draftSettings.buttonMappings, index);
                    const pressed = runtime.status?.buttonStates[index] ?? false;
                    return (
                      <div key={index} className="rounded-lg border border-border/70 bg-muted/20 p-4">
                        <div className="mb-4 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium">Button {index + 1}</p>
                            <p className="text-xs text-muted-foreground">{mapping.friendlyName}</p>
                          </div>
                          <Badge variant={pressed ? "default" : "secondary"}>{pressed ? "Pressed" : "Idle"}</Badge>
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
                          <div className="space-y-2">
                            <Label>Target channel</Label>
                            <Select
                              value={mapping.targetChannelIndex === null ? "__none__" : String(mapping.targetChannelIndex)}
                              onValueChange={(value) =>
                                patchSettings((current) => ({
                                  ...current,
                                  buttonMappings: upsertButtonMapping(current.buttonMappings, {
                                    ...mapping,
                                    targetChannelIndex: value === "__none__" ? null : Number(value),
                                  }),
                                }))
                              }
                            >
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="__none__">No target</SelectItem>
                                {Array.from({ length: channelCount }, (_, channelIndex) => (
                                  <SelectItem key={channelIndex} value={String(channelIndex)}>
                                    Channel {channelIndex + 1}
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
                    description="Flip the incoming slider direction."
                    checked={draftSettings.invertSliders}
                    onChange={(checked) => patchSettings((current) => ({ ...current, invertSliders: checked }))}
                  />
                  <ToggleCard
                    label="Disable smoothing"
                    description="Apply raw serial values without interpolation."
                    checked={draftSettings.disableSmoothing}
                    onChange={(checked) =>
                      patchSettings((current) => ({ ...current, disableSmoothing: checked }))
                    }
                  />
                  <ToggleCard
                    label="Use exponential curve"
                    description="Improve fine control at lower volumes."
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
                    description="Retry the selected serial port after disconnect."
                    checked={draftSettings.serial.reconnect}
                    onChange={(checked) =>
                      patchSettings((current) => ({
                        ...current,
                        serial: { ...current.serial, reconnect: checked },
                      }))
                    }
                  />
                </CardContent>
              </Card>

              <Card className="border border-border/70">
                <CardHeader>
                  <CardTitle>Overlay</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ToggleCard
                    label="Enable overlay"
                    description="Show the compact preview after updates."
                    checked={draftSettings.overlay.enabled}
                    onChange={(checked) =>
                      patchSettings((current) => ({
                        ...current,
                        overlay: { ...current.overlay, enabled: checked },
                      }))
                    }
                  />
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Timeout (seconds)</Label>
                      <Input
                        type="number"
                        min={0}
                        value={draftSettings.overlay.timeoutSeconds}
                        onChange={(event) =>
                          patchSettings((current) => ({
                            ...current,
                            overlay: {
                              ...current.overlay,
                              timeoutSeconds: Number(event.currentTarget.value) || 0,
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Opacity</Label>
                      <Input
                        type="number"
                        min={0.1}
                        max={1}
                        step={0.05}
                        value={draftSettings.overlay.opacity}
                        onChange={(event) =>
                          patchSettings((current) => ({
                            ...current,
                            overlay: {
                              ...current.overlay,
                              opacity: Number(event.currentTarget.value) || 0.85,
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-border/70">
                <CardHeader>
                  <CardTitle>Unmapped exclusions</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    rows={8}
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

      <OverlayPreview
        channels={channels}
        enabled={draftSettings.overlay.enabled}
        opacity={draftSettings.overlay.opacity}
        timeoutSeconds={draftSettings.overlay.timeoutSeconds}
      />
    </main>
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

function ChannelCard({
  channel,
  channelIndex,
  value,
  busy,
  onValueChange,
  onSave,
  onSliderChange,
  onMuteChange,
}: {
  channel: ChannelView | undefined;
  channelIndex: number;
  value: string;
  busy: boolean;
  onValueChange: (value: string) => void;
  onSave: () => void;
  onSliderChange: (value: number) => void;
  onMuteChange: (muted: boolean) => void;
}) {
  return (
    <Card className="border border-border/70">
      <CardHeader className="border-b border-border/70">
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>Channel {channelIndex + 1}</CardTitle>
            <CardDescription>`kind:name` per line</CardDescription>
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
            <span className="text-sm text-muted-foreground">{Math.round((channel?.level ?? 0) * 100)}%</span>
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
        <div className="space-y-2">
          <Label>Targets</Label>
          <Textarea
            rows={6}
            value={value}
            onChange={(event) => onValueChange(event.currentTarget.value)}
            placeholder={"process:obs64.exe\nmaster:\nunmapped:"}
          />
          <div className="flex justify-end">
            <Button variant="outline" onClick={onSave} disabled={busy}>
              {busy ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save routing
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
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

function OverlayPreview({
  channels,
  enabled,
  opacity,
  timeoutSeconds,
}: {
  channels: ChannelView[];
  enabled: boolean;
  opacity: number;
  timeoutSeconds: number;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return;
    }
    setVisible(true);
    if (timeoutSeconds <= 0) return;
    const timer = window.setTimeout(() => setVisible(false), timeoutSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [channels, enabled, timeoutSeconds]);

  if (!enabled || !visible || channels.length === 0) return null;

  return (
    <aside className="pointer-events-none fixed right-4 bottom-4 z-50 w-72 rounded-xl border border-border/70 bg-card/95 p-4 shadow-2xl" style={{ opacity }}>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium">Overlay preview</p>
        <Badge variant="secondary">Active</Badge>
      </div>
      <div className="space-y-3">
        {channels.slice(0, 8).map((channel) => (
          <div key={channel.index} className="space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Channel {channel.index + 1}</span>
              <span>{Math.round(channel.level * 100)}%</span>
            </div>
            <Progress value={channel.level * 100} />
          </div>
        ))}
      </div>
    </aside>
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
