/**
 * Replace the whole history archive with the founder's On This Day CSV.
 *
 * The CSV (scripts/history/data/jom-on-this-day.csv) is the only source of
 * truth. Titles and bodies are imported exactly as written. Nothing is
 * generated: no sources, people, places, eras, organizations, content
 * warnings, related entries or images.
 *
 * Dry run (default) writes a backup and a report to artifacts/ and changes
 * nothing. --apply makes the changes in one transaction.
 *
 *   npm run history:founder-import:dry-run
 *   npm run history:founder-import
 *
 * The dataset comes from NEXT_PUBLIC_SANITY_DATASET (default "development").
 * Run against "staging" first:
 *   NEXT_PUBLIC_SANITY_DATASET=staging npm run history:founder-import:dry-run
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import { parse } from "csv-parse/sync";
import { getCliClient } from "sanity/cli";

const CSV_PATH = resolve("scripts/history/data/jom-on-this-day.csv");
const OUT_DIR = resolve("artifacts/history-founder-import");
const IMPORTER = "founder-csv-1.0.0";
const EXCERPT_MAX = 240;

type CsvRow = {
  source_row: string;
  title: string;
  slug: string;
  date: string;
  month: string;
  day: string;
  year: string;
  topics: string;
  regions: string;
  body: string;
};

type Existing = {
  _id: string;
  title?: string;
  slug?: string;
  year?: number;
  month?: number;
  day?: number;
};

// Region hierarchy used for filtering ("Israel" also shows under Middle East).
const REGION_PARENT: Record<string, string> = {
  Israel: "Middle East",
  "United States": "North America",
};
const REGION_TYPE: Record<string, string> = {
  Europe: "continent",
  Africa: "continent",
  Asia: "continent",
  "North America": "continent",
  "South America": "continent",
  "Middle East": "subregion",
  Israel: "country",
  "United States": "country",
};

const STOP = new Set(
  "a an the of in on at to and is are was were be by for from with its it his her their into as begins begin takes place".split(
    " ",
  ),
);

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
const tokens = (s = "") =>
  new Set(
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9 ]+/g, " ")
      .split(/\s+/)
      .filter((t) => t && !STOP.has(t)),
  );
function similarity(a: string, b = "") {
  const x = tokens(a);
  const y = tokens(b);
  if (!x.size || !y.size) return 0;
  let shared = 0;
  for (const t of x) if (y.has(t)) shared++;
  return shared / Math.min(x.size, y.size);
}

function blocks(body: string) {
  return body
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((text, i) => ({
      _key: sha(`b:${i}:${text}`).slice(0, 12),
      _type: "block",
      style: "normal",
      markDefs: [],
      children: [
        {
          _key: sha(`s:${i}:${text}`).slice(0, 12),
          _type: "span",
          marks: [],
          text: text.replace(/\n/g, " "),
        },
      ],
    }));
}

// First sentence of the founder's own text, never rewritten.
function excerpt(body: string) {
  const first = (body.trim().split(/\n/)[0] ?? "").trim();
  const sentence = first.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? first;
  if (sentence.length <= EXCERPT_MAX) return sentence;
  const cut = sentence.slice(0, EXCERPT_MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

const ref = (id: string) => ({
  _type: "reference" as const,
  _ref: id,
  _key: sha(id).slice(0, 12),
});

async function main() {
  const apply = process.argv.includes("--apply");
  const client = getCliClient({
    apiVersion: "2026-08-31",
    perspective: "raw",
    useCdn: false,
  });
  const dataset = client.config().dataset;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  await mkdir(OUT_DIR, { recursive: true });

  const rows = parse(await readFile(CSV_PATH, "utf8"), {
    columns: true,
    skip_empty_lines: true,
  }) as CsvRow[];
  if (rows.length !== 200) {
    throw new Error(`Expected 200 CSV rows, found ${rows.length}`);
  }

  // 1. Backup everything this script can touch.
  const backup = await client.fetch(
    `*[_type in ["historyEntry","topic","geographicRegion"]]`,
  );
  const backupPath = resolve(OUT_DIR, `backup-${dataset}-${stamp}.json`);
  await writeFile(backupPath, JSON.stringify(backup, null, 2));

  const existing = await client.fetch<Existing[]>(
    `*[_type == "historyEntry" && !(_id in path("drafts.**"))]{
      _id, title, "slug": slug.current,
      "year": historicalDate.start.year,
      "month": historicalDate.start.month,
      "day": historicalDate.start.day
    }`,
  );
  const draftIds = await client.fetch<string[]>(
    `*[_type == "historyEntry" && _id in path("drafts.**")]._id`,
  );

  // 2. Match each CSV row to an existing entry so its URL survives.
  const taken = new Set<string>();
  const matches = new Map<number, Existing>();
  // Hand-checked pairs for entries whose title and date were rewritten.
  const overrides = JSON.parse(
    await readFile(resolve("scripts/history/data/url-overrides.json"), "utf8"),
  ) as Record<string, string>;
  const bySlug = new Map(existing.map((e) => [e.slug, e]));
  for (const [i, r] of rows.entries()) {
    const slug = overrides[r.source_row];
    if (!slug) continue;
    const e = bySlug.get(slug);
    if (!e)
      throw new Error(`Override for row ${r.source_row}: no entry ${slug}`);
    matches.set(i, e);
    taken.add(e._id);
  }
  const sameDay = (r: CsvRow, e: Existing) =>
    e.year === +r.year && e.month === +r.month && e.day === +r.day;
  const scored = rows.flatMap((r, i) =>
    existing.map((e) => ({
      i,
      e,
      score:
        similarity(r.title, e.title) +
        (sameDay(r, e) ? 1 : 0) +
        (e.slug === r.slug ? 2 : 0),
    })),
  );
  scored.sort((a, b) => b.score - a.score);
  for (const { i, e, score } of scored) {
    if (matches.has(i) || taken.has(e._id)) continue;
    const r = rows[i]!;
    const titleSim = similarity(r.title, e.title);
    const ok =
      e.slug === r.slug ||
      (sameDay(r, e) && titleSim >= 0.34) ||
      (titleSim >= 0.75 && e.year === +r.year);
    if (!ok || score < 1) continue;
    matches.set(i, e);
    taken.add(e._id);
  }

  // 3. Taxonomy: one topic / region document per CSV value.
  const [topicDocs, regionDocs] = await Promise.all([
    client.fetch<{ _id: string; name: string }[]>(
      `*[_type == "topic" && !(_id in path("drafts.**"))]{_id, name}`,
    ),
    client.fetch<{ _id: string; name: string }[]>(
      `*[_type == "geographicRegion" && !(_id in path("drafts.**"))]{_id, name}`,
    ),
  ]);
  const byName = (docs: { _id: string; name: string }[]) =>
    new Map(docs.map((d) => [d.name.trim().toLowerCase(), d._id]));
  const topicIds = byName(topicDocs);
  const regionIds = byName(regionDocs);
  const newTaxonomy: Record<string, unknown>[] = [];
  const topicNames = new Set(
    rows
      .flatMap((r) => r.topics.split(",").map((t) => t.trim()))
      .filter(Boolean),
  );
  const regionNames = new Set(
    rows
      .flatMap((r) => r.regions.split(",").map((t) => t.trim()))
      .filter(Boolean),
  );
  for (const p of Object.values(REGION_PARENT)) regionNames.add(p);
  for (const name of topicNames) {
    if (topicIds.has(name.toLowerCase())) continue;
    const _id = `topic.${slugify(name)}`;
    topicIds.set(name.toLowerCase(), _id);
    newTaxonomy.push({
      _id,
      _type: "topic",
      name,
      slug: { _type: "slug", current: slugify(name) },
      status: "active",
    });
  }
  for (const name of regionNames) {
    if (regionIds.has(name.toLowerCase())) continue;
    const _id = `geographicRegion.${slugify(name)}`;
    regionIds.set(name.toLowerCase(), _id);
    newTaxonomy.push({
      _id,
      _type: "geographicRegion",
      name,
      slug: { _type: "slug", current: slugify(name) },
      regionType: REGION_TYPE[name] ?? "other",
    });
  }
  const regionPatches = Object.entries(REGION_PARENT).map(
    ([child, parent]) => ({
      id: regionIds.get(child.toLowerCase())!,
      parent: regionIds.get(parent.toLowerCase())!,
    }),
  );

  // 4. Build the 200 entries.
  const usedSlugs = new Set<string>();
  const docs = rows.map((r, i) => {
    const match = matches.get(i);
    let slug = match?.slug || r.slug;
    if (usedSlugs.has(slug)) slug = `${slug}-${r.year}`;
    usedSlugs.add(slug);
    const body = blocks(r.body);
    return {
      _id:
        match?._id ??
        `historyEntry.jom-csv-${sha(`${r.date}:${r.slug}`).slice(0, 24)}`,
      _type: "historyEntry",
      entryKind: "historicalEvent",
      title: r.title,
      slug: { _type: "slug", current: slug },
      historicalDate: {
        _type: "historicalDate",
        start: {
          _type: "datePart",
          year: +r.year,
          month: +r.month,
          day: +r.day,
        },
        precision: "day",
        calendarSystem: "gregorian",
      },
      body,
      bodyCompleteness: "fullText",
      excerpt: excerpt(r.body),
      topics: r.topics
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => ref(topicIds.get(t.toLowerCase())!)),
      geographicRegions: r.regions
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .map((t) => ref(regionIds.get(t.toLowerCase())!)),
      workflowStatus: "ready",
      publicTestCandidate: false,
      provenance: {
        _type: "provenance",
        originalImportIdentifier: `jom-on-this-day-csv:row-${r.source_row}`,
        identifierKind: "sourceRow",
        sourceSheet: "JOM On This Day Content",
        sourceRow: +r.source_row,
        sourceBodyChecksum: sha(r.body).slice(0, 32),
        importRunId: stamp,
        importerVersion: IMPORTER,
        originalSlug: match?.slug,
      },
    };
  });

  // Self-check: every body round-trips to the CSV text exactly.
  for (const [i, d] of docs.entries()) {
    const row = rows[i]!;
    const text = d.body.map((b) => b.children[0]!.text).join("\n\n");
    const want = row.body
      .replace(/\r\n/g, "\n")
      .split(/\n{2,}/)
      .map((p) => p.trim().replace(/\n/g, " "))
      .filter(Boolean)
      .join("\n\n");
    if (text !== want)
      throw new Error(`Body mismatch on row ${row.source_row}`);
  }

  const keptIds = new Set(docs.map((d) => d._id));
  const removed = existing.filter((e) => !keptIds.has(e._id));
  const removedIds = removed.map((e) => e._id);
  const blockers = removedIds.length
    ? await client.fetch<{ _id: string; _type: string }[]>(
        `*[references($ids) && !(_type == "historyEntry")]{_id, _type}`,
        { ids: removedIds },
      )
    : [];

  const report = {
    dataset,
    apply,
    backup: backupPath,
    csvRows: rows.length,
    existingPublished: existing.length,
    existingDrafts: draftIds.length,
    keptUrls: matches.size,
    newEntries: rows.length - matches.size,
    removedEntries: removed.length,
    newTopicsOrRegions: newTaxonomy.map((t) => `${t._type}: ${t.name}`),
    otherDocsReferencingRemoved: blockers,
    matched: [...matches.entries()].map(([i, e]) => ({
      csv: `${rows[i]!.date} ${rows[i]!.title}`,
      site: `${e.year}-${e.month}-${e.day} ${e.title}`,
      slug: e.slug,
    })),
    unmatchedCsv: rows
      .filter((_, i) => !matches.has(i))
      .map((r) => `${r.date} ${r.title}`),
    removed: removed.map((e) => ({ slug: e.slug, title: e.title })),
  };
  const reportPath = resolve(OUT_DIR, `report-${dataset}-${stamp}.json`);
  await writeFile(reportPath, JSON.stringify(report, null, 2));
  await writeFile(
    resolve("scripts/history/data/removed-slugs.json"),
    JSON.stringify(
      removed
        .map((e) => e.slug)
        .filter((slug): slug is string => !!slug && !usedSlugs.has(slug))
        .sort(),
      null,
      2,
    ) + "\n",
  );

  console.log(
    [
      `Dataset: ${dataset}${apply ? "" : " (dry run, nothing changed)"}`,
      `Backup: ${backupPath}`,
      `Report: ${reportPath}`,
      `CSV entries: ${rows.length}`,
      `Kept existing URLs: ${matches.size}`,
      `New entries: ${rows.length - matches.size}`,
      `Entries to remove: ${removed.length} (+ ${draftIds.length} drafts)`,
      `New topics/regions: ${newTaxonomy.length}`,
      blockers.length
        ? `BLOCKED: ${blockers.length} other documents reference removed entries; see report`
        : "No other documents reference removed entries",
    ].join("\n"),
  );

  if (!apply) return;
  if (blockers.length) {
    throw new Error(
      "Refusing to apply while other documents reference removed entries.",
    );
  }

  const tx = client.transaction();
  for (const t of newTaxonomy) tx.createOrReplace(t as never);
  for (const p of regionPatches) {
    tx.patch(p.id, (patch) =>
      patch.set({ parent: { _type: "reference", _ref: p.parent } }),
    );
  }
  for (const d of docs) tx.createOrReplace(d as never);
  for (const id of draftIds) tx.delete(id);
  // Kept entries were fully replaced above, so their old relatedHistory links
  // are gone; removed entries can now be deleted.
  for (const id of removedIds) tx.delete(id);
  await tx.commit({ visibility: "async" });
  console.log("Applied.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
