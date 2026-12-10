import assert from "node:assert/strict";
import test from "node:test";

import {
  eventsNavEligible,
  newsNavEligible,
} from "../src/features/ingest/select";
import {
  resolveFooterExplore,
  resolvePrimaryNavigation,
  selectHistoryMenuFacets,
  siteSocial,
} from "../src/lib/site";

test("primary nav stays short and adds Originals, News and Events only when live", () => {
  const baseline = resolvePrimaryNavigation();
  assert.deepEqual(
    baseline.map((item) => item.href),
    ["/today", "/history", "/podcasts", "/about", "/support"],
  );
  assert.ok(
    baseline.every((item) => (item.children?.length ?? 0) <= 3),
    "dropdowns stay short",
  );
  assert.equal(
    baseline.some((item) => item.href === "/explore"),
    false,
  );
  assert.equal(
    baseline.find((item) => item.href === "/support")?.emphasis,
    true,
  );
  assert.ok(siteSocial[0].href);
  assert.deepEqual(
    resolvePrimaryNavigation({
      originalsLive: true,
      newsLive: true,
      eventsLive: true,
    }).map((item) => item.href),
    [
      "/today",
      "/history",
      "/news",
      "/events",
      "/originals",
      "/podcasts",
      "/about",
      "/support",
    ],
  );
});

test("History submenu uses the busiest real topics, places, and eras", () => {
  const facets = selectHistoryMenuFacets(
    [
      {
        topics: [
          { name: "Zionism", slug: "zionism" },
          { name: "Zionism", slug: "zionism" },
        ],
        places: [{ name: "Jerusalem", slug: "jerusalem" }],
        eras: [{ name: "Antiquity", slug: "antiquity" }],
      },
      {
        topics: [{ name: "Zionism", slug: "zionism" }],
        places: [
          { name: "Jerusalem", slug: "jerusalem" },
          { name: "Warsaw", slug: "warsaw" },
        ],
        eras: [{ name: "Antiquity", slug: "antiquity" }],
      },
    ].flatMap((entry) => [entry, entry]),
  );
  assert.ok(facets.length <= 6);
  assert.equal(facets[0]?.slug, "zionism");
  assert.ok(facets.some((facet) => facet.type === "place"));
  assert.ok(facets.some((facet) => facet.type === "era"));
});

test("News needs five items and three publishers to enter the nav", () => {
  assert.equal(newsNavEligible([{ publisher: "JTA" }]), false);
  assert.equal(
    newsNavEligible([
      { publisher: "JTA" },
      { publisher: "JTA" },
      { publisher: "Jerusalem Post" },
      { publisher: "Jerusalem Post" },
    ]),
    false,
  );
  assert.equal(
    resolvePrimaryNavigation({ newsLive: true }).some(
      (item) => item.href === "/news",
    ),
    true,
  );
});

test("Events uses the same diversity gate for the nav", () => {
  const thin = [
    { organizer: "One", geoBucket: "New York" },
    { organizer: "One", geoBucket: "New York" },
  ];
  const ready = [
    { organizer: "One", geoBucket: "New York" },
    { organizer: "Two", geoBucket: "Online" },
  ];
  assert.equal(eventsNavEligible(thin), false);
  assert.equal(eventsNavEligible(ready), true);
  assert.equal(
    resolvePrimaryNavigation({ eventsLive: true }).some(
      (item) => item.href === "/events",
    ),
    true,
  );
});

test("footer Explore adds Originals when the journal is live and keeps News", () => {
  assert.equal(
    resolveFooterExplore().some((item) => item.href === "/originals"),
    false,
  );
  assert.equal(
    resolveFooterExplore().some((item) => item.href === "/events"),
    false,
  );
  const explore = resolveFooterExplore({
    originalsLive: true,
    eventsLive: true,
  });
  assert.deepEqual(
    explore.map((item) => item.href),
    [
      "/explore",
      "/today",
      "/history",
      "/originals",
      "/podcasts",
      "/news",
      "/events",
      "/about",
      "/support",
    ],
  );
});
