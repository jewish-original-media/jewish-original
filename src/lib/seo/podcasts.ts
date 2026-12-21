import type { Metadata } from "next";

import type { PodcastEpisode, PodcastShow } from "@/content/podcasts/types";
import {
  podcastEpisodePath,
  podcastShowPath,
  podcastsHomePath,
} from "@/lib/podcasts/urls";
import { youtubeWatchUrl } from "@/lib/podcasts/youtube";
import { serializeJsonLd } from "@/lib/seo/serialize";
import { describe } from "@/lib/seo/describe";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  publisherJsonLd,
  SHARE_IMAGES,
} from "@/lib/seo/site";
import { siteConfig } from "@/lib/site";

export function podcastHomeUrl() {
  return `${siteConfig.url}${podcastsHomePath()}`;
}

export function podcastShowUrl(showSlug: string) {
  return `${siteConfig.url}${podcastShowPath(showSlug)}`;
}

export function podcastEpisodeUrl(showSlug: string, slug: string) {
  return `${siteConfig.url}${podcastEpisodePath(showSlug, slug)}`;
}

export function buildPodcastHomeMetadata(): Metadata {
  return buildPageMetadata({
    title: "Podcasts: The Two Tall Jews Show",
    description:
      "Meyer Grunberg in Jerusalem and Isaac Simon in New York sit down for long talks on Jewish history, culture and life. Listen to every episode.",
    path: podcastsHomePath(),
    image: SHARE_IMAGES.podcasts,
  });
}

export function buildPodcastShowMetadata(show: PodcastShow): Metadata {
  return buildPageMetadata({
    title: show.seo?.title || show.title,
    absolute: Boolean(show.seo?.title),
    description: show.seo?.description || describe(show.description),
    path: podcastShowPath(show.slug),
    index: !show.seo?.noIndex,
    image: SHARE_IMAGES.podcasts,
  });
}

export function buildPodcastEpisodeMetadata(episode: PodcastEpisode): Metadata {
  const withShow = `${episode.title} | ${episode.showTitle}`;
  const metadata = buildPageMetadata({
    title:
      episode.seo?.title || (withShow.length <= 65 ? withShow : episode.title),
    absolute: true,
    description:
      episode.seo?.description ||
      describe(episode.excerpt, episode.description) ||
      `An episode of ${episode.showTitle}.`,
    path: podcastEpisodePath(episode.showSlug, episode.slug),
    index: !episode.seo?.noIndex,
    type: "article",
    image: episode.artwork
      ? { url: episode.artwork.url, alt: episode.artwork.alt }
      : SHARE_IMAGES.podcasts,
  });
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, title: episode.title },
    twitter: { ...metadata.twitter, title: episode.title },
  };
}

export function buildPodcastHomeJsonLd(show: PodcastShow) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Podcasts",
    description:
      "Jewish Original podcasts, beginning with The Two Tall Jews Show.",
    url: podcastHomeUrl(),
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    hasPart: {
      "@type": "PodcastSeries",
      name: show.title,
      url: podcastShowUrl(show.slug),
    },
  };
}

export function buildPodcastShowJsonLd(
  show: PodcastShow,
  episodes: { title: string; slug: string; excerpt?: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "PodcastSeries",
    name: show.title,
    description: show.description,
    url: podcastShowUrl(show.slug),
    webFeed: show.rssUrl,
    author: show.hosts.map((host) => ({
      "@type": "Person",
      name: host.name,
    })),
    publisher: publisherJsonLd,
    episode: episodes.map((episode) => ({
      "@type": "PodcastEpisode",
      name: episode.title,
      url: podcastEpisodeUrl(show.slug, episode.slug),
      description: episode.excerpt,
    })),
  };
}

export function buildPodcastEpisodeJsonLd(episode: PodcastEpisode) {
  const url = podcastEpisodeUrl(episode.showSlug, episode.slug);
  return {
    "@context": "https://schema.org",
    "@type": "PodcastEpisode",
    name: episode.title,
    description: episode.excerpt || episode.description,
    url,
    datePublished: episode.publishedAt,
    duration: episode.durationSeconds
      ? `PT${episode.durationSeconds}S`
      : undefined,
    episodeNumber: episode.episodeNumber,
    partOfSeason: episode.season
      ? { "@type": "PodcastSeason", seasonNumber: episode.season }
      : undefined,
    partOfSeries: {
      "@type": "PodcastSeries",
      name: episode.showTitle,
      url: podcastShowUrl(episode.showSlug),
    },
    associatedMedia: episode.youtubeId
      ? {
          "@type": "VideoObject",
          name: episode.title,
          embedUrl: `https://www.youtube-nocookie.com/embed/${episode.youtubeId}`,
          url: youtubeWatchUrl(episode.youtubeId),
        }
      : episode.audioUrl
        ? {
            "@type": "MediaObject",
            contentUrl: episode.audioUrl,
            encodingFormat: "audio/mpeg",
          }
        : undefined,
    image: episode.artwork?.url,
    publisher: publisherJsonLd,
  };
}

export { serializeJsonLd };

export function buildPodcastBreadcrumbJsonLd(input?: {
  showTitle: string;
  showSlug: string;
  episodeTitle?: string;
  episodeSlug?: string;
}) {
  const items = [
    { name: "Jewish Original", path: "/" },
    { name: "Podcasts", path: "/podcasts" },
  ];
  if (input) {
    items.push({
      name: input.showTitle,
      path: `/podcasts/${input.showSlug}`,
    });
    if (input.episodeTitle && input.episodeSlug) {
      items.push({
        name: input.episodeTitle,
        path: `/podcasts/${input.showSlug}/${input.episodeSlug}`,
      });
    }
  }
  return breadcrumbJsonLd(items);
}
