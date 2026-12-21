import type { PodcastEpisode } from "@/content/podcasts/types";

import { TTJS_SHOW_SLUG } from "./urls";

/** The show's own feed, the one Apple and Spotify read. */
export const PODCAST_FEED_URL = "https://anchor.fm/s/29786d14/podcast/rss";

const ENTITIES: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
};

function decode(value: string) {
  return value.replace(/&(#x?[0-9a-f]+|\w+);/gi, (whole, code: string) => {
    if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? whole;
    const point = /^#x/i.test(code)
      ? parseInt(code.slice(2), 16)
      : Number(code.slice(1));
    return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : "";
  });
}

function tag(block: string, name: string) {
  const inner =
    block.match(
      new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"),
    )?.[1] ?? "";
  const cdata = inner.match(/<!\[CDATA\[([\s\S]*?)\]\]>/)?.[1];
  return (cdata ?? decode(inner)).trim();
}

/** Plain paragraphs, without the bare links and dividers show notes collect. */
export function notesToText(html: string) {
  return decode(
    html
      .replace(/<br\s*\/?>|<\/(?:p|li|div|h\d)>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\b[\w.+-]+@[\w-]+\.[\w.]+\b/g, "")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => /[a-z0-9]/i.test(line) && !/[:\-–]$/.test(line))
    .join("\n\n");
}

/** Must keep matching the addresses already published for older episodes. */
export function episodeSlug(title: string) {
  return title
    .normalize("NFKD")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96)
    .replace(/-+$/, "");
}

function seconds(value: string) {
  if (!/^\d+(:\d{1,2}){0,2}$/.test(value)) return undefined;
  return value.split(":").reduce((total, part) => total * 60 + +part, 0);
}

function count(value: string) {
  const number = Number(value);
  // Some seasons were typed as "63"; nothing past 20 is a real season yet.
  return number > 0 && number <= 20 ? number : undefined;
}

export function parsePodcastFeed(xml: string): PodcastEpisode[] {
  const used = new Set<string>();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].flatMap(([, item]) => {
    if (!item || tag(item, "itunes:episodeType") === "trailer") return [];
    const title = tag(item, "title").replace(/\s+/g, " ").trim();
    const published = new Date(tag(item, "pubDate"));
    const audioUrl = item.match(/<enclosure[^>]*\surl="([^"]+)"/i)?.[1];
    if (!title || !audioUrl || Number.isNaN(published.getTime())) return [];

    const base = episodeSlug(title);
    let slug = base;
    for (let copy = 2; used.has(slug); copy += 1) slug = `${base}-${copy}`;
    used.add(slug);

    const description = notesToText(tag(item, "description"));
    return [
      {
        _id: tag(item, "guid") || slug,
        title,
        slug,
        showSlug: TTJS_SHOW_SLUG,
        showTitle: "The Two Tall Jews Show",
        description,
        excerpt: description.split("\n\n")[0],
        publishedAt: published.toISOString(),
        durationSeconds: seconds(tag(item, "itunes:duration")),
        season: count(tag(item, "itunes:season")),
        episodeNumber: count(tag(item, "itunes:episode")),
        audioUrl: decode(audioUrl),
        guestNames: [],
        chapters: [],
        topics: [],
        people: [],
        places: [],
        hosts: [],
        relatedHistory: [],
        relatedEpisodes: [],
        source: "feed" as const,
      },
    ];
  });
}
