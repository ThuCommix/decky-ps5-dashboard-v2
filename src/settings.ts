import { t } from "./i18n";

export type BackgroundMode = "art" | "gradient" | "dark" | "image";
export type FocusStyle = "white" | "accent";

/** The rows under the game info, in the order the PS5 home would show them. */
export const HOME_ROW_IDS = ["favorites", "installed", "shortcuts"] as const;
export type HomeRowId = (typeof HOME_ROW_IDS)[number];
export type HomeRowSlot = HomeRowId | "none";

export interface Settings {
  enabled: boolean;
  /** Replace Steam's home with the plugin's PS5-style home screen. */
  ps5Home: boolean;
  /** Repaint Steam's own blues and blue-greys with the PS5 palette, everywhere. */
  palette: boolean;
  accent: string;
  background: BackgroundMode;
  /** Free space above the Recent row, in vh, so the game art shows like the PS5 hero area. */
  heroSpace: number;
  /** Tile corner radius, in px. */
  radius: number;
  focus: FocusStyle;
  /** Restyle the Steam menu and Quick Access menu like the PS5 Control Center. */
  controlCenter: boolean;
  /** Hide the shelves below Recent (What's New, Friends, Recommended). */
  hideShelves: boolean;
  /** Hide the bottom button hint footer bar (A, B, X, Y). */
  hideBottomBar: boolean;
  /**
   * Hide Steam's own top bar on the PS5 screens: the up-press that slides it in is swallowed (Shell.tsx)
   * and its status icons go too. The key is historic — it now hides the whole bar, not just the status.
   */
  hideTopStatus: boolean;
  /** Use an SST (PlayStation) style font. */
  font: boolean;
  /** Cards under the Play button: HowLongToBeat, achievements, playtime, reviews. */
  infoCards: boolean;
  /** Look up HowLongToBeat times (one request per game, cached for a week). */
  hltb: boolean;
  /** Restyle Steam's own library (capsules, focus, tabs). Off leaves it to Steam or plugins like TabMaster. */
  steamLibrary: boolean;
  /** The Game Library tile and shortcuts open Steam's own library (with TabMaster's tabs) instead of the PS5 one. */
  openSteamLibrary: boolean;
  /** Overall scale of the plugin's own screens, in percent. 100 is the default layout. */
  uiScale: number;
  /** Top bar extras. All on by default because Steam's own bar is hidden on the PS5 screens. */
  topNetwork: boolean;
  topDownloads: boolean;
  topNotifications: boolean;
  topFriends: boolean;
  /** Rows shown under the home game info, in order. A row left out is hidden. */
  homeRows: HomeRowId[];
  /** How many tiles the home's top row shows (pinned games included). */
  recentCount: number;
  /** Appids pinned to the front of the home row, in pin order. */
  pinnedApps: number[];
  /** User collection ids shown as extra lower rows on Home, in slot order. */
  homeCollectionRows: string[];
  /** Disable plugin animations, crossfades and smooth scrolling. */
  reduceMotion: boolean;
  /** Custom home background image (a capture URL) when `background` is "image". */
  backgroundImage: string;
}

/** PlayStation blues plus the DualSense / console cover colors. */
export const ACCENTS: { id: string; label: string; color: string }[] = [
  { id: "ps", label: t.accentPs, color: "#0070D1" },
  { id: "light", label: t.accentLight, color: "#1F9BFF" },
  { id: "starlight", label: t.accentStarlight, color: "#6CACE4" },
  { id: "cobalt", label: t.accentCobalt, color: "#2F5BD3" },
  { id: "cosmic", label: t.accentCosmic, color: "#C8102E" },
  { id: "nova", label: t.accentNova, color: "#E58FB5" },
  { id: "purple", label: t.accentPurple, color: "#7B4BC4" },
  { id: "volcanic", label: t.accentVolcanic, color: "#E2532A" },
  { id: "white", label: t.accentWhite, color: "#E6E6E6" },
];

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  ps5Home: true,
  palette: true,
  accent: "ps",
  background: "art",
  heroSpace: 18,
  radius: 12,
  focus: "white",
  controlCenter: true,
  hideShelves: false,
  hideBottomBar: false,
  hideTopStatus: true,
  font: true,
  infoCards: true,
  hltb: true,
  steamLibrary: true,
  openSteamLibrary: false,
  uiScale: 100,
  topNetwork: true,
  topDownloads: true,
  topNotifications: true,
  topFriends: true,
  homeRows: [...HOME_ROW_IDS],
  recentCount: 10,
  pinnedApps: [],
  homeCollectionRows: [],
  reduceMotion: false,
  backgroundImage: "",
};

export const MIN_RECENT_COUNT = 5;
export const MAX_RECENT_COUNT = 20;
export const MAX_COLLECTION_ROWS = 3;

/** Drops unknown/duplicate entries from a stored row list, keeping the saved order. */
export function normalizeHomeRows(value: unknown): HomeRowId[] {
  const list = Array.isArray(value) ? value : HOME_ROW_IDS;
  const out: HomeRowId[] = [];
  for (const id of list) {
    if (HOME_ROW_IDS.includes(id as HomeRowId) && !out.includes(id as HomeRowId)) out.push(id as HomeRowId);
  }
  return out;
}

function uniqueStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === "string" && item && !out.includes(item)) out.push(item);
  }
  return out;
}

export function normalizeCollectionRows(value: unknown): string[] {
  return uniqueStrings(value).slice(0, MAX_COLLECTION_ROWS);
}

export function normalizePinnedApps(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const out: number[] = [];
  for (const item of value) {
    const appid = Number(item);
    if (Number.isInteger(appid) && appid > 0 && !out.includes(appid)) out.push(appid);
  }
  return out;
}

export function normalizeRecentCount(value: unknown): number {
  if (value === null || value === undefined || value === "") return DEFAULT_SETTINGS.recentCount;
  const n = Number(value);
  if (!Number.isFinite(n)) return DEFAULT_SETTINGS.recentCount;
  return Math.max(MIN_RECENT_COUNT, Math.min(MAX_RECENT_COUNT, Math.round(n)));
}

/** Puts `value` in slot `slot` of the custom collection row list, or removes it when null/empty. */
export function setCollectionRowSlot(rows: string[], slot: number, value: string | null): string[] {
  const next = rows.filter((id, i) => i !== slot && id !== value);
  if (value) next.splice(Math.min(slot, next.length), 0, value);
  return next.slice(0, MAX_COLLECTION_ROWS);
}

/** Adds or removes an appid from the pinned list, keeping pin order. */
export function togglePinnedApp(pinned: number[], appid: number): number[] {
  return pinned.includes(appid) ? pinned.filter((id) => id !== appid) : [...pinned, appid];
}

/**
 * Puts `value` in slot `slot` of the row order, or removes the slot when "none" is picked. Choosing a
 * row that is already somewhere else moves it rather than showing it twice.
 */
export function setHomeRowSlot(rows: HomeRowId[], slot: number, value: HomeRowSlot): HomeRowId[] {
  const next = rows.filter((id, i) => i !== slot && id !== value);
  if (value !== "none") next.splice(Math.min(slot, next.length), 0, value);
  return next;
}

export function accentColor(id: string): string {
  return (ACCENTS.find((a) => a.id === id) ?? ACCENTS[0]).color;
}

/** Fill in any keys missing from stored settings (e.g. after an update adds a new option). */
export function withDefaults(stored: Partial<Settings> | null | undefined): Settings {
  const merged = { ...DEFAULT_SETTINGS, ...(stored ?? {}) };
  merged.homeRows = normalizeHomeRows(merged.homeRows);
  merged.recentCount = normalizeRecentCount(merged.recentCount);
  merged.pinnedApps = normalizePinnedApps(merged.pinnedApps);
  merged.homeCollectionRows = normalizeCollectionRows(merged.homeCollectionRows);
  merged.reduceMotion = !!merged.reduceMotion;
  merged.backgroundImage = typeof merged.backgroundImage === "string" ? merged.backgroundImage : "";
  if (!["art", "gradient", "dark", "image"].includes(merged.background)) merged.background = DEFAULT_SETTINGS.background;
  if (merged.background === "image" && !merged.backgroundImage) merged.background = DEFAULT_SETTINGS.background;
  return merged;
}

let current: Settings = DEFAULT_SETTINGS;
/** Screens that want a render when a setting changes (see hooks/useSettings). */
const listeners = new Set<() => void>();

/** The settings in effect, for screens that read them while rendering (set by the plugin's entry point). */
export const currentSettings = () => current;

export function setCurrentSettings(next: Settings) {
  // The entry point calls this on every render(); only a real change should wake the screens up.
  if (next === current) return;
  current = next;
  for (const listener of listeners) listener();
}

/** Calls `listener` whenever the settings change. Returns the unsubscribe. React screens use useSettings(). */
export function subscribeSettings(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The entry point registers the real saver here, so screens can change a setting too. */
let updater: ((patch: Partial<Settings>) => void) | null = null;

export function setSettingsUpdater(fn: (patch: Partial<Settings>) => void) {
  updater = fn;
}

/** Applies a partial settings change and persists it through the plugin entry point. */
export function updateSettings(patch: Partial<Settings>) {
  updater?.(patch);
}
