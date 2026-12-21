import assert from "node:assert/strict";
import test from "node:test";

import {
  episodeSlug,
  notesToText,
  parsePodcastFeed,
} from "../src/lib/podcasts/feed";

const item = (title: string, extra = "") => `<item>
  <title><![CDATA[${title}]]></title>
  <description><![CDATA[<p>We sat down with R&apos; Bortz.&nbsp;</p><p>--</p>
    <p>Purchase book here:</p><p><a href="https://x.test">https://x.test</a></p>
    <p>Write to someone@example.com today</p>]]></description>
  <guid isPermaLink="false">id-${title}</guid>
  <pubDate>Tue, 09 Jan 2024 12:00:00 GMT</pubDate>
  <enclosure url="https://anchor.fm/a.mp3?x=1&amp;y=2" length="1" type="audio/x-m4a"/>
  <itunes:duration>00:38:14</itunes:duration>
  <itunes:season>63</itunes:season><itunes:episode>4</itunes:episode>
  ${extra}</item>`;

test("reads an episode and leaves out links, dividers and email addresses", () => {
  const [episode] = parsePodcastFeed(item("Ben & Sam"));
  assert.equal(episode?.title, "Ben & Sam");
  assert.equal(episode?.durationSeconds, 2294);
  assert.equal(episode?.season, undefined);
  assert.equal(episode?.episodeNumber, 4);
  assert.equal(episode?.audioUrl, "https://anchor.fm/a.mp3?x=1&y=2");
  assert.equal(
    episode?.description,
    "We sat down with R' Bortz.\n\nWrite to today",
  );
});

test("skips trailers and gives repeated titles their own address", () => {
  const trailer = "<itunes:episodeType>trailer</itunes:episodeType>";
  const episodes = parsePodcastFeed(
    item("Intro", trailer) + item("Purim") + item("Purim"),
  );
  assert.deepEqual(
    episodes.map(({ slug }) => slug),
    ["purim", "purim-2"],
  );
});

test("keeps the addresses already published", () => {
  assert.equal(
    episodeSlug("SEASON 3 FINALE - LOOKING AHEAD TO 2023"),
    "season-3-finale-looking-ahead-to-2023",
  );
  assert.equal(notesToText("<p>One</p><p>Two</p>"), "One\n\nTwo");
});
