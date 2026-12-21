import "server-only";

import { cache } from "react";

import {
  getDraftSanityClient,
  getPublishedSanityClient,
} from "@/lib/sanity/client";
import { PODCAST_FEED_URL, parsePodcastFeed } from "@/lib/podcasts/feed";
import { TTJS_SHOW_SLUG } from "@/lib/podcasts/urls";
import { isYouTubeId, parseYouTubeId } from "@/lib/podcasts/youtube";

import {
  draftPodcastCandidateQuery,
  draftPodcastShowCandidateQuery,
  podcastEpisodeIndexQuery,
  podcastEpisodeQuery,
  podcastShowQuery,
} from "./queries";
import type {
  PodcastEpisode,
  PodcastEpisodeSummary,
  PodcastShow,
} from "./types";

const publishedOptions = {
  next: {
    revalidate: 3600,
    tags: ["podcasts"],
  },
};

const previewOptions = {
  cache: "no-store" as const,
};

type SanityEpisode = Omit<PodcastEpisode, "relatedEpisodes" | "source"> & {
  youtubeId?: string;
  youtubeUrl?: string;
  relatedEpisodes?: {
    episode?: PodcastEpisodeSummary;
  }[];
};

function withVerifiedYouTube(episode: SanityEpisode): PodcastEpisode {
  const youtubeId = isYouTubeId(episode.youtubeId)
    ? episode.youtubeId
    : parseYouTubeId(episode.youtubeUrl);

  return {
    ...episode,
    youtubeId,
    relatedEpisodes: (episode.relatedEpisodes || [])
      .map((item) => item.episode)
      .filter((item): item is PodcastEpisodeSummary => Boolean(item)),
    source: "sanity",
  };
}

export async function getPodcastShow(showSlug: string, preview: boolean) {
  const client = preview ? getDraftSanityClient() : getPublishedSanityClient();
  const show = await client.fetch<PodcastShow | null>(
    podcastShowQuery,
    { preview, showSlug },
    preview ? previewOptions : publishedOptions,
  );
  if (!show) return null;
  return { ...show, markSrc: show.markSrc || "/brand/ttjs-mark.png" };
}

/**
 * Every episode comes from the show's feed. An episode that also exists in
 * Sanity uses that version, which can carry a video, guests and chapters.
 */
const getFeedEpisodes = cache(async () => {
  const response = await fetch(PODCAST_FEED_URL, publishedOptions);
  // Throwing keeps the last good pages up instead of publishing an empty list.
  if (!response.ok) throw new Error(`Podcast feed answered ${response.status}`);
  return parsePodcastFeed(await response.text());
});

export async function getPodcastEpisodes(
  showSlug: string,
  preview: boolean,
): Promise<PodcastEpisodeSummary[]> {
  const client = preview ? getDraftSanityClient() : getPublishedSanityClient();
  const edited = await client.fetch<PodcastEpisodeSummary[]>(
    podcastEpisodeIndexQuery,
    { preview, showSlug },
    preview ? previewOptions : publishedOptions,
  );
  if (showSlug !== TTJS_SHOW_SLUG) return edited;
  const slugs = new Set(edited.map((episode) => episode.slug));
  const feed = await getFeedEpisodes();
  return [
    ...edited,
    ...feed.filter((episode) => !slugs.has(episode.slug)),
  ].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export const getPodcastEpisode = cache(
  async (
    showSlug: string,
    slug: string,
    preview: boolean,
  ): Promise<PodcastEpisode | null> => {
    const client = preview
      ? getDraftSanityClient()
      : getPublishedSanityClient();
    const edited = await client.fetch<SanityEpisode | null>(
      podcastEpisodeQuery,
      { preview, showSlug, slug },
      preview
        ? previewOptions
        : {
            next: {
              revalidate: 3600,
              tags: ["podcasts", `podcast:${showSlug}:${slug}`],
            },
          },
    );
    const episode = edited
      ? withVerifiedYouTube(edited)
      : showSlug === TTJS_SHOW_SLUG
        ? (await getFeedEpisodes()).find((item) => item.slug === slug)
        : undefined;
    if (!episode) return null;
    if (episode.relatedEpisodes.length) return episode;

    const all = await getPodcastEpisodes(showSlug, preview);
    const at = all.findIndex((item) => item.slug === slug);
    const start = Math.max(0, Math.min(at - 1, all.length - 4));
    return {
      ...episode,
      relatedEpisodes: all
        .slice(start, start + 4)
        .filter((item) => item.slug !== slug)
        .slice(0, 3),
    };
  },
);

export async function getPublishedPodcastSlugs() {
  return (await getPodcastEpisodes(TTJS_SHOW_SLUG, false)).map(
    ({ showSlug, slug, publishedAt }) => ({ showSlug, slug, publishedAt }),
  );
}

export async function getDraftPodcastCandidate(slug: string) {
  return getDraftSanityClient().fetch<{
    slug: string;
    showSlug: string;
  } | null>(draftPodcastCandidateQuery, { slug }, previewOptions);
}

export async function getDraftPodcastShowCandidate(slug: string) {
  return getDraftSanityClient().fetch<{ slug: string } | null>(
    draftPodcastShowCandidateQuery,
    { slug },
    previewOptions,
  );
}
