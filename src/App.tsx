import { useEffect, useMemo, useState } from "react";

import * as api from "@/lib/api";
import { useRuntimeModel } from "@/hooks/useRuntime";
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
  ConnectionMode,
} from "@/lib/types";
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

const BUTTON_ACTIONS: ButtonAction[] = [
  "none",
  "media_play_pause",
  "media_next",
  "media_previous",
  "media_stop",
  "mute_channel",
  "global_mute",
  "toggle_input_output",
];

function App() {
  const runtime = useRuntimeModel();
  const [draftSettings, setDraftSettings] = useState<AppSettings | null>(null);
  const [serialPorts, setSerialPorts] = useState<string[]>([]);
  const [newProfileName, setNewProfileName] = useState("");
  const [renameInputs, setRenameInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    if (runtime.settings) {
      setDraftSettings(runtime.settings);
    }
  }, [runtime.settings]);

  useEffect(() => {
    void api.listSerialPorts().then(setSerialPorts).catch(() => setSerialPorts([]));
  }, []);

  const channelCount = useMemo(() => {
    if (runtime.status) {
      return Math.max(runtime.status.channels.length, draftSettings?.sliderTargets.length ?? 0);
    }
    return draftSettings?.sliderTargets.length ?? 0;
  }, [draftSettings?.sliderTargets.length, runtime.status]);

  const channels = useMemo<ChannelView[]>(() => {
    if (!runtime.status) {
      return [];
    }
    return runtime.status.channels;
  }, [runtime.status]);

  async function saveSettings(next: AppSettings) {
    await api.saveSettings(next);
    await runtime.refresh();
  }

  async function updateSettings(
    updater: (current: AppSettings) => AppSettings,
    autoSave = false,
  ) {
    if (!draftSettings) return;
    const next = updater(draftSettings);
    setDraftSettings(next);
    if (autoSave) {
      await saveSettings(next);
    }
  }

  async function connectCurrentMode() {
    if (!draftSettings) return;
    if (draftSettings.connectionMode === "serial") {
      await api.connectSerial();
    } else {
      await api.connectWebSocket();
    }
    await runtime.refresh();
  }

  async function disconnectCurrentMode() {
    if (!draftSettings) return;
    if (draftSettings.connectionMode === "serial") {
      await api.disconnectSerial();
    } else {
      await api.disconnectWebSocket();
    }
    await runtime.refresh();
  }

  async function onSliderChange(channelIndex: number, normalized: number) {
    const values = Array.from({ length: channelCount }, (_, idx) => {
      const channel = channels.find((entry) => entry.index === idx);
      return idx === channelIndex ? normalized : channel?.level ?? 0;
    });
    await api.applyVirtualSliderValues(values);
  }

  async function onToggleChannelMute(channelIndex: number, muted: boolean) {
    await api.setChannelMute(channelIndex, muted);
    await runtime.refresh();
  }

  async function saveTargetsFromText(channelIndex: number, raw: string) {
    const targets = parseTargetsText(raw);
    await api.setChannelTargets(channelIndex, targets);
    await runtime.refresh();
  }

  async function createProfile(copyFromActive: boolean) {
    if (!newProfileName.trim()) return;
    await api.createProfile(newProfileName.trim(), copyFromActive);
    setNewProfileName("");
    await runtime.refresh();
  }

  async function switchProfile(name: string) {
    await api.switchProfile(name);
    await runtime.refresh();
  }

  async function deleteProfile(name: string) {
    await api.deleteProfile(name);
    await runtime.refresh();
  }

  async function renameProfile(name: string) {
    const next = renameInputs[name]?.trim();
    if (!next) return;
    await api.renameProfile(name, next);
    await runtime.refresh();
  }

  async function saveButtonMappings(mappings: ButtonMapping[]) {
    if (!draftSettings) return;
    const next = { ...draftSettings, buttonMappings: mappings };
    setDraftSettings(next);
    await saveSettings(next);
  }

  if (runtime.loading || !draftSettings) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-100 p-8">
        <Card className="mx-auto max-w-3xl">
          <CardHeader>
            <CardTitle>DeeJ UI</CardTitle>
            <CardDescription>Loading runtime state...</CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-100 p-4 md:p-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">DeeJ UI</CardTitle>
            <CardDescription>
              Tauri + React runtime for Arduino/OledDeej with DeejNG-compatible
              workflow.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2">
            <Badge variant={runtime.status?.serialConnected ? "default" : "secondary"}>
              Serial: {runtime.status?.serialConnected ? "connected" : "offline"}
            </Badge>
            <Badge
              variant={runtime.status?.websocketConnected ? "default" : "secondary"}
            >
              WebSocket:{" "}
              {runtime.status?.websocketConnected ? "connected" : "offline"}
            </Badge>
            <Badge variant="outline">
              Mode: {draftSettings.connectionMode === "serial" ? "Serial" : "WebSocket"}
            </Badge>
            <Button onClick={() => void connectCurrentMode()} size="sm">
              Connect
            </Button>
            <Button
              onClick={() => void disconnectCurrentMode()}
              size="sm"
              variant="outline"
            >
              Disconnect
            </Button>
            <Button onClick={() => void api.showMainWindow()} size="sm" variant="ghost">
              Focus Window
            </Button>
          </CardContent>
        </Card>

        {runtime.error ? (
          <Alert variant="destructive">
            <AlertTitle>Runtime Error</AlertTitle>
            <AlertDescription>{runtime.error}</AlertDescription>
          </Alert>
        ) : null}

        <Tabs defaultValue="mixer" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="mixer">Mixer</TabsTrigger>
            <TabsTrigger value="profiles">Profiles</TabsTrigger>
            <TabsTrigger value="buttons">Buttons</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="mixer" className="mt-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {Array.from({ length: channelCount }, (_, channelIndex) => {
                const channel = channels.find((entry) => entry.index === channelIndex);
                const targets = draftSettings.sliderTargets[channelIndex] ?? [];
                const targetText = serializeTargetsText(targets);
                return (
                  <Card key={channelIndex}>
                    <CardHeader>
                      <CardTitle className="text-lg">Channel {channelIndex + 1}</CardTitle>
                      <CardDescription>
                        Inline muted: {channel?.inlineMuted ? "yes" : "no"}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <Label>Volume ({Math.round((channel?.level ?? 0) * 100)}%)</Label>
                        <Slider
                          value={[channel?.level ?? 0]}
                          min={0}
                          max={1}
                          step={0.01}
                          onValueChange={(value) =>
                            void onSliderChange(channelIndex, value[0] ?? 0)
                          }
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <Label>Mute channel</Label>
                        <Switch
                          checked={channel?.muted ?? false}
                          onCheckedChange={(checked) =>
                            void onToggleChannelMute(channelIndex, checked)
                          }
                        />
                      </div>

                      <Separator />
                      <div className="space-y-2">
                        <Label>Targets (`kind:name` per line)</Label>
                        <Textarea
                          value={targetText}
                          onChange={(event) => {
                            const value = event.currentTarget.value;
                            void updateSettings((current) => {
                              const sliderTargets = [...current.sliderTargets];
                              if (sliderTargets.length <= channelIndex) {
                                sliderTargets.length = channelIndex + 1;
                              }
                              sliderTargets[channelIndex] = parseTargetsText(value);
                              return { ...current, sliderTargets };
                            }, false);
                          }}
                          rows={5}
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void saveTargetsFromText(channelIndex, targetText)}
                        >
                          Save Targets
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="profiles" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Profiles</CardTitle>
                <CardDescription>Switch and manage Deej scenarios.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-2 md:flex-row">
                  <Input
                    placeholder="New profile name"
                    value={newProfileName}
                    onChange={(event) => setNewProfileName(event.currentTarget.value)}
                  />
                  <Button onClick={() => void createProfile(true)}>
                    Create (copy current)
                  </Button>
                  <Button
                    onClick={() => void createProfile(false)}
                    variant="outline"
                  >
                    Create (blank)
                  </Button>
                </div>

                {(runtime.profiles?.profiles ?? []).map((profile) => (
                  <div
                    key={profile.name}
                    className="rounded-md border p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          runtime.profiles?.activeProfileName === profile.name
                            ? "default"
                            : "secondary"
                        }
                      >
                        {profile.name}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void switchProfile(profile.name)}
                      >
                        Activate
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void deleteProfile(profile.name)}
                      >
                        Delete
                      </Button>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <Input
                        placeholder="Rename profile"
                        value={renameInputs[profile.name] ?? ""}
                        onChange={(event) =>
                          setRenameInputs((current) => ({
                            ...current,
                            [profile.name]: event.currentTarget.value,
                          }))
                        }
                      />
                      <Button
                        size="sm"
                        onClick={() => void renameProfile(profile.name)}
                      >
                        Rename
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="buttons" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Button Mappings</CardTitle>
                <CardDescription>
                  Supports both `10000/10001` and legacy `0/1` button protocol.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {Array.from({ length: 8 }, (_, index) => {
                  const mapping =
                    draftSettings.buttonMappings.find(
                      (entry) => entry.buttonIndex === index,
                    ) ??
                    ({
                      buttonIndex: index,
                      action: "none",
                      targetChannelIndex: null,
                      friendlyName: `Button ${index + 1}`,
                    } satisfies ButtonMapping);

                  return (
                    <div
                      key={index}
                      className="grid gap-2 rounded-md border p-3 md:grid-cols-4"
                    >
                      <div className="space-y-1">
                        <Label>Button #{index + 1}</Label>
                        <Input
                          value={mapping.friendlyName}
                          onChange={(event) => {
                            const nextName = event.currentTarget.value;
                            void updateSettings((current) => ({
                              ...current,
                              buttonMappings: upsertButtonMapping(current.buttonMappings, {
                                ...mapping,
                                friendlyName: nextName,
                              }),
                            }));
                          }}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Action</Label>
                        <Select
                          value={mapping.action}
                          onValueChange={(value) => {
                            void updateSettings((current) => ({
                              ...current,
                              buttonMappings: upsertButtonMapping(current.buttonMappings, {
                                ...mapping,
                                action: value as ButtonAction,
                              }),
                            }));
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {BUTTON_ACTIONS.map((action) => (
                              <SelectItem key={action} value={action}>
                                {action}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label>Target channel</Label>
                        <Input
                          type="number"
                          min={0}
                          value={mapping.targetChannelIndex ?? ""}
                          onChange={(event) => {
                            const raw = event.currentTarget.value;
                            const nextTarget = raw === "" ? null : Number(raw);
                            void updateSettings((current) => ({
                              ...current,
                              buttonMappings: upsertButtonMapping(current.buttonMappings, {
                                ...mapping,
                                targetChannelIndex: Number.isNaN(nextTarget)
                                  ? null
                                  : nextTarget,
                              }),
                            }));
                          }}
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          className="w-full"
                          variant="outline"
                          onClick={() => void saveButtonMappings(draftSettings.buttonMappings)}
                        >
                          Save
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="mt-4">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>General</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <SettingToggle
                    label="Start on boot"
                    checked={draftSettings.startOnBoot}
                    onChange={(checked) =>
                      void updateSettings((current) => ({ ...current, startOnBoot: checked }))
                    }
                  />
                  <SettingToggle
                    label="Start hidden on boot"
                    checked={draftSettings.startHiddenOnBoot}
                    onChange={(checked) =>
                      void updateSettings((current) => ({
                        ...current,
                        startHiddenOnBoot: checked,
                      }))
                    }
                  />
                  <SettingToggle
                    label="Invert sliders"
                    checked={draftSettings.invertSliders}
                    onChange={(checked) =>
                      void updateSettings((current) => ({ ...current, invertSliders: checked }))
                    }
                  />
                  <SettingToggle
                    label="Disable smoothing"
                    checked={draftSettings.disableSmoothing}
                    onChange={(checked) =>
                      void updateSettings((current) => ({
                        ...current,
                        disableSmoothing: checked,
                      }))
                    }
                  />
                  <SettingToggle
                    label="Use exponential curve"
                    checked={draftSettings.useExponentialVolume}
                    onChange={(checked) =>
                      void updateSettings((current) => ({
                        ...current,
                        useExponentialVolume: checked,
                      }))
                    }
                  />
                  <div className="space-y-1">
                    <Label>Exponential factor</Label>
                    <Input
                      type="number"
                      step={0.1}
                      min={1}
                      value={draftSettings.exponentialVolumeFactor}
                      onChange={(event) => {
                        const value = Number(event.currentTarget.value);
                        void updateSettings((current) => ({
                          ...current,
                          exponentialVolumeFactor: Number.isNaN(value)
                            ? current.exponentialVolumeFactor
                            : value,
                        }));
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Theme</Label>
                    <Input
                      value={draftSettings.theme}
                      onChange={(event) =>
                        void updateSettings((current) => ({
                          ...current,
                          theme: event.currentTarget.value,
                        }))
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Connection</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-1">
                    <Label>Connection mode</Label>
                    <Select
                      value={draftSettings.connectionMode}
                      onValueChange={(value) =>
                        void updateSettings((current) => ({
                          ...current,
                          connectionMode: value as ConnectionMode,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="serial">serial</SelectItem>
                        <SelectItem value="web_socket">web_socket</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />
                  <div className="space-y-2">
                    <Label>Serial port</Label>
                    <Select
                      value={draftSettings.serial.comPort ?? "__none__"}
                      onValueChange={(value) =>
                        void updateSettings((current) => ({
                          ...current,
                          serial: {
                            ...current.serial,
                            comPort: value === "__none__" ? null : value,
                          },
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">not selected</SelectItem>
                        {serialPorts.map((port) => (
                          <SelectItem key={port} value={port}>
                            {port}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Label>Baud rate</Label>
                    <Input
                      type="number"
                      value={draftSettings.serial.baudRate}
                      onChange={(event) => {
                        const value = Number(event.currentTarget.value);
                        void updateSettings((current) => ({
                          ...current,
                          serial: {
                            ...current.serial,
                            baudRate: Number.isNaN(value)
                              ? current.serial.baudRate
                              : value,
                          },
                        }));
                      }}
                    />
                  </div>

                  <Separator />
                  <div className="space-y-2">
                    <Label>WebSocket host</Label>
                    <Input
                      value={draftSettings.websocket.host}
                      onChange={(event) =>
                        void updateSettings((current) => ({
                          ...current,
                          websocket: {
                            ...current.websocket,
                            host: event.currentTarget.value,
                          },
                        }))
                      }
                    />
                    <Label>WebSocket port</Label>
                    <Input
                      type="number"
                      value={draftSettings.websocket.port}
                      onChange={(event) => {
                        const value = Number(event.currentTarget.value);
                        void updateSettings((current) => ({
                          ...current,
                          websocket: {
                            ...current.websocket,
                            port: Number.isNaN(value)
                              ? current.websocket.port
                              : value,
                          },
                        }));
                      }}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="mt-4 flex gap-2">
              <Button onClick={() => void saveSettings(draftSettings)}>Save Settings</Button>
              <Button variant="outline" onClick={() => void runtime.refresh()}>
                Reload
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}

function SettingToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <Label>{label}</Label>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export default App;
