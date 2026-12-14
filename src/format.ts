import { locale } from "./i18n";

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
