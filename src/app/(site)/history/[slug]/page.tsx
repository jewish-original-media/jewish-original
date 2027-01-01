import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { HistoryBody } from "@/components/history/history-body";
import { HistoryFeaturedMedia } from "@/components/history/history-featured-media";
import { HubLinks } from "@/components/history/hub-page";
import { HistoryPreviewBanner } from "@/components/history/history-preview-banner";
import { Arrow, Button } from "@/components/site/button";
import {
  getHistoryEntry,
  getHistoryIndex,
  getPublishedHistorySlugs,
} from "@/content/history/fetch";
import { hubsForEntry } from "@/content/history/hubs";
import { formatContentWarningList } from "@/lib/history/content-warnings";
import { formatHistoricalDate } from "@/lib/history/format-date";
import { dayLabel, neighborsInYear } from "@/lib/history/neighbors";
import { selectRelated } from "@/lib/history/select-related";
import { JsonLd } from "@/components/seo/json-ld";
import {
  buildHistoryBreadcrumbJsonLd,
  buildHistoryJsonLd,
  buildHistoryMetadata,
  historyEntryUrl,
} from "@/lib/seo/history";

type HistoryPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    return await getPublishedHistorySlugs();
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: HistoryPageProps): Promise<Metadata> {
  const [{ slug }, { isEnabled: preview }] = await Promise.all([
    params,
    draftMode(),
  ]);
  const entry = await getHistoryEntry(slug, preview);
  if (!entry) {
    return {
      title: "History entry",
      robots: { index: false, follow: false },
    };
  }
  return buildHistoryMetadata(entry, preview);
}

export default async function HistoryEntryPage({ params }: HistoryPageProps) {
  const [{ slug }, { isEnabled: preview }] = await Promise.all([
    params,
    draftMode(),
  ]);
  const entry = await getHistoryEntry(slug, preview);
  if (!entry) notFound();

  const displayDate = formatHistoricalDate(
    entry.historicalDate,
    entry.entryKind,
    entry.observanceRule,
  );
  const shareUrl = historyEntryUrl(entry.slug);
  const shareText = `${entry.title} | Jewish Original`;
  const entries = await getHistoryIndex(false);
  const related = selectRelated(entry, entries);
  const hubs = hubsForEntry(entry, entries);
  const { before, after } = neighborsInYear(entry.slug, entries);

  return (
    <>
      {preview ? (
        <HistoryPreviewBanner workflowStatus={entry.workflowStatus} />
      ) : (
        <>
          <JsonLd data={buildHistoryJsonLd(entry)} />
          <JsonLd
            data={buildHistoryBreadcrumbJsonLd({
              title: entry.title,
              slug: entry.slug,
            })}
          />
        </>
      )}

      <div className="j">
        <article>
          <header className="j-pattern j-story-head j-woven">
            <Link href="/history">
              <Image
                alt="On This Day in Jewish History"
                height={934}
                sizes="128px"
                src="/brand/otd-seal.png"
                style={{ width: 128, height: "auto" }}
                width={944}
              />
            </Link>
            <p className="j-date">{displayDate}</p>
            <h1 className="j-story-title">{entry.title}</h1>
          </header>

          {entry.primaryImage ? (
            <HistoryFeaturedMedia image={entry.primaryImage} />
          ) : null}

          <div className="j-pad">
            <div className="j-reading">
              {entry.contentWarnings.length ? (
                <aside aria-label="Content note" className="j-warning">
                  <strong>Content note:</strong>{" "}
                  {entry.contentWarningNote ||
                    formatContentWarningList(entry.contentWarnings)}
                  .
                </aside>
              ) : null}
              <HistoryBody value={entry.body} />
              <div className="j-share">
                <span>Share this story</span>
                <a
                  href={`mailto:?subject=${encodeURIComponent(shareText)}&body=${encodeURIComponent(shareUrl)}`}
                >
                  Email
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  rel="noreferrer"
                >
                  Facebook
                </a>
                <a
                  href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
                  rel="noreferrer"
                >
                  X
                </a>
              </div>
            </div>
          </div>
        </article>

        <section style={{ padding: "0 var(--j-pad) var(--j-block)" }}>
          {before && after ? (
            <nav aria-label="Turn the page" className="j-turn">
              <Link href={`/history/${before.slug}`}>
                <span className="j-turn__day">
                  <Arrow back /> {dayLabel(before)}
                </span>
                <span className="j-card__title">{before.title}</span>
              </Link>
              <Link href={`/history/${after.slug}`}>
                <span className="j-turn__day">
                  {dayLabel(after)} <Arrow />
                </span>
                <span className="j-card__title">{after.title}</span>
              </Link>
            </nav>
          ) : null}
          {related.length ? (
            <>
              <h2 className="j-h3" style={{ paddingBottom: 24 }}>
                Keep reading
              </h2>
              <div className="j-cards" style={{ paddingBottom: 28 }}>
                {related.map((item) => (
                  <Link
                    className="j-card"
                    href={`/history/${item.slug}`}
                    key={item._id}
                  >
                    <span className="j-italic">
                      {formatHistoricalDate(
                        item.historicalDate,
                        item.entryKind,
                        item.observanceRule,
                      )}
                    </span>
                    <span className="j-card__title">{item.title}</span>
                  </Link>
                ))}
              </div>
            </>
          ) : null}
          {hubs.length ? (
            <>
              <h2 className="j-hubs__label">Follow a thread</h2>
              <HubLinks hubs={hubs} />
            </>
          ) : null}
          <Button href="/history#year">Walk through the year</Button>
        </section>
      </div>
    </>
  );
}
