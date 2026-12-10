import Link from "next/link";

import { HomeEditorialMedia } from "@/components/home/home-editorial-media";
import {
  historyCardLocation,
  historyCardRegion,
} from "@/content/history/archive";
import { archiveEntityHref } from "@/content/archive/search";
import type { HistoryEntrySummary } from "@/content/history/types";
import type { HomeHistoryPresentation } from "@/features/homepage/history";
import { formatHistoricalDate } from "@/lib/history/format-date";
import { firstSentence } from "@/lib/jewish-today/display";

import styles from "@/app/home.module.css";

type HomeHistoryFeatureProps = {
  history: HomeHistoryPresentation;
  unavailable: boolean;
};

function historyDate(entry: HistoryEntrySummary) {
  return formatHistoricalDate(
    entry.historicalDate,
    entry.entryKind,
    entry.observanceRule,
  );
}

function LeadHistory({ entry }: { entry: HistoryEntrySummary }) {
  const location = historyCardLocation(entry);
  const region = historyCardRegion(entry);

  return (
    <article className={styles.historyLead}>
      {entry.primaryImage ? (
        <HomeEditorialMedia
          href={`/history/${entry.slug}`}
          image={entry.primaryImage}
          title={entry.title}
          variant="lead"
        />
      ) : null}
      <p className={styles.historyCatalog}>Archive record</p>
      <p className={styles.historyDate}>{historyDate(entry)}</p>
      <h3 className={styles.historyTitle}>
        <Link href={`/history/${entry.slug}`}>{entry.title}</Link>
      </h3>
      {entry.excerpt ? (
        <p className={styles.historyExcerpt}>
          {firstSentence(entry.excerpt, 140)}
        </p>
      ) : null}
      <p className={styles.historyMeta}>
        {entry.topics.map((topic, index) => (
          <span key={topic.slug}>
            {index ? " · " : ""}
            <Link href={archiveEntityHref("topic", topic.slug)}>
              {topic.name}
            </Link>
          </span>
        ))}
        {entry.topics.length && location ? " · " : null}
        {location}
      </p>
      {region ? (
        <p className={styles.historyRegion}>
          {entry.geographicRegions[0] ? (
            <Link
              href={archiveEntityHref(
                "region",
                entry.geographicRegions[0].slug,
              )}
            >
              {region}
            </Link>
          ) : (
            region
          )}
        </p>
      ) : null}
    </article>
  );
}

function SupportingHistory({ entry }: { entry: HistoryEntrySummary }) {
  const location = historyCardLocation(entry);
  const region = historyCardRegion(entry);

  return (
    <article className={styles.supportingStory}>
      {entry.primaryImage ? (
        <HomeEditorialMedia
          href={`/history/${entry.slug}`}
          image={entry.primaryImage}
          title={entry.title}
          variant="supporting"
        />
      ) : null}
      <p className={styles.supportingDate}>{historyDate(entry)}</p>
      <h3 className={styles.supportingTitle}>
        <Link href={`/history/${entry.slug}`}>{entry.title}</Link>
      </h3>
      {entry.excerpt ? (
        <p className={styles.supportingExcerpt}>
          {firstSentence(entry.excerpt, 110)}
        </p>
      ) : null}
      {location ? <p className={styles.historyMeta}>{location}</p> : null}
      {region ? (
        <p className={styles.historyRegion}>
          {entry.geographicRegions[0] ? (
            <Link
              href={archiveEntityHref(
                "region",
                entry.geographicRegions[0].slug,
              )}
            >
              {region}
            </Link>
          ) : (
            region
          )}
        </p>
      ) : null}
    </article>
  );
}

export function HomeHistoryFeature({
  history,
  unavailable,
}: HomeHistoryFeatureProps) {
  return (
    <section
      className={`${styles.band} ${styles.history}`}
      aria-label="History"
    >
      <span
        aria-hidden="true"
        className={styles.historyWatermark}
        data-motif="history-lion"
      />
      <div className={styles.bandInner}>
        <header className={styles.historyHeader}>
          <p className={styles.sectionLabel}>History</p>
          <h2 className={styles.historyHeading}>{history.title}</h2>
          <p className={styles.historyIntroduction}>
            Jewish history is not a timeline. It is a living inheritance.
          </p>
        </header>
        {unavailable ? (
          <p className={styles.unavailableNote} role="status">
            The History archive is briefly unavailable.
          </p>
        ) : null}
        {!unavailable && !history.lead ? (
          <p className={styles.unavailableNote}>
            Published History will appear here when a reviewed entry is ready.
          </p>
        ) : null}
        <div className={styles.historyLayout}>
          {history.lead ? <LeadHistory entry={history.lead} /> : null}
          {history.supporting.length > 0 ? (
            <div className={styles.supporting}>
              {history.supporting.map((entry) => (
                <SupportingHistory entry={entry} key={entry._id} />
              ))}
            </div>
          ) : null}
        </div>
        <p className={styles.historyPath}>
          <Link className="editorial-link" href="/history">
            Enter the Archive
          </Link>
          <span aria-hidden="true"> · </span>
          <Link className="editorial-link" href="/explore">
            Follow every thread
          </Link>
        </p>
      </div>
    </section>
  );
}
