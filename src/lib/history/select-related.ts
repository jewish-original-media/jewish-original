import type { HistoryEntrySummary } from "@/content/history/types";

/** Stories sharing this story's rarest topics, closest in time first. */
export function selectRelated(
  entry: HistoryEntrySummary,
  entries: readonly HistoryEntrySummary[],
  limit = 3,
) {
  const counts = new Map<string, number>();
  for (const item of entries) {
    for (const topic of item.topics) {
      counts.set(topic.slug, (counts.get(topic.slug) ?? 0) + 1);
    }
  }
  const year = entry.historicalDate?.start?.year ?? 0;
  const topics = new Set(entry.topics.map((topic) => topic.slug));
  return entries
    .filter((item) => item._id !== entry._id && item.slug !== entry.slug)
    .map((item) => ({
      item,
      score: item.topics.reduce(
        (total, topic) =>
          topics.has(topic.slug)
            ? total + 1 / (counts.get(topic.slug) ?? 1)
            : total,
        0,
      ),
      distance: Math.abs((item.historicalDate?.start?.year ?? 0) - year),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.distance - b.distance)
    .slice(0, limit)
    .map(({ item }) => item);
}
