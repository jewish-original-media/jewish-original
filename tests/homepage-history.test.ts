import assert from "node:assert/strict";
import { test } from "node:test";

import { eligibleHistoryEntriesAfterReview } from "../src/content/history/v1-eligible-archive";
import type { HistoryEntrySummary } from "../src/content/history/types";
import { composeHomeHistory } from "../src/features/homepage/history";

function entry(id: string, title: string): HistoryEntrySummary {
  return {
    _id: id,
    title,
    slug: id,
    excerpt: `${title} excerpt`,
    historicalDate: { start: { year: 1945, month: 4, day: 29 } },
    entryKind: "historicalEvent",
    topics: [],
    people: [],
    places: [],
    eras: [],
    organizations: [],
    geographicRegions: [],
  };
}

test("uses an On This Day match as the homepage lead", () => {
  const dachau = entry("dachau", "US Liberates Dachau");
  const joop = entry("joop", "Joop Westerweel Is Murdered at Vught");
  const composed = composeHomeHistory([joop, dachau], [dachau]);

  assert.equal(composed.onThisDay, true);
  assert.equal(composed.title, "On this day");
  assert.equal(composed.lead?._id, "dachau");
  assert.deepEqual(
    composed.supporting.map((item) => item._id),
    ["joop"],
  );
});

test("keeps only two supporting History items on the homepage", () => {
  const lead = entry("lead", "Samuel Willenberg Dies");
  const extras = ["a", "b", "c", "d"].map((id) => entry(id, id));
  const composed = composeHomeHistory([lead, ...extras], []);

  assert.equal(composed.lead?._id, "lead");
  assert.deepEqual(
    composed.supporting.map((item) => item._id),
    ["a", "b"],
  );
});

test("stays curated after the complete unique archive is eligible", () => {
  const composed = composeHomeHistory(eligibleHistoryEntriesAfterReview(), []);
  assert.equal(composed.supporting.length, 2);
  assert.ok(composed.lead);
});

test("falls back to archive order when no On This Day match exists", () => {
  const first = entry("first", "Samuel Willenberg Dies");
  const second = entry("second", "Bialystok Ghetto Is Sealed");
  const composed = composeHomeHistory([first, second], []);

  assert.equal(composed.onThisDay, false);
  assert.equal(composed.title, "From the archive");
  assert.equal(composed.lead?._id, "first");
  assert.equal(composed.supporting[0]?._id, "second");
});

test("with a date, leads with the closest story and labels this week", () => {
  const at = (id: string, month: number, day: number) => ({
    ...entry(id, id),
    historicalDate: { start: { year: 1940, month, day } },
  });
  const composed = composeHomeHistory(
    [at("june", 6, 1), at("dec20", 12, 20), at("jan2", 1, 2)],
    [],
    { month: 12, day: 14 },
  );
  assert.equal(composed.lead?._id, "dec20");
  assert.equal(composed.title, "This week in Jewish history");
  assert.deepEqual(
    composed.supporting.map((item) => item._id),
    ["jan2", "june"],
  );
});
