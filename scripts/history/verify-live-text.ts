/**
 * Word-for-word check: every history page on a deployed site against the
 * founder CSV. Exits non-zero on any difference.
 *
 *   npm run history:verify-live -- https://jewish-original.otd-jewishistory.workers.dev
 *   npm run history:verify-live -- https://www.jewishoriginal.com
 */
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { parse } from "csv-parse/sync";

const base = (
  process.argv[2] || "https://jewish-original.otd-jewishistory.workers.dev"
).replace(/\/$/, "");

const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) =>
      String.fromCodePoint(parseInt(h, 16)),
    )
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();

const paragraphs = (body: string) =>
  body
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim().replace(/\n/g, " "))
    .filter(Boolean);

async function main() {
  const rows = parse(
    await readFile(resolve("scripts/history/data/jom-on-this-day.csv"), "utf8"),
    { columns: true, skip_empty_lines: true },
  ) as { title: string; body: string }[];
  const byTitle = new Map(rows.map((r) => [r.title, r]));

  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => new URL(m[1]!).pathname)
    .filter((p) => p.startsWith("/history/"));

  const seen = new Set<string>();
  const problems: string[] = [];
  for (const path of paths) {
    const html = await (await fetch(`${base}${path}`)).text();
    const title = decode(
      html.match(/<h1 class="history-display">([\s\S]*?)<\/h1>/)?.[1] ?? "",
    );
    const prose =
      html.match(/<div class="history-prose">([\s\S]*?)<\/div>/)?.[1] ?? "";
    const live = [...prose.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) =>
      decode(m[1]!),
    );
    const row = byTitle.get(title);
    if (!row) {
      problems.push(`NOT IN CSV: ${path} "${title}"`);
      continue;
    }
    seen.add(title);
    const want = paragraphs(row.body);
    if (want.join("\n\n") !== live.join("\n\n")) {
      const i = want.findIndex((p, n) => p !== live[n]);
      problems.push(
        `TEXT DIFFERS: ${path} "${title}" at paragraph ${i + 1}\n  csv:  ${want[i]?.slice(0, 160)}\n  live: ${live[i]?.slice(0, 160)}`,
      );
    }
  }
  for (const r of rows)
    if (!seen.has(r.title)) problems.push(`MISSING ON SITE: "${r.title}"`);

  console.log(
    `${base}: ${paths.length} history pages, ${rows.length} CSV entries`,
  );
  console.log(
    problems.length
      ? problems.join("\n")
      : "All entries match the CSV word for word.",
  );
  if (problems.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
