export function resolveFallbackSerialPort(
  selectedPort: string | null,
  availablePorts: string[],
): string | null {
  if (selectedPort) {
    return availablePorts.includes(selectedPort) ? selectedPort : null;
  }

  return availablePorts.length === 1 ? availablePorts[0] ?? null : null;
}
