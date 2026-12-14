import type { TrophySet, TrophyTier } from "./trophyParse";

/** Point values per earned trophy: enough for a level curve without pretending to be Sony's exact table. */
export const TIER_POINTS: Record<TrophyTier, number> = { bronze: 1, silver: 2, gold: 4, platinum: 8 };

export interface LevelInfo {
  level: number;
  /** Points earned into the current level. */
  into: number;
  /** Points needed to finish the current level. */
  need: number;
}

/**
 * Converts earned trophies into a PS5-like level. Level 1 starts at zero points, costs 8 points, and
 * each following level costs 4 more than the previous one, so the curve slows down as it grows.
 */
export function trophyLevelInfo(points: number): LevelInfo {
  let remaining = Math.max(0, Math.floor(points));
  let level = 1;
  let need = 8;
  while (remaining >= need) {
    remaining -= need;
    level++;
    need += 4;
  }
  return { level, into: remaining, need };
}

export interface TrophySummary {
  /** Games that actually have a trophy set. */
  games: number;
  /** Games whose platinum is earned (every trophy unlocked). */
  completedGames: number;
  /** Sum of each tier's earned count, platinum included. */
  tiers: Record<TrophyTier, number>;
  points: number;
  level: LevelInfo;
  /** Own-achievement completion: done / total across all counted games. */
  done: number;
  total: number;
  completion: number;
}

export function summarizeTrophies(sets: (TrophySet | null | undefined)[]): TrophySummary {
  const tiers: Record<TrophyTier, number> = { platinum: 0, gold: 0, silver: 0, bronze: 0 };
  let games = 0;
  let completedGames = 0;
  let done = 0;
  let total = 0;
  for (const set of sets) {
    if (!set || set.total <= 0) continue;
    games++;
    if (set.platinum) completedGames++;
    done += set.done;
    total += set.total;
    for (const tier of ["platinum", "gold", "silver", "bronze"] as const) {
      tiers[tier] += set.tiers[tier].earned;
    }
  }
  const points = (Object.keys(TIER_POINTS) as TrophyTier[]).reduce((sum, tier) => sum + tiers[tier] * TIER_POINTS[tier], 0);
  return {
    games,
    completedGames,
    tiers,
    points,
    level: trophyLevelInfo(points),
    done,
    total,
    completion: total > 0 ? done / total : 0,
  };
}
