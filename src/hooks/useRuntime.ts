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
  const realtimeEnabledRef = useRef(false);
  const pendingStatusRef = useRef<RuntimeStatusSnapshot | null>(null);
  const statusFrameRef = useRef<number | null>(null);

  const refresh = useCallback(async () => {
    try {
      if (!bootstrappedRef.current) {
        setLoading(true);
      }
      const data = await api.bootstrap();
      setSettings(data.settings);
      setProfiles(data.profiles);
      setStatus(data.status);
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

    const setRuntimeStatus = (nextStatus: RuntimeStatusSnapshot) => {
      pendingStatusRef.current = nextStatus;
      if (statusFrameRef.current !== null) {
        return;
      }

      statusFrameRef.current = window.requestAnimationFrame(() => {
        statusFrameRef.current = null;
        const pendingStatus = pendingStatusRef.current;
        pendingStatusRef.current = null;
        if (!disposed && pendingStatus) {
          setStatus(pendingStatus);
        }
      });
    };

    const pollStatus = async () => {
      if (disposed || pollingRef.current) {
        return;
      }

      pollingRef.current = true;
      try {
        const nextStatus = await api.getStatus();
        if (!disposed) {
          setRuntimeStatus(nextStatus);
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

    const startRealtimeListener = async () => {
      if (unlisten) {
        return;
      }
      unlisten = await listen<RuntimeStatusSnapshot>(
        "runtime://status",
        (event) => {
          setRuntimeStatus(event.payload);
        },
      );
    };

    const startPolling = (intervalMs: number) => {
      stopPolling();
      pollTimer = window.setInterval(() => void pollStatus(), intervalMs);
    };

    const applyUpdateMode = async () => {
      if (document.hasFocus()) {
        stopPolling();
        await startRealtimeListener();
        await setRealtimeStatusUpdates(true);
        return;
      }

      await setRealtimeStatusUpdates(false);
      await startRealtimeListener();
      startPolling(1200);
    };

    void pollStatus();
    void applyUpdateMode();
    const handleFocusChange = () => {
      void pollStatus();
      void applyUpdateMode();
    };
    window.addEventListener("focus", handleFocusChange);
    window.addEventListener("blur", handleFocusChange);
    document.addEventListener("visibilitychange", handleFocusChange);

    return () => {
      disposed = true;
      window.removeEventListener("focus", handleFocusChange);
      window.removeEventListener("blur", handleFocusChange);
      document.removeEventListener("visibilitychange", handleFocusChange);
      stopPolling();
      if (statusFrameRef.current !== null) {
        window.cancelAnimationFrame(statusFrameRef.current);
        statusFrameRef.current = null;
      }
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
