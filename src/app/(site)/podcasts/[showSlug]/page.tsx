import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Image from "next/image";
import { notFound } from "next/navigation";

import { EpisodeRow } from "@/components/podcasts/episode-row";
import { PodcastPreviewBanner } from "@/components/podcasts/podcast-preview-banner";
import { Button } from "@/components/site/button";
import { FOUNDER_PHOTOS } from "@/content/media/public-assets";
import {
  getPodcastEpisodes,
  getPodcastShow,
  getPublishedPodcastShowSlugs,
} from "@/content/podcasts/fetch";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildPodcastBreadcrumbJsonLd,
  buildPodcastShowJsonLd,
  buildPodcastShowMetadata,
} from "@/lib/seo/podcasts";

type ShowPageProps = {
  params: Promise<{ showSlug: string }>;
};

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    return await getPublishedPodcastShowSlugs();
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: ShowPageProps): Promise<Metadata> {
  const [{ showSlug }, { isEnabled: preview }] = await Promise.all([
    params,
    draftMode(),
  ]);
  const show = await getPodcastShow(showSlug, preview);
  if (!show) {
    return { title: "Podcast", robots: { index: false, follow: false } };
  }
  const metadata = buildPodcastShowMetadata(show);
  return preview
    ? { ...metadata, robots: { index: false, follow: false } }
    : metadata;
}

export default async function PodcastShowPage({ params }: ShowPageProps) {
  const [{ showSlug }, { isEnabled: preview }] = await Promise.all([
    params,
    draftMode(),
  ]);
  const show = await getPodcastShow(showSlug, preview);
  if (!show) notFound();
  const episodes = await getPodcastEpisodes(show.slug, preview);
  const [latest, ...archive] = episodes;

  return (
    <>
      {preview ? <PodcastPreviewBanner /> : null}
      {!preview ? (
        <>
          <JsonLd data={buildPodcastShowJsonLd(show, episodes)} />
          <JsonLd
            data={buildPodcastBreadcrumbJsonLd({
              showTitle: show.title,
              showSlug: show.slug,
            })}
          />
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
          {latest ? (
            <>
              <div className="j-row">
                <h2 className="j-h2">Latest episode</h2>
              </div>
              <div className="j-episodes">
                <EpisodeRow episode={latest} />
              </div>
            </>
          ) : null}
          {archive.length ? (
            <>
              <div className="j-row" style={{ paddingTop: "var(--j-block)" }}>
                <h2 className="j-h2">More to hear</h2>
              </div>
              <div className="j-episodes">
                {archive.map((episode) => (
                  <EpisodeRow episode={episode} key={episode._id} />
                ))}
              </div>
            </>
          ) : null}
        </section>
      </div>
    </>
  );
}
