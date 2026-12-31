import type { Metadata } from "next";

import { getHistoryIndex } from "@/content/history/fetch";
import { matchesOnThisDayHistory } from "@/lib/history/on-this-day";

import { Studio, type DayStory } from "./studio";
import "./your-day.css";

export const revalidate = 300;

// Early preview: linked from the site, but kept out of search for now.
export const metadata: Metadata = {
  title: "Your Jewish Day (preview)",
  robots: { index: false, follow: false },
};

// Days of remembrance should not be the first suggestion on a celebration print.
const HEAVY =
  /holocaust|shoah|nazi|massacre|pogrom|murder|kill|attack|bomb|expel|expuls|death|dies\b|\bwar\b|camp\b|ghetto|arrest|round-?up|deport|riot|execut|hang(ed|ing)|terror|hijack|destr(oy|uct)|burn|libel|victim|hostage|crash|assassin/i;

export default async function YourDayPage() {
  const entries = await getHistoryIndex(false).catch(() => []);
  const stories: DayStory[] = [];

  for (const entry of entries) {
    const month = entry.historicalDate?.start?.month;
    const day = entry.historicalDate?.start?.day;
    if (!month || !day || !matchesOnThisDayHistory(entry, month, day)) continue;
    stories.push({
      slug: entry.slug,
      month,
      day,
      year: entry.historicalDate?.start?.year,
      title: entry.title,
      text: entry.excerpt ?? "",
      heavy: HEAVY.test(`${entry.title} ${entry.excerpt ?? ""}`),
    });
  }

  stories.sort((a, b) => Number(a.heavy) - Number(b.heavy));

  return (
    <main>
      <Studio stories={stories} />
    </main>
  );
}
