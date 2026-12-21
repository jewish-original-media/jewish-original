import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Image from "next/image";

import { EpisodeRow } from "@/components/podcasts/episode-row";
import { PodcastPreviewBanner } from "@/components/podcasts/podcast-preview-banner";
import { Button } from "@/components/site/button";
import { FOUNDER_PHOTOS } from "@/content/media/public-assets";
import { getPodcastEpisodes, getPodcastShow } from "@/content/podcasts/fetch";
import { TTJS_SHOW_SLUG } from "@/lib/podcasts/urls";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildPodcastBreadcrumbJsonLd,
  buildPodcastHomeMetadata,
  buildPodcastShowJsonLd,
} from "@/lib/seo/podcasts";

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled: preview } = await draftMode();
  const metadata = buildPodcastHomeMetadata();
  return preview
    ? { ...metadata, robots: { index: false, follow: false } }
    : metadata;
}

export default async function PodcastsPage() {
  const { isEnabled: preview } = await draftMode();
  const show = await getPodcastShow(TTJS_SHOW_SLUG, preview);
  if (!show) {
    return (
      <div className="j">
        <section className="j-pad j-stack">
          <h1 className="j-h1">The Two Tall Jews Show</h1>
          <p className="j-copy">New episodes are on their way.</p>
        </section>
      </div>
    );
  }

  const episodes = await getPodcastEpisodes(show.slug, preview);

  return (
    <>
      {preview ? <PodcastPreviewBanner /> : null}
      {!preview ? (
        <>
          <JsonLd data={buildPodcastShowJsonLd(show, episodes)} />
          <JsonLd data={buildPodcastBreadcrumbJsonLd()} />
        </>
      ) : null}
      <div className="j">
        <section className="j-pad j-show">
          <div className="j-split">
            <div className="j-stack">
              <h1 className="j-badge">
                <Image
                  alt={show.title}
                  height={469}
                  priority
                  sizes="280px"
                  src="/brand/ttjs-logo.png"
                  width={577}
                />
              </h1>
              {show.tagline ? (
                <p className="j-italic j-quote">{show.tagline}</p>
              ) : null}
              <p className="j-copy">{show.description}</p>
              <div className="j-actions">
                {show.spotifyUrl ? (
                  <Button href={show.spotifyUrl}>Spotify</Button>
                ) : null}
                {show.appleUrl ? (
                  <Button href={show.appleUrl}>Apple Podcasts</Button>
                ) : null}
                {show.youtubeUrl ? (
                  <Button href={show.youtubeUrl}>YouTube</Button>
                ) : null}
              </div>
            </div>
            <div className="j-photo">
              <Image
                alt={FOUNDER_PHOTOS.street.alt}
                fill
                priority
                sizes="(max-width: 820px) 100vw, 50vw"
                src={FOUNDER_PHOTOS.street.src}
                style={{ objectPosition: "55% 75%" }}
              />
            </div>
          </div>
        </section>

        <section className="j-pad" id="episodes">
          <div className="j-row">
            <h2 className="j-h2">Episodes</h2>
            {preview ? (
              <p>Drafts in review. Only you can see these.</p>
            ) : (
              <p>
                {episodes.length} to hear, hosted by{" "}
                {show.hosts.map((host) => host.name).join(" and ")}
              </p>
            )}
          </div>
          <div className="j-episodes">
            {episodes.map((episode) => (
              <EpisodeRow episode={episode} key={episode._id} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
