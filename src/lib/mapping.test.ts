import { describe, expect, it } from "vitest";

import {
  parseTargetsText,
  serializeTargetsText,
  upsertButtonMapping,
} from "@/lib/mapping";

describe("target mapping helpers", () => {
  it("parses known kind prefixes", () => {
    const parsed = parseTargetsText("master:master\nprocess:spotify.exe\nmonitor:hmonitor:abcd:0");
    expect(parsed).toEqual([
      { kind: "master", name: "master" },
      { kind: "process", name: "spotify.exe" },
      { kind: "monitor", name: "hmonitor:abcd:0" },
    ]);
  });

  it("falls back to process target for unknown kind", () => {
    const parsed = parseTargetsText("foo:bar.exe");
    expect(parsed).toEqual([{ kind: "process", name: "bar.exe" }]);
  });

  it("serializes targets into text", () => {
    const raw = serializeTargetsText([
      { kind: "master", name: "master" },
      { kind: "process", name: "obs64.exe" },
    ]);
    expect(raw).toBe("master:master\nprocess:obs64.exe");
  });
});

describe("button mapping helpers", () => {
  it("upserts mapping by button index", () => {
    const result = upsertButtonMapping(
      [
        {
          buttonIndex: 0,
          action: "none",
          targetChannelIndex: null,
          friendlyName: "Button 1",
        },
      ],
      {
        buttonIndex: 0,
        action: "media_next",
        targetChannelIndex: null,
        friendlyName: "Next",
      },
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.action).toBe("media_next");
  });
});
