import { useSyncExternalStore } from "react";

import { favoriteApps, installedApps, recentApps, runningAppId } from "../steam";

/**
 * A cheap fingerprint of everything the home screen lists. Steam has no single "collections
 * changed" event, so this is compared on a slow timer and on the events it does publish.
 */
function signature(): string {
  try {
    const recents = recentApps(20)
      .map((a) => `${a.appid}:${a.rt_last_time_played ?? 0}`)
      .join(",");
    const favorites = favoriteApps()
      .map((a) => a.appid)
      .join(",");
    const installed = installedApps()
      .map((a) => `${a.appid}:${a.minutes_playtime_forever ?? 0}`)
      .join(",");
    return `${recents}|${favorites}|${installed}|${runningAppId() ?? ""}`;
  } catch {
    return "";
  }
}

let version = 0;
let started = false;
let lastSignature = "";
let timer: number | undefined;
const listeners = new Set<() => void>();

function emit() {
  version++;
  for (const listener of listeners) listener();
}

function check() {
  const next = signature();
  if (next === lastSignature) return;
  lastSignature = next;
  emit();
}

function start() {
  if (started) return;
  started = true;
  lastSignature = signature();

  // Registering these is one-way in the client (the overview callback returns nothing to undo), so
  // they are registered once and left in place for the life of the client UI.
  const client = (window as any).SteamClient;
  try {
    client?.Apps?.RegisterForAppOverviewChanges?.(() => check());
  } catch {
    /* not in this client */
  }
  try {
    client?.GameSessions?.RegisterForAppLifetimeNotifications?.(() => check());
  } catch {
    /* not in this client */
  }
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  // Favourites and installs go through the collection store, which publishes no change event. The
  // timer only runs while a screen that lists them is mounted.
  if (timer === undefined) {
    timer = window.setInterval(() => {
      if (document.visibilityState === "visible") check();
    }, 8_000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}

/** Bumps whenever Steam's app lists change (installed, favourites, recent, running), for useMemo deps. */
export function useDataVersion(): number {
  return useSyncExternalStore(subscribe, () => version);
}
