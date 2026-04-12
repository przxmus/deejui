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
    let unlisten: UnlistenFn | null = null;
    void listen<RuntimeStatusSnapshot>("runtime://status", (event) => {
      setStatus(event.payload);
    }).then((dispose) => {
      unlisten = dispose;
    });

    return () => {
      if (unlisten) {
        unlisten();
      }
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
