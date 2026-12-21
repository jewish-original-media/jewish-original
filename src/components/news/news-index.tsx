import Link from "next/link";

import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import type { CuratedNewsCard } from "@/content/news/types";
import {
  NEWS_INDEX_EMPTY,
  NEWS_INDEX_UNAVAILABLE,
  formatNewsTime,
  newsIndexState,
} from "@/lib/news/display";

type NewsIndexProps = {
  items: CuratedNewsCard[];
  unavailable?: boolean;
};

export function NewsCard({ item }: { item: CuratedNewsCard }) {
  return (
    <TrackedAnchor
      className="j-news"
      event="news_outbound"
      href={item.sourceUrl}
      rel="noopener noreferrer"
      target="_blank"
    >
      <span className="j-italic">
        {item.publisher},{" "}
        <time dateTime={item.sourcePublishedAt}>
          {formatNewsTime(item.sourcePublishedAt)}
        </time>
      </span>
      <span className="j-card__title">{item.headline}</span>
      <span>{item.jomContext}</span>
    </TrackedAnchor>
  );
}

export function NewsIndex({ items, unavailable = false }: NewsIndexProps) {
  const state = newsIndexState(items.length, unavailable);

  return (
    <div className="j">
      <header className="j-sand j-pad">
        <div className="j-row" style={{ paddingBottom: 0 }}>
          <h1 className="j-h1">What we’re following</h1>
          <p className="j-copy" style={{ maxWidth: "34ch" }}>
            Headlines from around the Jewish world, from the last 30 days. Each
            one opens at its publisher.
          </p>
        </div>
      </header>
      <section className="j-pad">
        {state === "ready" ? (
          <ol className="j-newslist">
            {items.map((item) => (
              <li key={item.id}>
                <NewsCard item={item} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="j-stack">
            {state === "unavailable"
              ? NEWS_INDEX_UNAVAILABLE
              : NEWS_INDEX_EMPTY}{" "}
            <Link href="/today">See Jewish Today</Link>
          </p>
        )}
      </section>
    </div>
  );
}
