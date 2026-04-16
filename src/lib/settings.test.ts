import { describe, expect, it } from "vitest";

import { normalizeSettingsForSave } from "@/lib/settings";
import type { AppSettings } from "@/lib/types";

function settingsWithSparseTargets(): AppSettings {
  const sliderTargets = [] as AppSettings["sliderTargets"];
  sliderTargets.length = 3;
  sliderTargets[2] = [{ kind: "process", name: "brave.exe" }];

  return {
    sliderTargets,
    channelNames: [],
    inputModes: [],
    muteStates: [],
    buttonMappings: [],
    excludedFromUnmapped: [],
    disableSmoothing: false,
    useExponentialVolume: false,
    exponentialVolumeFactor: 2,
    invertSliders: false,
    showVuMeters: true,
    theme: "dark",
    startOnBoot: true,
    startHiddenOnBoot: false,
    overlay: {
      enabled: false,
      timeoutSeconds: 5,
      opacity: 0.85,
      textColor: "auto",
      x: null,
      y: null,
    },
    serial: {
      comPort: null,
      baudRate: 9600,
      noiseReduction: "default",
      buttonValueMode: "auto",
      reconnect: false,
      mixerCalibration: [],
    },
  };
}

describe("settings save normalization", () => {
  it("replaces sparse slider target holes with empty arrays", () => {
    const normalized = normalizeSettingsForSave(settingsWithSparseTargets());

    expect(normalized.sliderTargets).toEqual([
      [],
      [],
      [{ kind: "process", name: "brave.exe" }],
    ]);
    expect(JSON.stringify(normalized.sliderTargets)).not.toContain("null");
  });

  it("normalizes sparse channel names into dense strings", () => {
    const normalized = normalizeSettingsForSave({
      ...settingsWithSparseTargets(),
      channelNames: ["Master", , "Chat"] as AppSettings["channelNames"],
    });

    expect(normalized.channelNames).toEqual(["Master", "", "Chat"]);
    expect(JSON.stringify(normalized.channelNames)).not.toContain("null");
  });
});
