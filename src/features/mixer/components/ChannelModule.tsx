import { useEffect, useMemo, useRef, useState } from "react";
import { AppWindow, Gauge, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getTargetKindOptions, TARGET_ICON_CLASS } from "@/features/mixer/constants";
import { TargetIcon } from "@/features/mixer/components/TargetIcon";
import { audioTargetLabel } from "@/lib/targets";
import { m } from "@/paraglide/messages.js";
import {
  getAvailableProcessesForChannel,
  isProcessTargetAssigned,
} from "@/lib/processes";
import type {
  AudioDevice,
  AudioTarget,
  AudioTargetCatalog,
  AudioTargetKind,
  ChannelView,
  MonitorDevice,
  ProcessCatalogItem,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface ChannelModuleProps {
  channel: ChannelView | undefined;
  index: number;
  targets: AudioTarget[];
  channelName: string;
  hasCalibration: boolean;
  canRecalibrate: boolean;
  onRecalibrate: () => void;
  catalog: AudioTargetCatalog;
  loadingCatalog: boolean;
  onTargetsChange: (targets: AudioTarget[]) => void;
  onChannelNameChange: (name: string) => void;
  onProcessTargetPickerOpenChange: (index: number, open: boolean) => void;
}

function DeviceTargetSelect({
  name,
  onNameChange,
  items,
  placeholder,
  emptyLabel,
  getValue,
}: {
  name: string;
  onNameChange: (value: string) => void;
  items: AudioDevice[] | MonitorDevice[];
  placeholder: string;
  emptyLabel: string;
  getValue: (item: AudioDevice | MonitorDevice) => string;
}) {
  return (
    <div className="flex-1 min-w-0">
      <Select
        value={name || "__none__"}
        onValueChange={(value) => onNameChange(value === "__none__" ? "" : value)}
      >
        <SelectTrigger className="w-full min-w-0 bg-zinc-900 border-zinc-800 text-zinc-300 text-xs h-9">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-300">
          <SelectItem value="__none__">{emptyLabel}</SelectItem>
          {items.map((item) => (
            <SelectItem key={item.id} value={getValue(item)} className="text-xs">
              {item.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function ProcessOptionIcon({ iconDataUrl }: { iconDataUrl: string | null }) {
  if (!iconDataUrl) {
    return <AppWindow className={TARGET_ICON_CLASS} />;
  }

  return <img src={iconDataUrl} alt="" className="w-4 h-4 rounded-[3px] shrink-0" />;
}

function ProcessTargetSelect({
  loadingCatalog,
  name,
  selectedProcess,
  availableProcesses,
  onNameChange,
  onOpenChange,
}: {
  loadingCatalog: boolean;
  name: string;
  selectedProcess: ProcessCatalogItem | undefined;
  availableProcesses: ProcessCatalogItem[];
  onNameChange: (value: string) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const selectValue = name || "__none__";
  const hasSelectedProcessOption =
    name.length > 0 &&
    availableProcesses.some((process) => process.processName === name);

  return (
    <div className="relative flex-1 min-w-0">
      {name && selectedProcess ? (
        <span className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2">
          <ProcessOptionIcon iconDataUrl={selectedProcess.iconDataUrl} />
        </span>
      ) : null}
      <select
        value={selectValue}
        aria-label={m.target_select_process()}
        className={cn(
          "h-9 w-full min-w-0 rounded-md border border-zinc-800 bg-zinc-900 px-3 text-xs text-zinc-300 outline-none",
          "focus:ring-2 focus:ring-zinc-700 focus:ring-offset-2 focus:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-50",
          name && selectedProcess ? "pl-9" : "",
        )}
        onPointerDown={() => onOpenChange(true)}
        onFocus={() => onOpenChange(true)}
        onBlur={() => onOpenChange(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape" || event.key === "Enter") {
            onOpenChange(false);
          }
        }}
        onChange={(event) => {
          onNameChange(
            event.currentTarget.value === "__none__" ? "" : event.currentTarget.value,
          );
          onOpenChange(false);
        }}
      >
        <option value="__none__">
          {loadingCatalog ? m.target_loading() : m.target_select_process()}
        </option>
        {name && !hasSelectedProcessOption ? (
          <option value={name}>{selectedProcess?.windowTitle ?? name}</option>
        ) : null}
        {availableProcesses.map((process) => (
          <option
            key={`${process.processName}-${process.windowTitle}`}
            value={process.processName}
          >
            {process.windowTitle}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ChannelModule({
  channel,
  index,
  targets,
  channelName,
  hasCalibration,
  canRecalibrate,
  onRecalibrate,
  catalog,
  loadingCatalog,
  onTargetsChange,
  onChannelNameChange,
  onProcessTargetPickerOpenChange,
}: ChannelModuleProps) {
  const [kind, setKind] = useState<AudioTargetKind>("process");
  const [name, setName] = useState("");
  const [showAllTargets, setShowAllTargets] = useState(false);
  const [isProcessSelectOpen, setIsProcessSelectOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const kindNeedsName = ["process", "input_device", "output_device", "monitor"].includes(kind);
  const normalizedName = name.trim();
  const isDuplicateProcess =
    kind === "process" &&
    normalizedName.length > 0 &&
    isProcessTargetAssigned(targets, normalizedName);
  const canAdd = (!kindNeedsName || normalizedName.length > 0) && !isDuplicateProcess;
  const fallbackChannelName = m.channel_fallback_name({ number: index + 1 });
  const targetKindOptions = getTargetKindOptions();

  const selectedProcess = useMemo(
    () =>
      catalog.runningProcesses.find(
        (process) => process.processName.toLowerCase() === name.toLowerCase(),
      ),
    [catalog.runningProcesses, name],
  );

  const availableProcesses = useMemo(
    () => getAvailableProcessesForChannel(catalog.runningProcesses, targets),
    [catalog.runningProcesses, targets],
  );

  const indexedTargets = useMemo(
    () => targets.map((target, originalIndex) => ({ target, originalIndex })).reverse(),
    [targets],
  );

  const collapsibleTargets = indexedTargets.length > 5;
  const visibleTargets = showAllTargets ? indexedTargets : indexedTargets.slice(0, 5);

  useEffect(() => {
    onProcessTargetPickerOpenChange(
      index,
      kind === "process" && isProcessSelectOpen,
    );
  }, [index, isProcessSelectOpen, kind, onProcessTargetPickerOpenChange]);

  useEffect(
    () => () => {
      onProcessTargetPickerOpenChange(index, false);
    },
    [index, onProcessTargetPickerOpenChange],
  );

  function addTarget() {
    if (!canAdd) {
      return;
    }

    onTargetsChange([...targets, { kind, name: kindNeedsName ? normalizedName : kind }]);
    setName("");
  }

  return (
    <TooltipProvider delayDuration={250}>
      <div className="group rounded-2xl border border-zinc-800/60 bg-zinc-900/40 flex flex-col overflow-hidden transition-colors hover:border-zinc-700/60">
        <div className="p-5 border-b border-zinc-800/60 bg-zinc-900/50 space-y-1">
          <div className="flex items-start justify-between gap-4">
            <Input
              value={channelName}
              placeholder={m.channel_name_placeholder()}
              aria-label={m.channel_name_aria({ number: index + 1 })}
              spellCheck={false}
              onChange={(event) => onChannelNameChange(event.currentTarget.value)}
              className={cn(
                "h-7 min-h-0 rounded-none border-0 bg-transparent p-0 text-base font-semibold text-zinc-100 shadow-none",
                "placeholder:text-zinc-500 focus-visible:ring-0 focus-visible:ring-offset-0",
              )}
            />
            <div className="flex items-center gap-2 shrink-0">
              {!hasCalibration && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="mt-0.5 w-2 h-2 rounded-full bg-amber-500" />
                  </TooltipTrigger>
                  <TooltipContent>{m.channel_needs_calibration()}</TooltipContent>
                </Tooltip>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 w-7 rounded-md border-zinc-700 bg-zinc-900/80 p-0 text-zinc-300 hover:text-zinc-100 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                      disabled={!canRecalibrate}
                      onClick={onRecalibrate}
                      aria-label={
                        hasCalibration ? m.channel_recalibrate() : m.channel_calibrate()
                      }
                    >
                      <Gauge className="h-3.5 w-3.5" />
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {hasCalibration ? m.channel_recalibrate() : m.channel_calibrate()}
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
          <p className="text-xs text-zinc-500">{fallbackChannelName}</p>
        </div>

        <div className="p-5 flex-1 flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-zinc-400 font-medium tracking-wide uppercase">
                {m.channel_output_level()}
              </span>
              <span className="text-indigo-400 font-mono">{Math.round((channel?.level ?? 0) * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-zinc-950 overflow-hidden relative">
              <div
                className="absolute top-0 left-0 h-full bg-indigo-500 transition-all duration-75 ease-out"
                style={{ width: `${(channel?.smoothedLevel ?? 0) * 100}%` }}
              />
              {channel?.inlineMuted && <div className="absolute inset-0 bg-rose-500/50 mix-blend-overlay" />}
            </div>
          </div>

          <div className="space-y-3 flex-1">
            <h4 className="text-xs font-medium tracking-wide uppercase text-zinc-500">
              {m.channel_assigned_targets()}
            </h4>
            <div className="space-y-2">
              {targets.length === 0 ? (
                <div className="px-4 py-6 border border-dashed border-zinc-800 rounded-xl flex items-center justify-center">
                  <p className="text-xs text-zinc-500">{m.channel_unassigned()}</p>
                </div>
              ) : (
                visibleTargets.map(({ target, originalIndex }) => (
                  <div
                    key={`${target.kind}-${target.name}-${originalIndex}`}
                    className="flex items-center justify-between p-2.5 rounded-xl border border-zinc-800 bg-zinc-950/30 group"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                        <TargetIcon target={target} catalog={catalog} />
                      </div>
                      <span className="text-sm text-zinc-300 truncate font-medium">
                        {target.kind === "monitor"
                          ? catalog.monitorDevices.find((device) => device.id === target.name)?.name ??
                            m.target_display()
                          : audioTargetLabel(target)}
                      </span>
                    </div>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() =>
                            onTargetsChange(targets.filter((_, idx) => idx !== originalIndex))
                          }
                          className="p-1.5 text-zinc-600 hover:text-rose-400 transition-colors transition-opacity opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                          aria-label={m.target_remove_named({
                            target: audioTargetLabel(target),
                          })}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>{m.target_remove()}</TooltipContent>
                    </Tooltip>
                  </div>
                ))
              )}
              {collapsibleTargets && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => setShowAllTargets((current) => !current)}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950/20 py-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-200 transition-colors flex items-center justify-center"
                      aria-label={
                        showAllTargets
                          ? m.target_show_less_assigned()
                          : m.target_show_all_assigned()
                      }
                    >
                      {showAllTargets
                        ? m.target_show_less()
                        : m.target_show_all_count({ count: indexedTargets.length })}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {showAllTargets ? m.target_show_less() : m.target_show_all()}
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 bg-zinc-950/50 border-t border-zinc-800/60">
          <div className="flex gap-2">
            <Select value={kind} onValueChange={(value) => setKind(value as AudioTargetKind)}>
              <SelectTrigger className="w-40 shrink-0 bg-zinc-900 border-zinc-800 text-zinc-300 text-xs h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-300">
                {targetKindOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value} className="text-xs">
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex-1 min-w-0 flex gap-2">
              {kind === "process" ? (
                <ProcessTargetSelect
                  loadingCatalog={loadingCatalog}
                  name={name}
                  selectedProcess={selectedProcess}
                  availableProcesses={availableProcesses}
                  onNameChange={setName}
                  onOpenChange={setIsProcessSelectOpen}
                />
              ) : kind === "input_device" || kind === "output_device" ? (
                <DeviceTargetSelect
                  name={name}
                  onNameChange={setName}
                  items={kind === "input_device" ? catalog.inputDevices : catalog.outputDevices}
                  placeholder={m.target_device_placeholder()}
                  emptyLabel={m.target_select_device()}
                  getValue={(item) => item.name}
                />
              ) : kind === "monitor" ? (
                <DeviceTargetSelect
                  name={name}
                  onNameChange={setName}
                  items={catalog.monitorDevices}
                  placeholder={m.target_display_placeholder()}
                  emptyLabel={m.target_select_display()}
                  getValue={(item) => item.id}
                />
              ) : (
                <Input
                  className="flex-1 bg-zinc-900 border-zinc-800 text-zinc-500 text-xs h-9"
                  value={kind}
                  disabled
                />
              )}

              {kind === "process" && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".exe"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      if (file) {
                        setKind("process");
                        setName(file.name.toLowerCase());
                      }
                    }}
                  />
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 bg-zinc-900 border-zinc-800 shrink-0"
                        onClick={() => fileInputRef.current?.click()}
                        aria-label={m.target_browse_executable()}
                      >
                        <Upload className="w-4 h-4 text-zinc-400" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{m.target_browse_exe()}</TooltipContent>
                  </Tooltip>
                </>
              )}
              <Button
                size="icon"
                className="h-9 w-9 bg-indigo-500 hover:bg-indigo-400 text-white shrink-0"
                onClick={addTarget}
                disabled={!canAdd}
              >
                +
              </Button>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
