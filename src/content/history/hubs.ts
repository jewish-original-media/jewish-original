import { MONTHS } from "@/lib/history/calendar";
import { describe } from "@/lib/seo/describe";

import type { HistoryEntrySummary, HistoryReference } from "./types";

export type HubKind = "topic" | "region" | "month";

export type HistoryHub = {
  kind: HubKind;
  slug: string;
  name: string;
  path: string;
  entries: HistoryEntrySummary[];
};

/** Below this a page is too thin to be worth finding on its own. */
export const HUB_MIN_STORIES = 5;

const PATHS: Record<HubKind, string> = {
  topic: "/topics",
  region: "/regions",
  month: "/history/month",
};

const NEEDS_THE =
  /^(United|Netherlands|Middle East|Americas|Caribbean|Balkans|Holocaust|Inquisition)/;

function hubReferences(entry: HistoryEntrySummary, kind: HubKind) {
  if (kind === "topic") return entry.topics;
  if (kind === "region") {
    return entry.geographicRegions.flatMap((region) =>
      region.parent ? [region, region.parent] : [region],
    );
  }
  const month = entry.historicalDate?.start?.month;
  const name = month ? MONTHS[month - 1] : undefined;
  return name ? [{ name, slug: name.toLowerCase() }] : [];
}

/** Every topic, region or month with enough stories, biggest first. */
export function collectHubs(
  entries: readonly HistoryEntrySummary[],
  kind: HubKind,
): HistoryHub[] {
  const hubs = new Map<string, HistoryHub>();
  for (const entry of entries) {
    const seen = new Set<string>();
    for (const { name, slug } of hubReferences(
      entry,
      kind,
    ) as HistoryReference[]) {
      if (!name || !slug || seen.has(slug)) continue;
      seen.add(slug);
      const hub = hubs.get(slug) ?? {
        kind,
        slug,
        name,
        path: `${PATHS[kind]}/${slug}`,
        entries: [],
      };
      hub.entries.push(entry);
      hubs.set(slug, hub);
    }
  }
  const list = [...hubs.values()].filter(
    (hub) => hub.entries.length >= HUB_MIN_STORIES,
  );
  return kind === "month"
    ? MONTHS.flatMap(
        (name) => list.find((hub) => hub.slug === name.toLowerCase()) ?? [],
      )
    : list.sort(
        (a, b) =>
          b.entries.length - a.entries.length || a.name.localeCompare(b.name),
      );
}

export function findHub(
  entries: readonly HistoryEntrySummary[],
  kind: HubKind,
  slug: string,
) {
  return collectHubs(entries, kind).find((hub) => hub.slug === slug);
}

/** The pages one story belongs to, for the links under it. */
export function hubsForEntry(
  entry: HistoryEntrySummary,
  entries: readonly HistoryEntrySummary[],
) {
  return (["topic", "region", "month"] as const).flatMap((kind) => {
    const slugs = new Set(
      hubReferences(entry, kind).map((reference) => reference.slug),
    );
    return collectHubs(entries, kind).filter((hub) => slugs.has(hub.slug));
  });
}

function properName(name: string) {
  return NEEDS_THE.test(name) ? `the ${name}` : name;
}

export function hubHeading({ kind, name }: HistoryHub) {
  if (kind === "topic") return properName(name).replace(/^the/, "The");
  if (kind === "month") return `${name} in Jewish History`;
  return `Jewish History in ${properName(name)}`;
}

export function hubTitle(hub: HistoryHub) {
  const stories = `${hub.entries.length} Stories`;
  return hub.kind === "topic"
    ? `${hubHeading(hub)}: ${stories} from Jewish History`
    : `${hubHeading(hub)}: ${stories}`;
}

function year(entry: HistoryEntrySummary) {
  return entry.historicalDate?.start?.year;
}

export function hubIntroduction(hub: HistoryHub) {
  const years = hub.entries.flatMap((entry) => year(entry) ?? []);
  const first = Math.min(...years);
  const last = Math.max(...years);
  const span =
    years.length && first > 0 && first !== last ? `, ${first} to ${last}` : "";
  return `${hub.entries.length} stories from On This Day in Jewish History${span}.`;
}

/** For search results: the count and years, then the first few stories. */
export function hubDescription(hub: HistoryHub) {
  const titles = groupHubEntries(hub)
    .flatMap(({ items }) => items)
    .map(({ title }) => title);
  return describe(`${hubIntroduction(hub)} ${titles.join("; ")}`);
}

/** Months run by day; topics and regions run by century, oldest first. */
export function groupHubEntries(hub: HistoryHub) {
  const at = (entry: HistoryEntrySummary) => {
    const start = entry.historicalDate?.start;
    const calendar = (start?.month ?? 0) * 100 + (start?.day ?? 0);
    const years = start?.year ?? 0;
    return hub.kind === "month"
      ? (start?.day ?? 0) * 10_000 + years
      : years * 10_000 + calendar;
  };
  const groups = new Map<string, HistoryEntrySummary[]>();
  for (const entry of [...hub.entries].sort((a, b) => at(a) - at(b))) {
    const years = year(entry);
    const label =
      hub.kind === "month"
        ? ""
        : years && years > 0
          ? `${Math.floor(years / 100) * 100}s`
          : "Ancient";
    groups.set(label, [...(groups.get(label) ?? []), entry]);
  }
  return [...groups].map(([label, items]) => ({ label, items }));
}
