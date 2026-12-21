import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

import {
  breadcrumbJsonLd,
  buildPageMetadata,
  organizationJsonLd,
  SHARE_IMAGES,
  websiteJsonLd,
} from "../src/lib/seo/site";
import { siteConfig } from "../src/lib/site";

test("every page carries the www address, a share card and one title", () => {
  assert.equal(siteConfig.url, "https://www.jewishoriginal.com");
  const page = buildPageMetadata({
    title: "Terms",
    description: "Plain terms.",
    path: "/terms",
  });
  assert.equal(page.title, "Terms");
  assert.deepEqual(page.alternates, { canonical: "/terms" });
  assert.deepEqual(page.openGraph?.images, [SHARE_IMAGES.home]);
  for (const { url } of Object.values(SHARE_IMAGES)) {
    assert.equal(existsSync(`public${url}`), true);
  }
});

test("builds Organization and WebSite JSON-LD without a search action", () => {
  const organization = organizationJsonLd();
  const website = websiteJsonLd();
  assert.equal(organization["@type"], "Organization");
  assert.equal(organization.name, "Jewish Original Media");
  assert.deepEqual(organization.sameAs, [
    "https://www.instagram.com/onthisdayinjewishistory/",
  ]);
  assert.equal(website["@type"], "WebSite");
  assert.equal("potentialAction" in website, false);
});

test("builds breadcrumbs from public paths", () => {
  const jsonLd = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Podcasts", path: "/podcasts" },
  ]);
  const [home, podcasts] = jsonLd.itemListElement;
  assert.equal(home?.item, siteConfig.url);
  assert.equal(podcasts?.item, `${siteConfig.url}/podcasts`);
});
