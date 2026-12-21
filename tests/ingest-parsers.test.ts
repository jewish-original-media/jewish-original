import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseRssFeed } from "../src/features/ingest/rss";

describe("RSS parser", () => {
  it("reads RSS items without keeping publisher bodies", () => {
    const feed = parseRssFeed(`<?xml version="1.0"?>
      <rss><channel>
        <item>
          <title>A Jewish headline long enough</title>
          <link>https://www.jta.org/2026/09/09/story</link>
          <pubDate>Tue, 09 Sep 2026 12:00:00 GMT</pubDate>
          <description><![CDATA[Do not publish this excerpt.]]></description>
        </item>
      </channel></rss>`);
    assert.equal(feed.items.length, 1);
    assert.equal(feed.items[0]?.title, "A Jewish headline long enough");
    assert.equal(feed.items[0]?.link, "https://www.jta.org/2026/09/09/story");
    assert.match(feed.items[0]?.publishedAt || "", /2026/);
    assert.ok((feed.items[0]?.sourceText.length || 0) < 80);
  });

  it("reads Atom entries and survives broken CDATA", () => {
    const feed = parseRssFeed(`<feed>
      <entry>
        <title>Forward story about Jewish life today</title>
        <link href="https://forward.com/news/story" />
        <updated>2026-09-09T12:00:00Z</updated>
        <summary><![CDATA[Unclosed text</summary>
      </entry>
    </feed>`);
    assert.equal(feed.items[0]?.link, "https://forward.com/news/story");
  });
});
