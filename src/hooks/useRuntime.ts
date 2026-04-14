import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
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
  const updateModeVersionRef = useRef(0);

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

    const applyUpdateMode = async (focused: boolean) => {
      const version = ++updateModeVersionRef.current;

      if (focused) {
        stopPolling();
        await startRealtimeListener();
        if (disposed || version !== updateModeVersionRef.current) {
          return;
        }
        await setRealtimeStatusUpdates(true);
        if (disposed || version !== updateModeVersionRef.current) {
          return;
        }
        return;
      }

      await setRealtimeStatusUpdates(false);
      if (disposed || version !== updateModeVersionRef.current) {
        return;
      }
      await startRealtimeListener();
      if (disposed || version !== updateModeVersionRef.current) {
        return;
      }
      startPolling(600);
    };

    const syncUpdateMode = async () => {
      try {
        const focused = await getCurrentWindow().isFocused();
        if (!disposed) {
          await applyUpdateMode(focused);
        }
      } catch {
        await applyUpdateMode(document.visibilityState === "visible");
      }
    };

    void pollStatus();
    void syncUpdateMode();
    const handleWindowFocusChange = (focused: boolean) => {
      void pollStatus();
      void applyUpdateMode(focused);
    };
    const handleVisibilityChange = () => {
      void pollStatus();
      void syncUpdateMode();
    };
    let unlistenFocusChanged: UnlistenFn | null = null;
    void getCurrentWindow()
      .onFocusChanged(({ payload }) => {
        handleWindowFocusChange(payload);
      })
      .then((dispose) => {
        if (disposed) {
          dispose();
          return;
        }
        unlistenFocusChanged = dispose;
      })
      .catch(() => undefined);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopPolling();
      if (statusFrameRef.current !== null) {
        window.cancelAnimationFrame(statusFrameRef.current);
        statusFrameRef.current = null;
      }
      if (unlistenFocusChanged) {
        void unlistenFocusChanged();
        unlistenFocusChanged = null;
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
