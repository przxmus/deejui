import { describe, expect, it } from "vitest";

import { resolveFallbackSerialPort } from "@/lib/serial";

describe("serial port selection", () => {
  it("keeps the selected port when it is available", () => {
    expect(resolveFallbackSerialPort("COM7", ["COM7", "COM8"])).toBe("COM7");
  });

  it("falls back to the only available port when no port is selected", () => {
    expect(resolveFallbackSerialPort(null, ["COM9"])).toBe("COM9");
  });

  it("does not switch away from a missing selected port", () => {
    expect(resolveFallbackSerialPort("COM7", ["COM8"])).toBeNull();
  });

  it("does not guess when multiple ports are available and none is selected", () => {
    expect(resolveFallbackSerialPort(null, ["COM7", "COM8"])).toBeNull();
  });
});
