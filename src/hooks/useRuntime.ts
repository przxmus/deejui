import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import * as api from "@/lib/api";
import type {
  AppSettings,
  BootstrapState,
  RuntimeStatusSnapshot,
} from "@/lib/types";

interface RuntimeModel {
  loading: boolean;
  error: string | null;
  settings: AppSettings | null;
  profiles: BootstrapState["profiles"] | null;
  status: RuntimeStatusSnapshot | null;
  refresh: () => Promise<void>;
  patchSettings: (
    updater: (settings: AppSettings) => AppSettings,
    save?: boolean,
  ) => Promise<void>;
}

export function useRuntimeModel(): RuntimeModel {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [profiles, setProfiles] = useState<BootstrapState["profiles"] | null>(
    null,
  );
  const [status, setStatus] = useState<RuntimeStatusSnapshot | null>(null);
  const bootstrappedRef = useRef(false);
  const pollingRef = useRef(false);
  const serialConnectedRef = useRef(false);

  const refresh = useCallback(async () => {
    try {
      if (!bootstrappedRef.current) {
        setLoading(true);
      }
      const data = await api.bootstrap();
      setSettings(data.settings);
      setProfiles(data.profiles);
      setStatus(data.status);
      serialConnectedRef.current = data.status.serialConnected;
      setError(null);
      bootstrappedRef.current = true;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const patchSettings = useCallback(
    async (
      updater: (current: AppSettings) => AppSettings,
      save: boolean = true,
    ) => {
      setSettings((current) => {
        if (!current) {
          return current;
        }
        return updater(current);
      });

      if (!save || !settings) {
        return;
      }

      const next = updater(settings);
      await api.saveSettings(next);
      await refresh();
    },
    [refresh, settings],
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    let disposed = false;
    let pollTimer: number | null = null;
    let frameId: number | null = null;

    const pollStatus = async () => {
      if (disposed || pollingRef.current) {
        return;
      }

      pollingRef.current = true;
      try {
        const nextStatus = await api.getStatus();
        if (!disposed) {
          setStatus(nextStatus);
          const wasSerialConnected = serialConnectedRef.current;
          serialConnectedRef.current = nextStatus.serialConnected;
          if (
            wasSerialConnected !== nextStatus.serialConnected &&
            document.visibilityState === "visible"
          ) {
            schedulePolling();
          }
        }
      } catch {
        // Keep last known status when polling fails temporarily.
      } finally {
        pollingRef.current = false;
      }
    };

    const clearPolling = () => {
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
        pollTimer = null;
      }
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
    };

    const schedulePolling = () => {
      clearPolling();
      const isVisible = document.visibilityState === "visible";
      if (isVisible && serialConnectedRef.current) {
        const tick = () => {
          if (disposed) {
            return;
          }
          void pollStatus();
          frameId = window.requestAnimationFrame(tick);
        };
        frameId = window.requestAnimationFrame(tick);
        return;
      }

      const intervalMs = isVisible ? 180 : 1200;
      pollTimer = window.setInterval(() => void pollStatus(), intervalMs);
    };

    schedulePolling();
    void pollStatus();
    const handleVisibilityChange = () => {
      schedulePolling();
      void pollStatus();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearPolling();
    };
  }, []);

  return useMemo(
    () => ({
      loading,
      error,
      settings,
      profiles,
      status,
      refresh,
      patchSettings,
    }),
    [error, loading, patchSettings, profiles, refresh, settings, status],
  );
}
