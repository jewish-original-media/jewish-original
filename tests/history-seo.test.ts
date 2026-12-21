import assert from "node:assert/strict";
import test from "node:test";

import type { HistoryEntry } from "../src/content/history/types";
import { collectHubs, hubTitle } from "../src/content/history/hubs";
import { describe } from "../src/lib/seo/describe";
import {
  buildHistoryJsonLd,
  buildHistoryMetadata,
  historySearchTitle,
} from "../src/lib/seo/history";

function entry(overrides: Partial<HistoryEntry> = {}): HistoryEntry {
  return {
    _id: "drafts.historyEntry.test",
    title: "US Liberates Dachau",
    slug: "us-liberates-dachau",
    excerpt:
      "On April 29, 1945, American troops liberated the Dachau concentration camp, freeing approximately 32,000 prisoners after twelve years of Nazi imprisonment, forced labor, medical experimentation, and mass death.",
    body: [],
    contentWarnings: [],
    topics: [
      { name: "Holocaust", slug: "holocaust" },
      { name: "World War II", slug: "world-war-ii" },
    ],
    people: [],
    places: [
      { name: "Dachau concentration camp", slug: "dachau-concentration-camp" },
      { name: "Tegernsee", slug: "tegernsee" },
    ],
    geographicRegions: [{ name: "Europe", slug: "europe" }],
    eras: [],
    organizations: [],
    relatedHistory: [],
    citations: [
      {
        _key: "citation-ushmm-dachau",
        title: "Dachau",
        url: "https://encyclopedia.ushmm.org/content/en/article/dachau",
        verificationStatus: "verified",
      },
    ],
    historicalDate: {
      calendarSystem: "gregorian",
      precision: "day",
      qualifier: "exact",
      start: { year: 1945, month: 4, day: 29 },
    },
    seo: {
      title: "US Liberates Dachau on April 29, 1945 | Jewish Original",
      description:
        "On April 29, 1945, American troops liberated approximately 32,000 prisoners from Dachau. Learn the history of the camp, its victims, and its liberation.",
    },
    _createdAt: "2026-08-28T00:00:00.000Z",
    _updatedAt: "2026-09-01T00:00:00.000Z",
    ...overrides,
  };
}

test("uses an absolute SEO title so the site template is not doubled", () => {
  const metadata = buildHistoryMetadata(entry(), true);
  assert.deepEqual(metadata.title, {
    absolute: "US Liberates Dachau on April 29, 1945 | Jewish Original",
  });
  assert.deepEqual(metadata.robots, { index: false, follow: true });
  assert.equal(
    metadata.description,
    "On April 29, 1945, American troops liberated approximately 32,000 prisoners from Dachau. Learn the history of the camp, its victims, and its liberation.",
  );
});

test("builds JSON-LD from the reviewed excerpt, date, places, and verified citations", () => {
  const jsonLd = buildHistoryJsonLd(entry());
  assert.equal(jsonLd.headline, "US Liberates Dachau");
  assert.match(jsonLd.description, /32,000 prisoners from Dachau/);
  assert.equal(jsonLd.temporalCoverage, "April 29, 1945");
  assert.deepEqual(jsonLd.about, [
    "Holocaust",
    "World War II",
    "Dachau concentration camp",
    "Tegernsee",
    "Europe",
  ]);
  assert.deepEqual(jsonLd.citation, [
    "https://encyclopedia.ushmm.org/content/en/article/dachau",
  ]);
  assert.match(jsonLd.image, /\/og\/history\.jpg$/);
  assert.equal(jsonLd.datePublished, "2026-08-28T00:00:00.000Z");
  assert.equal(jsonLd.dateModified, "2026-09-01T00:00:00.000Z");
});

test("titles carry the date and brand only when they fit", () => {
  assert.equal(
    historySearchTitle(entry()),
    "US Liberates Dachau (April 29, 1945) | Jewish Original",
  );
  const long =
    "A Very Long Title About One Particular Moment in Jewish History";
  assert.equal(historySearchTitle(entry({ title: long })), long);
});

test("descriptions end cleanly inside the limit", () => {
  const sentence =
    "On May 14, 1948, David Ben-Gurion stood in the Tel Aviv Museum and read the declaration aloud.";
  assert.equal(
    describe(
      `${sentence} ${"More words follow. ".repeat(1)}${"x ".repeat(80)}`,
    ),
    `${sentence} More words follow.`,
  );
  const cut = describe("word ".repeat(80));
  assert.ok(cut.length <= 160 && cut.endsWith("word…"));
});

test("a topic gets a page only once it has five stories", () => {
  const stories = (count: number) =>
    Array.from({ length: count }, (_, index) =>
      entry({ _id: `story-${index}`, slug: `story-${index}` }),
    );
  assert.equal(collectHubs(stories(4), "topic").length, 0);
  const [holocaust] = collectHubs(stories(5), "topic");
  assert.equal(holocaust?.path, "/topics/holocaust");
  assert.equal(
    hubTitle(holocaust!),
    "The Holocaust: 5 Stories from Jewish History",
  );
  assert.equal(
    collectHubs(stories(5), "month")[0]?.path,
    "/history/month/april",
  );
});
