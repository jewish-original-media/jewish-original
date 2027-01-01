import Image from "next/image";

import type { HistoryEntrySummary } from "@/content/history/types";
import { civilDateParts } from "@/lib/history/on-this-day";
import { DAYS, dayOfYear, MONTH_SPOTS, spoke } from "@/lib/history/year-wheel";

import { Button } from "./button";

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
  const days = Array.from({ length: DAYS }, (_, day) => day);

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
            {MONTH_SPOTS.map(({ name, x, y }) => (
              <text key={name} x={x} y={y}>
                {name.slice(0, 3)}
              </text>
            ))}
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
