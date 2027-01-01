import Image from "next/image";

import type { HistoryEntrySummary } from "@/content/history/types";
import { MONTHS } from "@/lib/history/calendar";
import { civilDateParts } from "@/lib/history/on-this-day";

import { Button } from "./button";

const DAY = 86_400_000;
/** 0 to 365, counted in a leap year so February 29 has its place. */
const dayOfYear = (month: number, day: number) =>
  Math.round((Date.UTC(2024, month - 1, day) - Date.UTC(2024, 0, 1)) / DAY);

const point = (day: number, radius: number) => {
  const turn = (day / 366) * 2 * Math.PI - Math.PI / 2;
  return [
    (300 + radius * Math.cos(turn)).toFixed(1),
    (300 + radius * Math.sin(turn)).toFixed(1),
  ];
};
const spoke = (day: number, from: number, to: number) =>
  `M${point(day, from)}L${point(day, to)}`;

/** The year as a ring: one line a day, gold where our archive has a story. */
export function ArchiveWheel({
  entries,
}: {
  entries: readonly HistoryEntrySummary[];
}) {
  const counts = new Map<number, number>();
  for (const { historicalDate } of entries) {
    const { month, day } = historicalDate?.start ?? {};
    if (!month || !day) continue;
    const key = dayOfYear(month, day);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const now = civilDateParts();
  const today = dayOfYear(now.month, now.day);
  const days = Array.from({ length: 366 }, (_, day) => day);

  return (
    <section className="j-pad j-archive">
      <div className="j-split">
        <div className="j-wheel">
          <svg
            aria-label={`The year as a ring of 366 days. ${counts.size} of them have a story in our archive.`}
            role="img"
            viewBox="0 0 600 600"
          >
            <path
              className="j-wheel__empty"
              d={days
                .filter((day) => !counts.has(day))
                .map((day) => spoke(day, 212, 224))
                .join("")}
            />
            <path
              className="j-wheel__story"
              d={[...counts]
                .map(([day, count]) =>
                  spoke(day, 206, 232 + Math.min(count, 3) * 9),
                )
                .join("")}
            />
            <path className="j-wheel__today" d={spoke(today, 198, 274)} />
            {MONTHS.map((month, index) => {
              const [x, y] = point(dayOfYear(index + 1, 15), 285);
              return (
                <text key={month} x={x} y={y}>
                  {month.slice(0, 3)}
                </text>
              );
            })}
          </svg>
          <Image
            alt=""
            height={934}
            sizes="260px"
            src="/brand/otd-seal.png"
            width={944}
          />
        </div>
        <div className="j-stack">
          <h2 className="j-h2">It all grows from one archive</h2>
          <p className="j-italic j-lead">
            Each gold line is a day of the year with a story of our people.
          </p>
          <p className="j-copy">
            {entries.length > 0 ? `${entries.length} stories so far. ` : ""}
            Jewish Today opens with one. The Timeline puts them on a map, and
            Kesher hides them in a puzzle. Your Jewish Day sets one beside the
            day someone you love was born.
          </p>
          <Button href="/history">Find a story</Button>
        </div>
      </div>
    </section>
  );
}
