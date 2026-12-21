import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Image from "next/image";

import { HistoryArchiveDiscovery } from "@/components/history/history-archive-discovery";
import { HubLinks } from "@/components/history/hub-page";
import { HistoryPreviewBanner } from "@/components/history/history-preview-banner";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/site/button";
import { YearBrowser } from "@/components/site/year-browser";
import {
  collectPublishedFacets,
  filterAndSortHistoryArchive,
  paginateHistoryArchive,
  parseHistoryArchiveSearch,
} from "@/content/history/archive";
import {
  getHistoryFilterLabel,
  getHistoryIndex,
} from "@/content/history/fetch";
import { collectHubs } from "@/content/history/hubs";
import { composeHomeHistory } from "@/features/homepage/history";
import { MONTHS } from "@/lib/history/calendar";
import { formatHistoricalDate } from "@/lib/history/format-date";
import { selectOnThisDay } from "@/lib/history/select-today";
import { siteSocial } from "@/lib/site";
import {
  buildHistoryArchiveJsonLd,
  buildHistoryArchiveMetadata,
  buildHistoryBreadcrumbJsonLd,
} from "@/lib/seo/history";

type HistoryIndexPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({
  searchParams,
}: HistoryIndexPageProps): Promise<Metadata> {
  const [{ isEnabled: preview }, resolvedSearchParams] = await Promise.all([
    draftMode(),
    searchParams,
  ]);
  const search = parseHistoryArchiveSearch(resolvedSearchParams);
  const filterLabel = search.filter
    ? await getHistoryFilterLabel(preview, search.filter)
    : null;

  return buildHistoryArchiveMetadata({
    browsing: search.isBrowsing,
    preview,
    title: search.query
      ? `Search: ${search.query}`
      : filterLabel?.name || undefined,
  });
}

export default async function HistoryIndexPage({
  searchParams,
}: HistoryIndexPageProps) {
  const [{ isEnabled: preview }, resolvedSearchParams] = await Promise.all([
    draftMode(),
    searchParams,
  ]);
  const search = parseHistoryArchiveSearch(resolvedSearchParams);
  const entries = await getHistoryIndex(false);

  if (search.isBrowsing) {
    const page = paginateHistoryArchive(
      filterAndSortHistoryArchive(entries, search),
      search.page,
    );
    return (
      <>
        {preview ? <HistoryPreviewBanner /> : null}
        <div className="j">
          <header className="j-pattern j-story-head">
            <h1 className="j-h1">On This Day in Jewish History</h1>
            <Button href="/history">Walk through the year</Button>
          </header>
          <section className="j-pad">
            <HistoryArchiveDiscovery
              facets={collectPublishedFacets(entries)}
              items={page.items}
              page={page.page}
              pageCount={page.pageCount}
              search={search}
              total={page.total}
            />
          </section>
        </div>
      </>
    );
  }

  const { matches, today } = selectOnThisDay(entries);
  const { lead, onThisDay } = composeHomeHistory(entries, matches, today);
  const others = matches.filter((entry) => entry._id !== lead?._id);
  const stories = entries
    .flatMap((entry) => {
      const start = entry.historicalDate?.start;
      if (!start?.year || !start.month || !start.day) return [];
      return [
        {
          slug: entry.slug,
          title: entry.title,
          year: start.year,
          month: start.month,
          day: start.day,
          topics: entry.topics.map((topic) => topic.name),
        },
      ];
    })
    .sort((a, b) => a.month - b.month || a.day - b.day || a.year - b.year);

  return (
    <>
      {preview ? (
        <HistoryPreviewBanner />
      ) : (
        <>
          <JsonLd data={buildHistoryArchiveJsonLd(entries)} />
          <JsonLd data={buildHistoryBreadcrumbJsonLd()} />
        </>
      )}
      <div className="j">
        <section className="j-pattern j-pad">
          <div className="j-split">
            <div className="j-stack" style={{ flex: "1 1 330px" }}>
              <Image
                alt="On This Day in Jewish History"
                className="j-seal"
                height={934}
                sizes="180px"
                src="/brand/otd-seal.png"
                width={944}
              />
              <h1 className="j-h1">
                {onThisDay ? "On this day," : "Today is"}
                <br />
                {MONTHS[today.month - 1]} {today.day}
              </h1>
              <p className="j-italic j-lead">
                A daily dose of Jewish history. Yesterday’s lessons for
                tomorrow.
              </p>
            </div>
            {lead ? (
              <article className="j-today">
                <p className="j-date">
                  {formatHistoricalDate(
                    lead.historicalDate,
                    lead.entryKind,
                    lead.observanceRule,
                  )}
                </p>
                <h2 className="j-today__title">{lead.title}</h2>
                {lead.excerpt ? (
                  <p className="j-serif">{lead.excerpt}</p>
                ) : null}
                <Button href={`/history/${lead.slug}`}>
                  Read the full story
                </Button>
                {others.map((entry) => (
                  <p key={entry._id}>
                    Also on this day:{" "}
                    <a href={`/history/${entry.slug}`}>{entry.title}</a>
                  </p>
                ))}
              </article>
            ) : null}
          </div>
        </section>

        <section className="j-pad" id="year">
          <div className="j-row">
            <h2 className="j-h2">Walk through the year</h2>
            <p className="j-copy" style={{ maxWidth: "34ch" }}>
              {entries.length} stories and counting. Find your birthday, or
              follow a thread across the centuries.
            </p>
          </div>
          <YearBrowser month={today.month} stories={stories} />
        </section>

        <section className="j-pad j-cream" id="browse">
          <h2 className="j-h2">Follow a thread</h2>
          <h3 className="j-hubs__label">By topic</h3>
          <HubLinks hubs={collectHubs(entries, "topic")} />
          <h3 className="j-hubs__label">By place</h3>
          <HubLinks hubs={collectHubs(entries, "region")} />
          <h3 className="j-hubs__label">By month</h3>
          <HubLinks hubs={collectHubs(entries, "month")} />
        </section>

        <section className="j-pad">
          <div className="j-banner">
            <div>
              <h2 className="j-h3">Read along with us</h2>
              <p>Join 45,000 friends on Instagram, one story at a time.</p>
            </div>
            <Button href={siteSocial[0].href}>Follow On This Day</Button>
          </div>
        </section>
      </div>
    </>
  );
}
