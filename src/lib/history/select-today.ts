import type { HistoryEntrySummary } from "@/content/history/types";

import { civilDateParts, matchesOnThisDayHistory } from "./on-this-day";

/** Today's stories from an already loaded index, in Eastern Time. */
export function selectOnThisDay(entries: readonly HistoryEntrySummary[]) {
  const today = civilDateParts();
  return {
    today,
    matches: entries.filter((entry) =>
      matchesOnThisDayHistory(entry, today.month, today.day),
    ),
  };
}
