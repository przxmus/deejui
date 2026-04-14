import { listen, type UnlistenFn } from "@tauri-apps/api/event";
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
  const realtimeEnabledRef = useRef(false);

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
    let unlisten: UnlistenFn | null = null;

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
            void applyUpdateMode();
          }
        }
      } catch {
        // Keep last known status when polling fails temporarily.
      } finally {
        pollingRef.current = false;
      }
    };

    const setRealtimeStatusUpdates = async (enabled: boolean) => {
      if (realtimeEnabledRef.current === enabled) {
        return;
      }
      realtimeEnabledRef.current = enabled;
      try {
        await api.setRealtimeStatusUpdates(enabled);
      } catch {
        // Keep UI mode changes best-effort.
      }
    };

    const stopPolling = () => {
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    const stopRealtimeListener = async () => {
      if (!unlisten) {
        return;
      }
      const dispose = unlisten;
      unlisten = null;
      await dispose();
    };

    const startRealtimeListener = async () => {
      if (unlisten) {
        return;
      }
      unlisten = await listen<RuntimeStatusSnapshot>("runtime://status", (event) => {
        setStatus(event.payload);
        serialConnectedRef.current = event.payload.serialConnected;
      });
    };

    const startPolling = (intervalMs: number) => {
      stopPolling();
      pollTimer = window.setInterval(() => void pollStatus(), intervalMs);
    };

    const applyUpdateMode = async () => {
      const isVisible = document.visibilityState === "visible";
      const shouldUseRealtime = isVisible && serialConnectedRef.current;
      if (shouldUseRealtime) {
        stopPolling();
        await startRealtimeListener();
        await setRealtimeStatusUpdates(true);
        return;
      }

      await setRealtimeStatusUpdates(false);
      await stopRealtimeListener();
      const intervalMs = isVisible ? 180 : 1200;
      startPolling(intervalMs);
    };

    void pollStatus();
    void applyUpdateMode();
    const handleVisibilityChange = () => {
      void pollStatus();
      void applyUpdateMode();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopPolling();
      if (unlisten) {
        void unlisten();
        unlisten = null;
      }
      realtimeEnabledRef.current = false;
      void api.setRealtimeStatusUpdates(false);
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
