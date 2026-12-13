import { useEffect, useState } from "react";

export interface Capture {
  key: string;
  appid: number;
  handle: number;
  created: number;
  width: number;
  height: number;
  url: string;
}

declare const SteamClient: any;

async function loadCaptures(): Promise<Capture[]> {
  const shots: any[] = await SteamClient.Screenshots.GetAllLocalScreenshots();
  const out: Capture[] = [];
  for (const shot of shots ?? []) {
    let url = String(shot?.strUrl ?? "");
    if (!url) {
      try {
        const path = await SteamClient.Screenshots.GetLocalScreenshotPath(String(shot.nAppID), shot.hHandle);
        if (path) url = `file://${encodeURI(path)}`;
      } catch {
        // No local path either; the grid will show a placeholder for this capture.
      }
    }
    out.push({
      key: `${shot.nAppID}:${shot.hHandle}`,
      appid: Number(shot.nAppID) || 0,
      handle: Number(shot.hHandle) || 0,
      created: Number(shot.nCreated) || 0,
      width: Number(shot.nWidth) || 0,
      height: Number(shot.nHeight) || 0,
      url,
    });
  }
  out.sort((a, b) => b.created - a.created);
  return out;
}

/**
 * Local screenshots for the PS5 capture gallery. Steam has no change event for the local library, so
 * this reloads when the page mounts, on screenshot notifications while it is open, and on a slow poll.
 */
export function useCaptures(): { loading: boolean; captures: Capture[] } {
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    const refresh = () => {
      loadCaptures()
        .then((list) => {
          if (alive) setCaptures(list);
        })
        .catch((e) => console.error("[ps5-dashboard] captures failed", e))
        .finally(() => {
          if (alive) setLoading(false);
        });
    };
    refresh();
    let unregister: { Unregister?: () => void; unregister?: () => void } | undefined;
    try {
      unregister = SteamClient.GameSessions?.RegisterForScreenshotNotification?.(refresh);
    } catch {
      // The notification API changed; the poll below still catches new captures.
    }
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, 30000);
    return () => {
      alive = false;
      window.clearInterval(timer);
      if (typeof unregister?.Unregister === "function") unregister.Unregister();
      else if (typeof unregister?.unregister === "function") unregister.unregister();
    };
  }, []);
  return { loading, captures };
}
