import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import type { CuratedNewsCard } from "@/content/news/types";
import { formatNewsTime } from "@/lib/news/display";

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
