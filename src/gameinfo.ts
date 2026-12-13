import { callable } from "@decky/api";
import { useEffect, useState } from "react";

import { locale, t } from "./i18n";
import { currentSettings } from "./settings";
import { APP_TYPE_SHORTCUT, App } from "./steam";

declare const SteamClient: any;

/** HowLongToBeat times, in seconds (0 when HowLongToBeat has no data for that category). */
export interface HltbTimes {
  id: number;
  name: string;
  main: number;
  plus: number;
  full: number;
}

/** What the backend reports: a match, a clean miss, or a lookup that could not run (network). */
type HltbResponse =
  | { state: "ok"; times: HltbTimes }
  | { state: "not_found" }
  | { state: "error" };

/** The card cares about the times (if any) and whether the failure was the network. */
export interface HltbOutcome {
  times: HltbTimes | null;
  error: boolean;
}

export interface Achievements {
  done: number;
  total: number;
  /** The last few unlocked, newest first. */
  recent: { name: string; image: string }[];
}

export type TrophyTier = "platinum" | "gold" | "silver" | "bronze";

export interface Trophy {
  id: string;
  name: string;
  description: string;
  image: string;
  /** A hidden achievement keeps its description secret until it is unlocked. */
  hidden: boolean;
  achieved: boolean;
  unlockedAt: number;
  /** Global unlock percentage, 0 when Steam does not know it. */
  percent: number;
  tier: TrophyTier;
  progress?: { current: number; max: number };
}

export interface TrophySet {
  appid: number;
  /** How many of the game's own achievements are unlocked (the synthetic platinum is not counted). */
  done: number;
  total: number;
  platinum: boolean;
  tiers: Record<TrophyTier, { total: number; earned: number }>;
  /** Platinum first, then gold, silver, bronze; earned before locked within a tier. */
  items: Trophy[];
}

/** Loading, a result, or nothing to show (not found, turned off, or no achievements). */
export type Loadable<T> = { state: "loading" } | { state: "done"; value: T | null };

const fetchHltb = callable<[appid: number, name: string], HltbResponse>("hltb_times");

/** One lookup per game per session; the backend also keeps a week-long cache on disk. */
const hltbCache = new Map<number, Promise<HltbOutcome>>();
/** Achievements change while you play, so they're only kept for a few minutes. */
const ACHIEVEMENTS_TTL_MS = 5 * 60 * 1000;
const trophyCache = new Map<number, { at: number; p: Promise<TrophySet | null> }>();

/**
 * Every tile on the home and library screens asks for its trophy progress, so achievement lookups are
 * capped. The calls are local IPC, but firing forty at once at mount made the row stutter.
 */
const MAX_CONCURRENT_TROPHY_LOADS = 4;
let activeTrophyLoads = 0;
const trophyQueue: (() => void)[] = [];

function limitedTrophyLoad<T>(run: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const start = () => {
      activeTrophyLoads++;
      run()
        .then(resolve, reject)
        .finally(() => {
          activeTrophyLoads--;
          trophyQueue.shift()?.();
        });
    };
    if (activeTrophyLoads < MAX_CONCURRENT_TROPHY_LOADS) start();
    else trophyQueue.push(start);
  });
}

/** Steam has no trophy tiers; close to the console's feel: gold for the rarest, then silver, bronze. */
function tierFor(percent: number): TrophyTier {
  if (percent > 0 && percent <= 10) return "gold";
  if (percent > 0 && percent <= 25) return "silver";
  return "bronze";
}

const TIER_ORDER: Record<TrophyTier, number> = { platinum: 0, gold: 1, silver: 2, bronze: 3 };

function parseTrophies(appid: number, response: any): TrophySet | null {
  const data = typeof response === "string" ? JSON.parse(response) : response;
  const list: any[] = data?.data?.rgAchievements ?? [];
  if (list.length === 0) return null;
  const base: Trophy[] = list.map((a) => {
    const percent = Number(a.flAchieved) || 0;
    return {
      id: String(a.strID ?? a.strName ?? ""),
      name: a.strName ?? "",
      description: a.strDescription ?? "",
      image: a.strImage ?? "",
      hidden: !!a.bHidden,
      achieved: !!a.bAchieved,
      unlockedAt: Number(a.rtUnlocked) || 0,
      percent,
      tier: tierFor(percent),
      progress:
        Number(a.flMaxProgress) > 0
          ? { current: Number(a.flCurrentProgress) || 0, max: Number(a.flMaxProgress) }
          : undefined,
    };
  });
  base.sort(
    (a, b) =>
      TIER_ORDER[a.tier] - TIER_ORDER[b.tier] ||
      Number(b.achieved) - Number(a.achieved) ||
      a.name.localeCompare(b.name, locale),
  );
  const done = base.filter((a) => a.achieved).length;
  const total = base.length;
  const platinum = done === total;
  const tiers: TrophySet["tiers"] = {
    platinum: { total: 1, earned: platinum ? 1 : 0 },
    gold: { total: 0, earned: 0 },
    silver: { total: 0, earned: 0 },
    bronze: { total: 0, earned: 0 },
  };
  for (const trophy of base) {
    tiers[trophy.tier].total++;
    if (trophy.achieved) tiers[trophy.tier].earned++;
  }
  const items: Trophy[] = [
    {
      id: "platinum",
      name: t.trophyPlatinum,
      description: t.trophyPlatinumDesc,
      image: "",
      hidden: false,
      achieved: platinum,
      unlockedAt: 0,
      percent: 0,
      tier: "platinum",
    },
    ...base,
  ];
  return { appid, done, total, platinum, tiers, items };
}

function trophiesFor(appid: number): Promise<TrophySet | null> {
  const hit = trophyCache.get(appid);
  if (hit && Date.now() - hit.at < ACHIEVEMENTS_TTL_MS) return hit.p;
  const p = limitedTrophyLoad(() => SteamClient.Apps.GetMyAchievementsForApp(String(appid)))
    .then((res) => parseTrophies(appid, res))
    .catch(() => null);
  trophyCache.set(appid, { at: Date.now(), p });
  return p;
}

/** The compact card summary, derived from the same cached trophy set. */
function achievementsFor(appid: number): Promise<Achievements | null> {
  return trophiesFor(appid).then((set) => {
    if (!set) return null;
    const unlocked = set.items
      .filter((a) => a.achieved && a.tier !== "platinum")
      .sort((a, b) => b.unlockedAt - a.unlockedAt);
    return {
      done: set.done,
      total: set.total,
      recent: unlocked.slice(0, 3).map((a) => ({ name: a.name, image: a.image })),
    };
  });
}
/** Tolerates an older backend that returned the times object directly. */
function toOutcome(response: HltbResponse | HltbTimes | null | undefined): HltbOutcome {
  if (!response || typeof response !== "object") return { times: null, error: false };
  if ("state" in response) {
    if (response.state === "error") return { times: null, error: true };
    if (response.state === "ok") return { times: response.times ?? null, error: false };
    return { times: null, error: false };
  }
  return { times: response as HltbTimes, error: false };
}

function hltbFor(app: App): Promise<HltbOutcome> {
  let p = hltbCache.get(app.appid);
  if (!p) {
    p = fetchHltb(app.appid, app.display_name)
      .then(toOutcome)
      .catch(() => ({ times: null, error: true }));
    hltbCache.set(app.appid, p);
    // A network failure may be a hiccup: let a later visit try again (the backend caches real misses).
    p.then((r) => {
      if (r.error) hltbCache.delete(app.appid);
    });
  }
  return p;
}

/**
 * Runs `load` for `app` once the selection has stayed on it for `delayMs`, so flicking through the
 * home row doesn't start a lookup for every tile that passes by.
 */
function useDelayed<T>(app: App | undefined, delayMs: number, load: ((app: App) => Promise<T | null>) | null) {
  const [value, setValue] = useState<Loadable<T>>({ state: "loading" });
  useEffect(() => {
    if (!app || !load) {
      setValue({ state: "done", value: null });
      return;
    }
    setValue({ state: "loading" });
    let alive = true;
    const timer = window.setTimeout(() => {
      load(app).then((v) => {
        if (alive) setValue({ state: "done", value: v });
      });
    }, delayMs);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [app?.appid]);
  return value;
}

export function useHltb(app: App | undefined): Loadable<HltbOutcome> {
  return useDelayed(app, 450, currentSettings().hltb ? hltbFor : null);
}

export function useAchievements(app: App | undefined): Loadable<Achievements> {
  // Non-Steam shortcuts have no achievements.
  const steam = app && app.app_type !== APP_TYPE_SHORTCUT ? app : undefined;
  return useDelayed(steam, 300, (a) => achievementsFor(a.appid));
}

/** The whole trophy set for a game: every achievement plus the synthetic platinum. */
export function useTrophies(app: App | undefined): Loadable<TrophySet> {
  const steam = app && app.app_type !== APP_TYPE_SHORTCUT ? app : undefined;
  return useDelayed(steam, 120, (a) => trophiesFor(a.appid));
}

/**
 * The summary behind the thin progress line on a tile. `appDetailsStore` already holds the counts for
 * apps Steam has loaded (the common case on Home), so that is read synchronously first; only when it
 * has nothing is the full achievement list fetched, still through the shared queue. Shortcuts and
 * games that are not installed are skipped: there is nothing to track.
 */
export function useTrophyProgress(app: App | undefined): { done: number; total: number } | null {
  const steam = app && app.app_type !== APP_TYPE_SHORTCUT && app.installed ? app : undefined;
  const [quick, setQuick] = useState<{ done: number; total: number } | null>(null);
  useEffect(() => {
    if (!steam) {
      setQuick(null);
      return;
    }
    const read = () => {
      try {
        const summary = (window as any).appDetailsStore?.GetAchievements?.(steam.appid);
        if (summary && summary.nTotal > 0) return { done: summary.nAchieved, total: summary.nTotal };
      } catch {
        // fall through to the full lookup
      }
      return null;
    };
    const immediate = read();
    if (immediate) {
      setQuick(immediate);
      return;
    }
    setQuick(null);
    let alive = true;
    const timer = window.setTimeout(() => {
      trophiesFor(steam.appid).then((set) => {
        if (alive && set) setQuick({ done: set.done, total: set.total });
      });
    }, 400);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [steam?.appid]);
  return quick;
}

/** Seconds, from Steam's live playtime lookup. */
export interface Playtime {
  total: number;
  recent: number;
}

const PLAYTIME_TTL_MS = 60 * 1000;
const playtimeCache = new Map<number, { at: number; p: Promise<Playtime | null> }>();

async function loadPlaytime(appid: number): Promise<Playtime | null> {
  try {
    const res = await SteamClient.Apps.GetPlaytime(appid);
    const total = (Number(res?.nPlaytimeForever) || 0) * 60;
    const recent = (Number(res?.nPlaytimeLastTwoWeeks) || 0) * 60;
    if (total <= 0 && recent <= 0) return null;
    return { total, recent };
  } catch {
    return null;
  }
}

function playtimeFor(app: App): Promise<Playtime | null> {
  const hit = playtimeCache.get(app.appid);
  if (hit && Date.now() - hit.at < PLAYTIME_TTL_MS) return hit.p;
  const p = loadPlaytime(app.appid);
  playtimeCache.set(app.appid, { at: Date.now(), p });
  return p;
}

/**
 * The real playtime for a non-Steam shortcut. The library overview keeps 0 for those (it only
 * counts the running session), but Steam's own app page reads `SteamClient.Apps.GetPlaytime`, which
 * knows the accumulated time — this returns that number, or stays null when there's nothing extra.
 */
export function usePlaytime(app: App | undefined): Loadable<Playtime> {
  const need = app?.app_type === APP_TYPE_SHORTCUT && (app.minutes_playtime_forever ?? 0) === 0;
  return useDelayed(need ? app : undefined, 250, need ? playtimeFor : null);
}

/** Best known playtime total in seconds: the looked-up one when available, else the overview's. */
export function bestPlaytime(app: App | undefined, loaded: Loadable<Playtime>): number {
  if (loaded.state === "done" && loaded.value && loaded.value.total > 0) return loaded.value.total;
  return app ? (app.minutes_playtime_forever ?? 0) * 60 : 0;
}

/** Cached per unit: formatDuration runs on every render of several cards. */
const durationFormats = new Map<string, Intl.NumberFormat>();

/** "45 min", "12 h", "12.5 h" in the Steam UI language's own number and unit style. */
export function formatDuration(seconds: number): string {
  const unit = seconds < 3600 ? "minute" : "hour";
  const value = seconds < 3600 ? Math.max(1, Math.round(seconds / 60)) : Math.round((seconds / 3600) * 2) / 2;
  let format = durationFormats.get(unit);
  if (!format) {
    try {
      format = new Intl.NumberFormat(locale, {
        style: "unit",
        unit,
        unitDisplay: "short",
        maximumFractionDigits: 1,
      });
    } catch {
      // Very old clients without unit formatting: keep the plain fallback.
      return `${value} ${unit === "hour" ? "h" : "min"}`;
    }
    durationFormats.set(unit, format);
  }
  try {
    return format.format(value);
  } catch {
    return `${value} ${unit === "hour" ? "h" : "min"}`;
  }
}

/** "77,8 GB" in the user's (Steam's) number format. */
export function formatBytes(bytes: number): string {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toLocaleString(locale, { maximumFractionDigits: n < 10 ? 1 : 0 })} ${units[i]}`;
}
