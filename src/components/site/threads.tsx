import Link from "next/link";

import type { HistoryHub } from "@/content/history/hubs";
import { alongThread, ERA_MARKS } from "@/lib/history/year-wheel";

/** Every topic or place as a thread, with a bead for each story on its year. */
export function Threads({
  hubs,
  label,
}: {
  hubs: readonly HistoryHub[];
  label: string;
}) {
  if (hubs.length === 0) return null;
  return (
    <div className="j-threads">
      <div className="j-threads__head">
        <h3>{label}</h3>
        <span aria-hidden="true" className="j-threads__years">
          {ERA_MARKS.map((year) => (
            <span key={year} style={{ left: `${alongThread(year)}%` }}>
              {year}
            </span>
          ))}
        </span>
      </div>
      <ul>
        {hubs.map((hub) => {
          const beads = [
            ...new Set(
              hub.entries.flatMap(
                (entry) => entry.historicalDate?.start?.year ?? [],
              ),
            ),
          ].map((year) => `M${(alongThread(year) * 10).toFixed(1)},12h.01`);
          return (
            <li key={hub.path}>
              <Link className="j-thread" href={hub.path} prefetch={false}>
                <span className="j-thread__name">
                  {hub.name}
                  <small>
                    {hub.entries.length}
                    <span className="sr-only"> stories</span>
                  </small>
                </span>
                <svg
                  aria-hidden="true"
                  preserveAspectRatio="none"
                  viewBox="0 0 1000 24"
                >
                  <path className="j-thread__line" d="M0,12H1000" />
                  <path className="j-thread__edge" d={beads.join("")} />
                  <path className="j-thread__beads" d={beads.join("")} />
                </svg>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
