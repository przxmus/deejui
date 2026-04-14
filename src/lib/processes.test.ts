import { describe, expect, it } from "vitest";

import {
  getAvailableProcessesForChannel,
  isProcessTargetAssigned,
} from "@/lib/processes";
import type { AudioTarget, ProcessCatalogItem } from "@/lib/types";

describe("process target helpers", () => {
  const runningProcesses: ProcessCatalogItem[] = [
    {
      processName: "spotify.exe",
      windowTitle: "Spotify",
      iconLetter: "S",
      iconDataUrl: null,
    },
    {
      processName: "brave.exe",
      windowTitle: "Brave",
      iconLetter: "B",
      iconDataUrl: null,
    },
    {
      processName: "discord.exe",
      windowTitle: "Discord",
      iconLetter: "D",
      iconDataUrl: null,
    },
  ];

  it("detects assigned process targets case-insensitively", () => {
    const targets: AudioTarget[] = [
      { kind: "process", name: " Spotify.exe " },
      { kind: "input_device", name: "Microphone Array" },
    ];

    expect(isProcessTargetAssigned(targets, "spotify.exe")).toBe(true);
    expect(isProcessTargetAssigned(targets, "brave.exe")).toBe(false);
  });

  it("filters already assigned processes only for the current channel", () => {
    const targets: AudioTarget[] = [
      { kind: "process", name: "spotify.exe" },
      { kind: "master", name: "master" },
    ];

    expect(getAvailableProcessesForChannel(runningProcesses, targets)).toEqual([
      runningProcesses[1],
      runningProcesses[2],
    ]);
  });

  it("keeps processes available when they are assigned in another channel", () => {
    const currentChannelTargets: AudioTarget[] = [
      { kind: "process", name: "brave.exe" },
    ];
    const otherChannelTargets: AudioTarget[] = [
      { kind: "process", name: "spotify.exe" },
    ];

    expect(getAvailableProcessesForChannel(runningProcesses, currentChannelTargets)).toEqual([
      runningProcesses[0],
      runningProcesses[2],
    ]);
    expect(isProcessTargetAssigned(otherChannelTargets, "brave.exe")).toBe(false);
  });
});
