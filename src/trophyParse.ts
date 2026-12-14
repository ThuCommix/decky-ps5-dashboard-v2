import { locale, t } from "./i18n";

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

/** Steam has no trophy tiers; close to the console's feel: gold for the rarest, then silver, bronze. */
function tierFor(percent: number): TrophyTier {
  if (percent > 0 && percent <= 10) return "gold";
  if (percent > 0 && percent <= 25) return "silver";
  return "bronze";
}

export const TIER_ORDER: Record<TrophyTier, number> = { platinum: 0, gold: 1, silver: 2, bronze: 3 };

/** Turns Steam's achievement response (an object or JSON string) into the PS5 trophy set. */
export function parseTrophies(appid: number, response: any): TrophySet | null {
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
