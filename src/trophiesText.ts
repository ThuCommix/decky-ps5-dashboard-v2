import { TrophyTier } from "./gameinfo";
import { locale, t } from "./i18n";

/** The localized tier name shown on the trophy pills and summary cards. */
export function tierName(tier: TrophyTier): string {
  switch (tier) {
    case "platinum":
      return t.trophyPlatinum;
    case "gold":
      return t.trophyGold;
    case "silver":
      return t.trophySilver;
    default:
      return t.trophyBronze;
  }
}

/** "16 Dec 2026" in Steam's language, for an unlock time in RTime seconds. */
export function trophyLabel(unlockedAt: number): string {
  if (!unlockedAt) return "";
  const date = new Date(unlockedAt * 1000);
  try {
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}
