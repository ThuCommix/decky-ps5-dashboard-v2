import { useEffect, useState } from "react";

/** What the top bar needs from Steam's download queue. */
export interface DownloadState {
  /** True while a download or update is running (including paused downloads). */
  active: boolean;
  /** 0–100 for the item that is downloading. */
  percent: number;
  paused: boolean;
}

const IDLE: DownloadState = { active: false, percent: 0, paused: false };

/**
 * Steam's download overview, for the PS5-style download indicator. It shows the active item and its
 * progress; when nothing is downloading the indicator disappears. Registering for the overview also
 * delivers the current state straight away, so a remount doesn't wait for the next byte.
 */
export function useDownloads(): DownloadState {
  const [state, setState] = useState<DownloadState>(IDLE);

  useEffect(() => {
    const downloads = (window as any).SteamClient?.Downloads;
    if (!downloads?.RegisterForDownloadOverview) return;

    const apply = (overview: any) => {
      if (!overview) return;
      const active = !!overview.update_appid && !!overview.update_state && overview.update_state !== "None";
      const total = Number(overview.update_bytes_to_download) || 0;
      const done = Number(overview.update_bytes_downloaded) || 0;
      const percent = active && total > 0 ? Math.max(0, Math.min(100, Math.round((done / total) * 100))) : 0;
      const next = { active, percent, paused: !!overview.paused };
      setState((prev) =>
        prev.active === next.active && prev.percent === next.percent && prev.paused === next.paused ? prev : next,
      );
    };

    let unregister: (() => void) | undefined;
    try {
      const handle = downloads.RegisterForDownloadOverview(apply);
      unregister =
        typeof handle?.unregister === "function"
          ? () => handle.unregister()
          : typeof handle === "function"
            ? handle
            : undefined;
    } catch (e) {
      console.error("[ps5-dashboard] download overview unavailable", e);
    }
    return () => unregister?.();
  }, []);

  return state;
}
