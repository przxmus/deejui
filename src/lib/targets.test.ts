import { describe, expect, it } from "vitest";

import { audioTargetLabel } from "@/lib/targets";

describe("audio target labels", () => {
  it("shows friendly labels without kind prefixes", () => {
    expect(audioTargetLabel({ kind: "master", name: "master" })).toBe("Master");
    expect(audioTargetLabel({ kind: "system", name: "system" })).toBe("System");
    expect(audioTargetLabel({ kind: "unmapped", name: "unmapped" })).toBe("Unmapped apps");
  });

  it("keeps process and device target names", () => {
    expect(audioTargetLabel({ kind: "process", name: "Spotify.exe" })).toBe("Spotify.exe");
    expect(audioTargetLabel({ kind: "input_device", name: "Microphone Array" })).toBe("Microphone Array");
    expect(audioTargetLabel({ kind: "output_device", name: "Speakers" })).toBe("Speakers");
    expect(audioTargetLabel({ kind: "monitor", name: "hmonitor:feed:0" })).toBe("hmonitor:feed:0");
  });
});
