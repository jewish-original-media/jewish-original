import Image from "next/image";
import Link from "next/link";

import { TrackedAnchor } from "@/components/analytics/tracked-anchor";
import { NewsCard } from "@/components/news/news-index";
import { Button } from "@/components/site/button";
import type { PublicEventCard } from "@/content/events/types";
import type { HistoryEntrySummary } from "@/content/history/types";
import { FOUNDER_PHOTOS } from "@/content/media/public-assets";
import type { CuratedNewsCard } from "@/content/news/types";
import type { TorahBriefCitation } from "@/content/torah/types";
import type { JewishTodayDay } from "@/features/jewish-today";
import {
  shouldShowHomepageEvents,
  shouldShowHomepageNews,
} from "@/features/ingest/select";
import { formatGregorianLabel } from "@/features/jewish-today/timezone";
import { eventDateParts, eventPlaceLabel } from "@/lib/events/display";
import { formatHistoricalDate } from "@/lib/history/format-date";
import {
  calendarHighlights,
  firstSentence,
  formatParashahDisplayTitle,
  sefariaPassageHref,
  torahPortionLabel,
} from "@/lib/jewish-today/display";

type JewishTodayPageProps = {
  day: JewishTodayDay;
  events?: PublicEventCard[];
  news?: CuratedNewsCard[];
  previousHistory?: HistoryEntrySummary[];
};

type Reading = NonNullable<JewishTodayDay["parashah"]>;

function Readings({
  reading,
}: {
  reading: Pick<
    Reading,
    "torahReadings" | "maftirReadings" | "haftarahReadings"
  >;
}) {
  const groups = [
    ["Torah", reading.torahReadings],
    ["Maftir", reading.maftirReadings],
    ["Haftarah", reading.haftarahReadings],
  ] as const;
  return (
    <dl className="j-readings">
      {groups.map(([label, items]) =>
        items.length ? (
          <div key={label}>
            <dt>{label}</dt>
            {items.map((item) => (
              <dd key={item}>
                <a
                  href={sefariaPassageHref(item)}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {item}
                  <span className="sr-only">
                    {" "}
                    on Sefaria (opens in a new tab)
                  </span>
                </a>
              </dd>
            ))}
          </div>
        ) : null,
      )}
    </dl>
  );
}

function Sources({ citations }: { citations: TorahBriefCitation[] }) {
  if (!citations.length) return null;
  return (
    <p className="j-small">
      Source:{" "}
      {citations.map((citation, index) => (
        <span key={`${citation.url}-${citation.locator ?? index}`}>
          {index ? ", " : ""}
          <a href={citation.url} rel="noopener noreferrer" target="_blank">
            {citation.title ||
              citation.publication ||
              citation.author ||
              "Source"}
            {citation.locator ? ` ${citation.locator}` : ""}
          </a>
        </span>
      ))}
    </p>
  );
}

export function JewishTodayPage({
  day,
  events = [],
  news = [],
  previousHistory = [],
}: JewishTodayPageProps) {
  const ready = day.calendarStatus === "ready";
  const highlights = ready ? calendarHighlights(day) : [];
  const parashah = ready ? day.parashah : undefined;
  const festival = ready ? day.festivalShabbat : undefined;
  const teaching = parashah?.brief?.teaching;
  const isToday = day.onThisDay.length > 0;
  const history = (isToday ? day.onThisDay : previousHistory).slice(0, 3);
  const showNews = shouldShowHomepageNews(news.length);
  const showEvents = shouldShowHomepageEvents(events);

  return (
    <div className="j">
      <section className="j-pad j-sand">
        <div className="j-split">
          <div className="j-stack">
            <h1 className="j-h1">Jewish Today</h1>
            {day.hebrewDateHebrew ? (
              <p className="j-hebrew" dir="rtl" lang="he">
                {day.hebrewDateHebrew}
              </p>
            ) : null}
            <p className="j-italic j-quote">
              {day.gregorianLabel}
              {day.hebrewDate ? (
                <>
                  <br />
                  {day.hebrewDate}
                  {day.isShabbat ? ", Shabbat" : ""}
                </>
              ) : null}
            </p>
            {ready ? null : (
              <p role="status">
                The Hebrew calendar is resting for a moment. Today’s history is
                below.
              </p>
            )}
            <p className="j-small">
              Eastern Time. The Jewish day begins at sunset. Readings follow the
              Diaspora calendar.
            </p>
          </div>
          <div className="j-photo">
            <Image
              alt={FOUNDER_PHOTOS.archive.alt}
              fill
              priority
              sizes="(max-width: 820px) 100vw, 50vw"
              src={FOUNDER_PHOTOS.archive.src}
            />
          </div>
        </div>
      </section>

      {highlights.length ? (
        <section className="j-pad" aria-labelledby="jewish-calendar">
          <h2 className="j-h2" id="jewish-calendar">
            On the calendar
          </h2>
          <div className="j-cards" style={{ paddingTop: 28 }}>
            {highlights.map((item) => (
              <div className="j-card" key={item.title}>
                <p className="j-card__title">{item.title}</p>
                {item.memo ? <p>{item.memo}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {festival ? (
        <section className="j-pad" aria-labelledby="festival-reading">
          <div className="j-split" style={{ alignItems: "flex-start" }}>
            <div className="j-stack">
              <h2 className="j-h2" id="festival-reading">
                {festival.title}
              </h2>
              {festival.titleHebrew ? (
                <p className="j-hebrew" dir="rtl" lang="he">
                  {festival.titleHebrew}
                </p>
              ) : null}
              <p>Read {formatGregorianLabel(festival.observedOn)}</p>
              {firstSentence(festival.memo) ? (
                <p className="j-copy">{firstSentence(festival.memo)}</p>
              ) : null}
            </div>
            <Readings reading={festival} />
          </div>
        </section>
      ) : null}

      {parashah ? (
        <section className="j-pad" aria-labelledby="weekly-torah">
          <div className="j-split" style={{ alignItems: "flex-start" }}>
            <div className="j-stack">
              <p className="j-date">
                {torahPortionLabel(parashah.readingKind)}
              </p>
              <h2 className="j-h2" id="weekly-torah">
                {formatParashahDisplayTitle(parashah.title)}
              </h2>
              {parashah.titleHebrew ? (
                <p className="j-hebrew" dir="rtl" lang="he">
                  {parashah.titleHebrew}
                </p>
              ) : null}
              {parashah.brief?.synopsis || firstSentence(parashah.memo) ? (
                <p className="j-copy">
                  {parashah.brief?.synopsis ?? firstSentence(parashah.memo)}
                </p>
              ) : null}
              <Sources citations={parashah.brief?.synopsisCitations ?? []} />
            </div>
            <div className="j-stack">
              {teaching ? (
                <figure className="j-teaching">
                  <blockquote className="j-italic j-quote">
                    “{teaching.quotation}”
                  </blockquote>
                  <figcaption>
                    <p>{teaching.tradition}</p>
                    {teaching.reflection ? <p>{teaching.reflection}</p> : null}
                    <Sources citations={[teaching.citation]} />
                  </figcaption>
                </figure>
              ) : null}
              <p>
                {parashah.observedOn === day.gregorianDate
                  ? "Read this Shabbat"
                  : `Read ${formatGregorianLabel(parashah.observedOn)}`}
              </p>
              <Readings reading={parashah} />
            </div>
          </div>
        </section>
      ) : null}

      <section className="j-pad j-cream" aria-labelledby="today-in-history">
        <div className="j-row">
          <h2 className="j-h2" id="today-in-history">
            {isToday ? "On this day" : "From the archive"}
          </h2>
          <Button href="/history">Walk through the year</Button>
        </div>
        {history.length ? (
          <ul className="j-stories">
            {history.map((entry) => (
              <li key={entry._id}>
                <Link className="j-story-card" href={`/history/${entry.slug}`}>
                  <span>
                    <span className="j-story-card__year">
                      {formatHistoricalDate(
                        entry.historicalDate,
                        entry.entryKind,
                        entry.observanceRule,
                      )}
                    </span>
                    <span className="j-story-card__title">{entry.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>We don’t have a story for this date yet.</p>
        )}
      </section>

      {showNews ? (
        <section className="j-pad" aria-labelledby="today-news">
          <div className="j-row">
            <h2 className="j-h2" id="today-news">
              What we’re following
            </h2>
            <Button href="/news">All headlines</Button>
          </div>
          <ol className="j-newslist">
            {news.slice(0, 3).map((item) => (
              <li key={item.id}>
                <NewsCard item={item} />
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {showEvents ? (
        <section className="j-pad" aria-labelledby="today-events">
          <div className="j-row">
            <h2 className="j-h2" id="today-events">
              Coming up
            </h2>
            <Button href="/events">Full calendar</Button>
          </div>
          <ol className="j-newslist">
            {events.slice(0, 3).map((item) => {
              const date = eventDateParts(item.startAt, item.timezone);
              return (
                <li key={item.id}>
                  <TrackedAnchor
                    className="j-news"
                    event="event_outbound"
                    href={item.eventUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span className="j-italic">
                      {date.month} {date.day}, {eventPlaceLabel(item)}
                    </span>
                    <span className="j-card__title">{item.title}</span>
                  </TrackedAnchor>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      <p className="j-small" style={{ padding: "24px var(--j-pad)" }}>
        Calendar by{" "}
        <a href={day.attribution.href} rel="noreferrer">
          Hebcal
        </a>
        .
      </p>
    </div>
  );
}
