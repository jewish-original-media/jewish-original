import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/site/button";
import { getHistoryIndex } from "@/content/history/fetch";
import {
  collectHubs,
  findHub,
  groupHubEntries,
  hubDescription,
  hubHeading,
  hubIntroduction,
  hubTitle,
  type HistoryHub,
  type HubKind,
} from "@/content/history/hubs";
import { formatHistoricalDate } from "@/lib/history/format-date";
import { fitTitle, historyEntryUrl } from "@/lib/seo/history";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  SHARE_IMAGES,
} from "@/lib/seo/site";
import { siteConfig } from "@/lib/site";

export async function hubSlugs(kind: HubKind) {
  try {
    return collectHubs(await getHistoryIndex(false), kind).map(
      ({ slug }) => slug,
    );
  } catch {
    return [];
  }
}

export async function hubMetadata(
  kind: HubKind,
  slug: string,
): Promise<Metadata> {
  const hub = findHub(await getHistoryIndex(false), kind, slug);
  if (!hub) return { robots: { index: false } };
  return buildPageMetadata({
    title: fitTitle(hubTitle(hub)),
    absolute: true,
    description: hubDescription(hub),
    path: hub.path,
    image: SHARE_IMAGES.history,
  });
}

/** Links to every topic, place and month page. */
export function HubLinks({ hubs }: { hubs: readonly HistoryHub[] }) {
  return (
    <ul className="j-hubs">
      {hubs.map((hub) => (
        <li key={hub.path}>
          <Link className="j-chip" href={hub.path} prefetch={false}>
            {hub.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** One page per topic, region or month, listing all of its stories. */
export async function HubPage({ kind, slug }: { kind: HubKind; slug: string }) {
  const entries = await getHistoryIndex(false);
  const hub = findHub(entries, kind, slug);
  if (!hub) notFound();
  const others = collectHubs(entries, kind).filter(
    (item) => item.slug !== slug,
  );

  return (
    <div className="j">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Jewish Original", path: "/" },
          { name: "On This Day", path: "/history" },
          { name: hub.name, path: hub.path },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: hubHeading(hub),
          description: hubDescription(hub),
          url: `${siteConfig.url}${hub.path}`,
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: hub.entries.length,
            itemListElement: groupHubEntries(hub)
              .flatMap((group) => group.items)
              .map((entry, index) => ({
                "@type": "ListItem",
                position: index + 1,
                url: historyEntryUrl(entry.slug),
              })),
          },
        }}
      />
      <header className="j-pattern j-story-head j-woven">
        <h1 className="j-h1">{hubHeading(hub)}</h1>
        <p className="j-italic j-lead">{hubIntroduction(hub)}</p>
      </header>

      <div className="j-pad">
        {groupHubEntries(hub).map(({ label, items }) => (
          <section className="j-century" key={label}>
            {label ? <h2 className="j-h3">{label}</h2> : null}
            <ul className="j-stories">
              {items.map((entry) => (
                <li key={entry._id}>
                  <Link
                    className="j-story-card"
                    href={`/history/${entry.slug}`}
                    prefetch={false}
                  >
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
          </section>
        ))}
      </div>

      <section className="j-pad j-cream">
        <h2 className="j-h3">
          {kind === "topic"
            ? "Follow another thread"
            : kind === "region"
              ? "Go somewhere else"
              : "Turn the page"}
        </h2>
        <HubLinks hubs={others} />
        <Button href="/history">Today’s story</Button>
      </section>
    </div>
  );
}
