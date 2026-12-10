import { NEWS_DESK_LABELS, type NewsDesk } from "@/features/ingest/config";

export const NEWS_INDEX_EMPTY =
  "We're not following a current story right now. Start with Today, or browse the History archive.";

export const NEWS_INDEX_UNAVAILABLE =
  "We couldn't load the News desk just now. Try again shortly, or start with Today.";

export type NewsIndexState = "ready" | "empty" | "unavailable";

export function newsIndexState(
  itemCount: number,
  unavailable = false,
): NewsIndexState {
  if (unavailable) return "unavailable";
  return itemCount > 0 ? "ready" : "empty";
}

export function formatNewsTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "America/New_York",
  }).formatToParts(date);
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${get("month")} ${get("day")}, ${get("year")} · ${get("hour")}:${get("minute")}`;
}

export function newsDeskLabel(desk: NewsDesk) {
  return NEWS_DESK_LABELS[desk];
}
