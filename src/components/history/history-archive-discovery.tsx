import Link from "next/link";

import { HistorySearchCombobox } from "@/components/history/history-search-combobox";
import {
  FILTER_LABELS,
  historyArchiveHref,
  isUsefulPublishedFacet,
  type HistoryArchiveHrefQuery,
  type HistoryArchiveSearch,
} from "@/content/history/archive";
import type {
  HistoryArchiveFacets,
  HistoryEntrySummary,
} from "@/content/history/types";
import {
  GREGORIAN_MONTH_NAMES,
  formatHistoricalDate,
} from "@/lib/history/format-date";

const days = Array.from({ length: 31 }, (_, index) => index + 1);

type HistoryArchiveDiscoveryProps = {
  facets: HistoryArchiveFacets;
  items: HistoryEntrySummary[];
  page: number;
  pageCount: number;
  search: HistoryArchiveSearch;
  total: number;
};

function activeQuery(search: HistoryArchiveSearch): HistoryArchiveHrefQuery {
  const legacyFilter =
    search.filter &&
    search.filter.type !== "topic" &&
    search.filter.type !== "place" &&
    search.filter.type !== "region"
      ? search.filter
      : undefined;

  return {
    filter: legacyFilter,
    query: search.query,
    topic: search.topic,
    place: search.place,
    region: search.region,
    month: search.month,
    day: search.day,
    sort: search.sort,
  };
}

function labelFor(items: Array<{ name: string; slug: string }>, slug?: string) {
  return items.find((item) => item.slug === slug)?.name ?? slug;
}

export function HistoryArchiveDiscovery({
  facets,
  items,
  page,
  pageCount,
  search,
  total,
}: HistoryArchiveDiscoveryProps) {
  const current = activeQuery(search);
  const topicLabel = labelFor(facets.topics, search.topic);
  const placeLabel = labelFor(facets.places, search.place);
  const regionLabel = labelFor(facets.regions, search.region);
  const showTopic =
    isUsefulPublishedFacet(facets.topics) || Boolean(search.topic);
  const showPlace =
    isUsefulPublishedFacet(facets.places) || Boolean(search.place);
  const showRegion =
    isUsefulPublishedFacet(facets.regions) || Boolean(search.region);
  const hasFilters = Boolean(
    search.filter ||
    search.query ||
    search.topic ||
    search.place ||
    search.region ||
    search.month ||
    search.sort !== "historical-newest",
  );

  const hasSelects = Boolean(
    search.topic || search.place || search.region || search.month,
  );

  return (
    <div className="j-find">
      <form action="/history" className="history-discovery__form" method="get">
        <div className="j-search" id="search">
          <label className="sr-only" htmlFor="history-search">
            Search our stories
          </label>
          <HistorySearchCombobox facets={facets} search={search} />
          <button className="j-btn" type="submit">
            Search
          </button>
        </div>

        <details className="history-discovery__filters" open={hasSelects}>
          <summary>Narrow it down</summary>
          <div className="history-discovery__filter-grid">
            {showTopic ? (
              <div className="history-discovery__field">
                <label htmlFor="history-topic">Topic</label>
                <select
                  defaultValue={search.topic ?? ""}
                  id="history-topic"
                  name="topic"
                >
                  <option value="">All topics</option>
                  {facets.topics.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            {showPlace ? (
              <div className="history-discovery__field">
                <label htmlFor="history-place">Place</label>
                <select
                  defaultValue={search.place ?? ""}
                  id="history-place"
                  name="place"
                >
                  <option value="">All places</option>
                  {facets.places.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            {showRegion ? (
              <div className="history-discovery__field">
                <label htmlFor="history-region">Region</label>
                <select
                  defaultValue={search.region ?? ""}
                  id="history-region"
                  name="region"
                >
                  <option value="">All regions</option>
                  {facets.regions.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="history-discovery__field">
              <label htmlFor="history-month">Month</label>
              <select
                defaultValue={search.month ? String(search.month) : ""}
                id="history-month"
                name="month"
              >
                <option value="">Any month</option>
                {GREGORIAN_MONTH_NAMES.slice(1).map((name, index) => (
                  <option key={name} value={index + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div className="history-discovery__field">
              <label htmlFor="history-day">Day</label>
              <select
                defaultValue={search.day ? String(search.day) : ""}
                id="history-day"
                name="day"
              >
                <option value="">Any day</option>
                {days.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
            <div className="history-discovery__field">
              <label htmlFor="history-sort">Sort</label>
              <select defaultValue={search.sort} id="history-sort" name="sort">
                <option value="historical-newest">Newest history first</option>
                <option value="historical-oldest">Oldest history first</option>
                <option value="added-newest">Recently updated</option>
              </select>
            </div>
          </div>
          <div className="history-discovery__filter-actions">
            <button className="j-btn" type="submit">
              Show stories
            </button>
            {hasFilters ? <Link href="/history">Clear all</Link> : null}
          </div>
        </details>
      </form>

      <h2 className="j-count" id="history-results">
        {total === 1 ? "1 story" : `${total} stories`}
      </h2>

      {hasFilters ? (
        <ul aria-label="Active filters" className="history-discovery__chips">
          {search.filter &&
          search.filter.type !== "topic" &&
          search.filter.type !== "place" ? (
            <li>
              <Link
                href={historyArchiveHref({ ...current, filter: undefined })}
              >
                {FILTER_LABELS[search.filter.type]}:{" "}
                {labelFor(
                  search.filter.type === "era"
                    ? facets.eras
                    : search.filter.type === "person"
                      ? facets.people
                      : search.filter.type === "region"
                        ? facets.regions
                        : facets.organizations,
                  search.filter.slug,
                )}{" "}
                <span aria-hidden="true">×</span>
                <span className="sr-only">
                  Remove {FILTER_LABELS[search.filter.type].toLowerCase()}{" "}
                  filter
                </span>
              </Link>
            </li>
          ) : null}
          {search.query ? (
            <li>
              <Link href={historyArchiveHref({ ...current, query: undefined })}>
                Search: {search.query} <span aria-hidden="true">×</span>
                <span className="sr-only">Remove search filter</span>
              </Link>
            </li>
          ) : null}
          {search.topic ? (
            <li>
              <Link href={historyArchiveHref({ ...current, topic: undefined })}>
                Topic: {topicLabel} <span aria-hidden="true">×</span>
                <span className="sr-only">Remove topic filter</span>
              </Link>
            </li>
          ) : null}
          {search.place ? (
            <li>
              <Link href={historyArchiveHref({ ...current, place: undefined })}>
                Place: {placeLabel} <span aria-hidden="true">×</span>
                <span className="sr-only">Remove place filter</span>
              </Link>
            </li>
          ) : null}
          {search.region ? (
            <li>
              <Link
                href={historyArchiveHref({ ...current, region: undefined })}
              >
                Region: {regionLabel} <span aria-hidden="true">×</span>
                <span className="sr-only">Remove region filter</span>
              </Link>
            </li>
          ) : null}
          {search.month ? (
            <li>
              <Link
                href={historyArchiveHref({
                  ...current,
                  month: undefined,
                  day: undefined,
                })}
              >
                Date: {GREGORIAN_MONTH_NAMES[search.month]}
                {search.day ? ` ${search.day}` : ""}{" "}
                <span aria-hidden="true">×</span>
                <span className="sr-only">Remove date filter</span>
              </Link>
            </li>
          ) : null}
          {search.sort !== "historical-newest" ? (
            <li>
              <Link
                href={historyArchiveHref({
                  ...current,
                  sort: "historical-newest",
                })}
              >
                Sort changed <span aria-hidden="true">×</span>
                <span className="sr-only">Reset sort order</span>
              </Link>
            </li>
          ) : null}
        </ul>
      ) : null}

      {items.length ? (
        <ul aria-labelledby="history-results" className="j-stories">
          {items.map((entry) => (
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
        <div className="history-archive-empty" role="status">
          <h3 className="j-card__title">No stories match that yet.</h3>
          <p>
            Try another word, or{" "}
            <Link href="/history">walk through the year</Link>.
          </p>
        </div>
      )}

      {pageCount > 1 ? (
        <nav aria-label="Archive pages" className="history-pagination">
          {page > 1 ? (
            <Link
              href={historyArchiveHref({ ...current, page: page - 1 })}
              rel="prev"
            >
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span>
            Page {page} of {pageCount}
          </span>
          {page < pageCount ? (
            <Link
              href={historyArchiveHref({ ...current, page: page + 1 })}
              rel="next"
            >
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}
