import Link from "next/link";

import type { PodcastEpisodeSummary } from "@/content/podcasts/types";
import {
  formatDuration,
  formatEpisodeNumber,
  formatPublishedDate,
} from "@/lib/podcasts/format";
import { podcastEpisodePath } from "@/lib/podcasts/urls";

import { EpisodeInlinePlayer } from "./episode-inline-player";

export function EpisodeRow({ episode }: { episode: PodcastEpisodeSummary }) {
  const meta = [
    formatPublishedDate(episode.publishedAt),
    formatDuration(episode.durationSeconds),
    formatEpisodeNumber(episode),
  ].filter(Boolean);
  const href = podcastEpisodePath(episode.showSlug, episode.slug);

  return (
    <article className="j-episode">
      <div className="j-stack" style={{ gap: 10 }}>
        <p className="j-italic">{meta.join(" · ")}</p>
        <h3 className="j-card__title">
          <Link href={href}>{episode.title}</Link>
        </h3>
        {episode.guestNames.length ? (
          <p>With {episode.guestNames.join(", ")}</p>
        ) : null}
        {episode.excerpt ? (
          <p className="j-episode__excerpt">{episode.excerpt}</p>
        ) : null}
      </div>
      <EpisodeInlinePlayer episode={episode} />
    </article>
  );
}
