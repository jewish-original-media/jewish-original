import type { HistoryEntrySummary } from "@/content/history/types";

export type HomeHistoryPresentation = {
  lead: HistoryEntrySummary | null;
  supporting: HistoryEntrySummary[];
  onThisDay: boolean;
  title: "On this day" | "This week in Jewish history" | "From the archive";
};

export type CalendarDay = { month: number; day: number };

const DAY_MS = 86_400_000;

// Days between two calendar dates, ignoring the year and wrapping at New Year.
function calendarDistance(today: CalendarDay, entry: HistoryEntrySummary) {
  const start = entry.historicalDate?.start;
  if (!start?.month || !start.day) return Number.POSITIVE_INFINITY;
  const a = Date.UTC(2001, today.month - 1, today.day);
  const b = Date.UTC(2001, start.month - 1, start.day);
  const diff = Math.abs(a - b) / DAY_MS;
  return Math.min(diff, 365 - diff);
}

export function composeHomeHistory(
  entries: HistoryEntrySummary[],
  onThisDay: HistoryEntrySummary[] = [],
  today?: CalendarDay,
): HomeHistoryPresentation {
  const todayLead = onThisDay[0];
  // With a date, the homepage shows the stories closest to today rather than
  // the newest by historical date.
  const ordered = today
    ? [...entries].sort(
        (left, right) =>
          calendarDistance(today, left) - calendarDistance(today, right),
      )
    : entries;
  const lead =
    ordered.find((entry) => entry._id === todayLead?._id) ??
    todayLead ??
    ordered[0] ??
    null;
  const supporting = ordered
    .filter((entry) => entry._id !== lead?._id)
    .slice(0, 2);
  const isToday = Boolean(todayLead && lead && todayLead._id === lead._id);
  const nearby =
    !isToday && today && lead ? calendarDistance(today, lead) <= 7 : false;

  return {
    lead,
    supporting,
    onThisDay: isToday,
    title: isToday
      ? "On this day"
      : nearby
        ? "This week in Jewish history"
        : "From the archive",
  };
}
