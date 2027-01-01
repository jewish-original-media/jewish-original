import type { HistoryEntrySummary } from "@/content/history/types";

import { MONTHS } from "./calendar";

export function dayLabel(entry: HistoryEntrySummary) {
  const { month, day, year } = entry.historicalDate?.start ?? {};
  return month && day ? `${MONTHS[month - 1]} ${day}, ${year}` : "";
}

/** The stories on the calendar pages either side of this one. */
export function neighborsInYear(
  slug: string,
  entries: readonly HistoryEntrySummary[],
) {
  const order = (entry: HistoryEntrySummary) => {
    const { month, day, year } = entry.historicalDate?.start ?? {};
    return month && day ? month * 1e6 + day * 1e4 + (year ?? 0) : null;
  };
  const dated = entries
    .filter((entry) => order(entry) !== null)
    .sort((a, b) => order(a)! - order(b)! || a.slug.localeCompare(b.slug));
  const index = dated.findIndex((entry) => entry.slug === slug);
  if (index < 0 || dated.length < 3) return {};
  return {
    before: dated[(index - 1 + dated.length) % dated.length],
    after: dated[(index + 1) % dated.length],
  };
}
