# Architecture Decision Log

## ADR-001 — Next.js App Router on Vercel

**Status:** Accepted, 2026-08-30

Use Next.js 16 with Server Components on Vercel Fluid Compute. This provides
strong rendering and metadata primitives, image/font optimization, preview
deployments, and a low-operations path for a solo builder. Default to static or
cached server rendering and Node.js; add client JavaScript only for interaction.

## ADR-002 — Separate editorial and operational systems

**Status:** Accepted

Use Sanity for structured editorial content and consider PostgreSQL for
operational data only if operational features begin, with Neon and current
alternatives evaluated at that milestone. A mature hosted editorial workflow is
more valuable than forcing editors into a custom CRUD application. PostgreSQL is
the likely fit for payments, users, submissions, and audit-heavy workflows, but
no database is provisioned now.

## ADR-003 — Defer service provisioning until its milestone

**Status:** Accepted

The foundation has no database, CMS, auth, analytics, or payment dependency.
Provision each real integration before installing its SDK or writing code
against it. This avoids mock backends, unused dependencies, exposed credentials,
and premature recurring cost. Sanity is first in Milestone 1.

## ADR-004 — Use open web font alternatives until licenses are verified

**Status:** Accepted

The brand guide specifies Futura and Baskerville but no licensed webfont files
were supplied. Use Jost and Libre Baskerville through `next/font` as documented
alternatives. Do not use Bortolotto until corrected web-ready glyphs and a
license are available.

## ADR-005 — Preserve source brand files; request production masters

**Status:** Accepted

Originals remain byte-for-byte unchanged. The current JOM `.png` files are
JPEG-encoded and have baked black backgrounds, so the shell uses an approved
light/gold variant on a matching black surface. Before final visual QA, obtain
SVG or truly transparent PNG exports and logo clear-space guidance. A second
search found no JOM SVG, EPS, AI, or other vector master; the available SVGs are
unrelated third-party/legacy marks and must not be substituted.

## ADR-006 — Taxonomy is content, not application code

**Status:** Accepted

Eras, topics, people, and places are referenced CMS documents. Suggested
taxonomies seed editorial discussion but are not hard-coded into navigation,
filters, or database enums.

## ADR-007 — Search grows with demonstrated need

**Status:** Accepted

Use CMS querying for initial collections and PostgreSQL full-text capabilities
for unified search. Add a hosted search service only when corpus size, typo
tolerance, ranking controls, or latency data justify another system.

## ADR-008 — No generic UI kit dependency

**Status:** Accepted

Build a small set of semantic primitives from brand tokens. Add accessible
headless components individually when a complex interaction requires them.
Avoid importing a visual system that makes the product resemble generic SaaS.

## ADR-009 — Treat the PDF as audit evidence, not migration input

**Status:** Accepted

The 438-page archive is a print export containing repeated views, malformed
cells, formula errors, HTML copies, and legacy CMS data. Obtain XLSX/CSV source
files, preserve checksums, and import from deterministic rows. The PDF remains a
reconciliation artifact only.

## ADR-010 — Model historical dates explicitly

**Status:** Accepted

Use one structured date object with calendar system, precision, qualifier,
range support, source value, and optional Hebrew context. Derive year and
century; do not retain independently editable date fragments.

## ADR-011 — Separate editorial workflow from publication state

**Status:** Accepted

Sanity draft/published state controls publication. A separate workflow tracks
import, review, duplicate, fact-check, rights, ready, rejected, and archived
states. No import publishes automatically.

## ADR-012 — Keep restricted source data out of public CMS datasets

**Status:** Accepted

Sanity Free datasets are public. Preserve contributor emails and immutable raw
rows in a restricted source archive outside Git and Sanity. CMS provenance uses
stable IDs and checksums without PII. Upgrade to a private dataset only when a
real confidential-data or role requirement justifies the cost.

## ADR-013 — Budget for commercial hosting at launch

**Status:** Accepted

Continue with Vercel for the lowest-operations Next.js deployment path, but do
not classify Hobby as a production free tier for this business. Hobby is
personal and non-commercial; public commercial deployment triggers Vercel Pro
or a deliberate hosting re-evaluation.

## ADR-014 — Provision one Sanity development environment

**Status:** Accepted, 2026-08-31

Provision one Sanity Free project under the Jewish Original Media organization
with one public `development` dataset and embed Studio at `/admin`. Reserve the
second Free dataset; do not create production infrastructure before the
development import and editorial workflow are proven. Sanity is the only active
external service and current monthly infrastructure cost remains $0.

The Free plan's Administrator and Viewer roles are acceptable for the
founder-only development milestone. Add team members only after evaluating the
least-privilege role requirement and paid upgrade trigger.

## ADR-015 — Do not mislabel generated import keys as source IDs

**Status:** Accepted, 2026-08-31

The delivered 124-row legacy CSV has a blank `Item ID` column in every row and
one duplicate slug. Its row-scoped deterministic keys are therefore generated
identifiers for the frozen export, not source-provided stable IDs. Preserve that
distinction in provenance and reports.

This decision described the earlier CSV-only evidence. ADR-016 supersedes its
source gate now that the original XLSX is available; the rule against
misrepresenting generated IDs remains in force.

## ADR-016 — Use the original XLSX as canonical migration input

**Status:** Accepted, 2026-08-31

The original `JOM On This Day Content.xlsx` is now the canonical archive. Its
checksum, worksheet names, source rows, formula expressions, and cached formula
results define migration provenance. The Numbers workbook, PDF, and CSV exports
remain reconciliation evidence but cannot override stronger XLSX cell evidence.

Treat `Form` and `Import` as the two canonical record families. Other worksheets
are instructions, unmaterialized pivots, calculations, transformed copies, or
indexes. Generate stable IDs from the frozen workbook checksum, worksheet, and
source row when no source ID exists, and label them as generated.

Restricted raw staging may retain contributor metadata locally under ignored
`artifacts/`. Sanitized candidate staging, duplicate reports, and the proposed
manifest must contain no contributor email.

## ADR-017 — Preserve duplicate evidence without creating editorial relations

**Status:** Accepted, 2026-08-31

The founder-approved first-20 pilot is imported as deterministic Sanity drafts.
Duplicate and conflicting source versions remain separate documents. Store the
cluster ID and all cluster member source IDs in read-only import provenance,
and expose the evidence through an open blocking review flag.

Do not create `relatedHistory` references from duplicate detection. That field
represents editorially meaningful related content, while similarity evidence
only signals a possible merge, alternate version, or conflict requiring human
judgment. The pilot remains at 20 drafts, zero published documents, and $0
monthly infrastructure cost.

## ADR-018 — Preview the public History experience without publishing

**Status:** Accepted, 2026-08-31

Public History URLs use durable editorial slugs such as
`/history/us-liberates-dachau`. Migration identifiers never appear in public
paths. The public site renders only documents that are both Sanity-published
and `workflowStatus: ready`.

A small set of structurally clean drafts may be marked
`publicTestCandidate` for authenticated Draft Mode only. That flag is a design
preview gate, not factual approval, image-rights clearance, or publication.

Reusable reference documents (topics, regions, people, places, eras,
organizations, and sources) may be published so relationships resolve. History
entries remain drafts until an editor marks them ready and publishes them.

Recurring Jewish observances are a distinct `entryKind`. The source historical
date remains empty or unknown; a Hebrew `observanceRule` stores the nominal
date and a future provider key. No current-year Gregorian date is stored or
displayed as canonical. Hebcal is reserved until daily/calendar features need
it.

Safe topic and geography mappings may be applied from the reviewed crosswalk.
Ambiguous values such as `Israeli/Zionism`, `British`, and `French` remain
unmapped.

## ADR-019 — First History article review does not publish

**Status:** Accepted, 2026-09-01

`US Liberates Dachau` is the first article taken through the publication
standard. Review may analyze claims, propose wording, recommend sources and
SEO, and refine the shared History template. It may not rewrite the stored
source body, attach unverified URLs as verified, or publish.

The stored Form record remains the immutable source version until the founder
approves a specific editorial patch. See
`docs/HISTORY_DACHAU_FIRST_ARTICLE_REVIEW.md`.

On 2026-09-01 the founder approved an editorial patch for the unpublished
Dachau draft: reviewed public body, excerpt, SEO, Gregorian calendar,
Tegernsee place, and verified USHMM / Yad Vashem / Dachau Memorial citations.
The original `provenance.sourceBody` was left unchanged. The history entry
was not published. U.S. Army was not added as an organization. No image was
attached.

Final visual QA uses one production `next start` process so History
Playwright and screenshots do not reopen `next dev` file-watchers. The
shared entry rail label is “From the archive,” not “Historical record.”

## ADR-020 — History template polish uses motifs, not a new identity

**Status:** Accepted, 2026-09-01

The shared History article template may add restrained JOM signatures from
approved OTD motifs: a luminance-masked lion watermark in the desktop hero
and a small Magen David section mark between gold rules. Those files are
copied unedited. They are not logos, are not recolored on disk, and must stay
low-contrast enough to leave type readable. The lion is the hero signature.
The star is the no-image transition. Do not use both in the same cluster, and
do not put a second JOM wordmark in the hero.

`mix-blend-mode: screen` on the gold lion PNG fails on sand: either the
opaque black field prints as a panel, or the gold flattens into the field.
Use `mask-mode: luminance` on the white lion with a brand-gold fill.

Featured imagery is a 16:9 editorial frame that appears only when a
rights-cleared `primaryImage` exists. Cards and social metadata reuse that
image. No-image articles collapse to typography plus a gold rule. Optional
rhythm blocks (pull quote, fact, timeline marker, artifact) render only when
supplied with real editorial content.

This polish does not publish History, import records, or change Dachau
prose, citations, taxonomy, SEO, or provenance.

## ADR-021 — Founder published the first History article

**Status:** Accepted, 2026-09-01

The founder said PUBLISH for `US Liberates Dachau` only. The published
document is `historyEntry.jom-ab8c4bd07d8ae253cd22238945c379dc`,
`workflowStatus: ready`. Related unpublished History drafts stay drafts;
their references remain weak so they are not published by association.
Source body, editorial body, citations, taxonomy, and SEO were not rewritten
for publication. No additional archive records were imported.

The development dataset is private, so public History pages use the
server-only read token with the published perspective. Without that token,
published documents are invisible and the public slug 404s.

## ADR-022 — History owns On This Day matching; Jewish Today owns the calendar

**Status:** Accepted, 2026-09-02

`/history` is the public home of On This Day in Jewish History and the
reviewed archive. History matches published, ready, non-duplicate historical
events to a civil Gregorian month and day. Recurring observances are excluded
from that fixed-date match. “Today” uses `America/New_York`, matching Jewish
Today’s V1 civil-date definition.

Jewish Today remains responsible for Hebcal and Jewish calendar calculation.
History does not import Hebcal, compute Hebrew dates, or duplicate `/today`.
Jewish Today should later consume History’s matcher rather than maintaining a
second GROQ copy.

Archive discovery uses query parameters on `/history` (`month`, `day`,
`topic`, `era`, `place`, `region`, `person`, `organization`). Nested taxonomy
routes are deferred until a facet has a meaningful published body. Filtered
and date views are `noindex` and canonicalize to `/history`. Keyword search
and paid search providers are deferred.

The approved History article template is unchanged. No additional History
drafts were published. The public archive may contain a single story and
must still look intentional.

## ADR-023 — Westerweel is History publication #2

**Status:** Accepted, 2026-09-03

The founder approved `Joop Westerweel Is Murdered at Vught` as History
publication #2. The reviewed public title, body, excerpt, SEO, Gregorian
calendar, verified Yad Vashem and Nationaal Monument Kamp Vught citations,
and removal of Yad Vashem as an organization on the 1944 event were applied
before publication. The immutable source body was not rewritten. No rescue
total or birth date was added. No image was attached.

Draft preview uses a dedicated Sanity `drafts` client and the Next.js
`redirect()` helper after `draftMode().enable()`, so remaining unpublished
`publicTestCandidate` drafts can be opened without publishing them.

On 2026-09-03 the founder said PUBLISH for this article only. The published
document is `historyEntry.jom-513f6a739543db8be9034576144811f9`,
`workflowStatus: ready`. Editorial copy, sources, taxonomy, SEO, provenance,
and image state were not rewritten for publication. Bialystok, Willenberg,
Rülf, and Tripoli remain unpublished. Published History count is 2.

Batch queue after this candidate: Bialystok, then Willenberg. Isaak Rülf is
deferred. Anti-Jewish Riots Break Out in Tripoli, Libya replaces Rülf in
the next review batch.

## ADR-024 — Publication Batch 2 prepared, unpublished

**Status:** Accepted, 2026-09-04

The founder authorized editorial preparation of Bialystok, Willenberg, and
Tripoli. All three remain unpublished `ready` drafts. Immutable source
bodies and checksums were not rewritten. Dachau and Joop were not modified.
Published History count remains 2. Isaak Rülf was not begun.

New entities created only as required: place `Bialystok ghetto`, place
`Tripoli`, region `Africa`, sources Associated Press and Jewish Telegraphic
Agency. No MENA topic was invented. No History template redesign.

## ADR-025 — Publication Batch 2 published

**Status:** Accepted, 2026-09-04

The founder approved publication of Bialystok, Willenberg, and Tripoli after
three small public-layer edits: Bialystok title/SEO to `Bialystok Ghetto Is
Sealed` with the existing slug; Willenberg sculpture wording; Tripoli
approximate “about 120” death toll. Immutable source bodies and checksums
were not rewritten. Dachau and Joop were not modified. Isaak Rülf, Herzl,
and Ze’evi remain unpublished. Published History count is 5.

## ADR-026 — Jewish Today uses Hebcal REST, not the GPL library

**Status:** Accepted, 2026-09-01

Jewish Today is a calculated daily utility. It does not store each calendar day
in Sanity. Calendar data comes from the Hebcal REST calendar API through a
typed adapter in `src/integrations/hebcal`. History matches come from
History’s `getOnThisDayHistory`.

`@hebcal/core` is not installed. That package is GPL-2.0; using it here would
require this application to be distributed under GPL terms the project has not
adopted. The hosted API is CC BY 4.0 with required Hebcal.com attribution.

V1 “today” is the civil Gregorian date in `America/New_York`. Sunset, visitor
timezone, Israel schedule, and candle-lighting are deferred.

See `docs/JEWISH_TODAY.md`.

## ADR-027 — Integration bases on local main, not the GitHub default

**Status:** Accepted, 2026-09-03

GitHub’s default branch is `milestone-1-sanity-history`. That default was not
changed. The Integration branch still starts from local `main` at `7b0ed78`
because that commit is the last shared stable ancestor of History, Jewish
Today, and Podcasts. Remote `main` has not been created. Podcasts remain
isolated.

## ADR-028 — Homepage composes live modules and reserved slots

**Status:** Accepted, 2026-09-03

The homepage is server-composed, not a CMS document. It calls
`getJewishToday()` once and renders `JewishTodayModule`. After History merge
it also reads published archive entries through `getHistoryIndex` and renders
`HistoryEntryCard`. Podcasts, News, Events, Culture, and Support remain
reserved. See `docs/HOMEPAGE.md` and `docs/INTEGRATION.md`.

## ADR-029 — Frozen History merges into Integration

**Status:** Accepted, 2026-09-04

`milestone-1-sanity-history` at `3539211` is merged into
`feature/integration-homepage`. Temporary Jewish Today adapters
`fetchOnThisDayHistory`, `TodayHistoryCard`, and `formatOnThisDayDate` are
removed. Jewish Today and the homepage consume History’s
`getOnThisDayHistory`, `HistoryEntryCard`, and `formatHistoricalDate`.
Podcasts are not merged. Production, DNS, and the GitHub default branch are
unchanged.

## ADR-030 — Podcast foundation uses the official RSS feed and nested URLs

**Status:** Accepted, 2026-09-02

Authored as ADR-023 on `feature/podcasts`. Renumbered here so History
ADR-023 (Westerweel) and later History/Integration ADRs stay stable.

The Two Tall Jews Show archive is imported from the official public RSS
feed `https://anchor.fm/s/29786d14/podcast/rss`, not from guessed YouTube
scrapes or the marketing homepage. The feed contains 66 items. Season and
episode numbers are preserved as source metadata even when implausible.

Durable public URLs are:

- `/podcasts` — Podcasts home
- `/podcasts/the-two-tall-jews-show` — show archive
- `/podcasts/the-two-tall-jews-show/[slug]` — episode

The editorial show title is The Two Tall Jews Show. The RSS collection
title Jewish Original Media is stored as source metadata.

Video stays on YouTube with a privacy-friendly lazy facade when an editor
confirms a watch URL. Audio uses the official enclosure. Transcripts are
split into raw (Advanced) and reviewed (public). AI may suggest and must
not publish.

The public catalog reads published Sanity documents only. Unpublished
pilot drafts stay out of `/podcasts`, show pages, episode pages, and the
sitemap.

## ADR-031 — Four-pilot drafts use verified multi-platform links

**Status:** Accepted, 2026-09-04

Authored as ADR-024 on `feature/podcasts`. Renumbered here so History
ADR-024 remains Publication Batch 2 preparation.

Episode media may include official RSS audio plus verified YouTube, Spotify,
and Apple episode URLs. Primary media is YouTube when a verified official
episode video exists, otherwise native RSS audio. Spotify and Apple are
Listen alternatives, not stacked players.

Apple episode URLs were verified through the official iTunes lookup, matched
by RSS GUID. Spotify episode pages were taken from the official RSS link.
No official TTJS YouTube episode IDs were verified. Description YouTube
links remain guest-channel evidence only.

The four-pilot import writes `drafts.*` documents only and is idempotent by
RSS GUID. It does not publish and does not import the remaining catalog.

## ADR-032 — Frozen Podcasts merge into Integration

**Status:** Accepted, 2026-09-04

`feature/podcasts` at `0d939d3` is merged into `feature/integration-homepage`.
History desks remain. Podcast shows, episodes, and workflow join the same
Studio. One draft-mode enable route serves History, podcast shows, and
podcast episodes. The homepage Podcast slot uses the canonical published
Podcast read and the existing “Podcasts are being prepared.” state while
published count is 0. Research branches, Production, DNS, and the GitHub
default branch are unchanged.

## ADR-033 — V1 public shell uses live destinations only

**Status:** Accepted, 2026-09-04

Public navigation is Today, History, Podcasts, About, and Support. The logo
returns Home. Originals, News, and Events stay out of the nav and homepage
until published documents exist. Search remains deferred.

The homepage opening uses one founder line, “Remember, rebuild, and create,”
with the approved positioning as the lede. About and Support use
founder-provided copy. Privacy describes current product behavior and is
marked for founder legal review.

During this milestone, founder approval to publish The Two Tall Jews Show
and the four pilot episodes arrived in the Podcast workstream. Integration
re-read the published documents and surfaced them through the existing
published-only contract. Integration did not write to Sanity. Production,
DNS, and the GitHub default branch are unchanged.

## ADR-034 — Design Director pass restyles the working shell

**Status:** Accepted, 2026-09-07

The V1 public shell remains the architecture. This pass changes presentation,
not data models. Jewish Today, History, and Podcasts stay on their published
reads. Homepage layout wrappers (`HomeHistoryFeature`, `HomePodcastFeature`)
may compose canonical cards. They do not create a second article system.

The post-publication Podcast diff from `00fc9b9` is reconciled selectively:
catalog copy, `getPublishedPodcastHome()`, and extra unpublished-slug
coverage. Publication scripts and Podcast-branch docs are not imported.

Originals, News, and Events stay hidden. Production, DNS, and the GitHub
default branch are unchanged.

## ADR-035 — Founder visual refinement stays inside the approved shell

**Status:** Accepted, 2026-09-09

The Design Director checkpoint `b7fbfd549cbc6e48b9b6302c00fee6051071b823` is
the approved foundation. This pass does not redesign the site. It adds Torah
depth on ordinary weekdays, two stronger History supporting stories, museum
labeling for History media (including a future illustration kind), richer
inner rooms, and a patronage `/support` destination.

Images are collection objects. Only class A/B assets may be public. No
founder photography was present in the worktree, so none was invented or
replaced with stock.

Jewish Today still uses one Hebcal request (`today` through next Saturday,
Diaspora, Eastern Time). The weekly parashah is the first upcoming `parashat`
item in that range. No second calendar library.

News and Events ingestion is the next milestone, not this one. Homepage
order stays Masthead → Today → History → Manifesto → Podcasts → Support.
Production, DNS, and the GitHub default branch remain unchanged.

## ADR-036 — Jerusalem + museum art direction uses three founder photographs

**Status:** Accepted, 2026-09-09

The Integration checkpoint `e80953dc7fc3a67fe989dcefbaed5bea6a4d3877` remains
the product shell. This pass adds depth, not a redesign.

Three class A founder photographs may appear publicly:

- Meyer + Isaac, Jerusalem street — homepage Podcast and the TTJS show page
- Meyer + Isaac, limestone steps — About
- Morning tefillin — Support

Wikimedia historical files are catalogued and held. The Dachau coal-yard
photograph is US public domain but graphic and a thumbnail. Willenberg is
CC BY-SA 3.0 PL and a thumbnail. Benghazi lacks a US public-domain tag.
No Sanity write. Flag photographs and Unsplash stock stay unpublished.

Jewish Today labels a fallback parashah **Most recent Torah portion**. A
coming Saturday that is Hebcal `yomtov` without `parashat` is labeled
**Festival** using the holiday name. V1 timezone remains Eastern Time.

News, Events, Originals, Fast Lane, more Podcast imports, Search,
newsletter, and community remain out of scope.

## ADR-037 — Final visual identity uses artifact language, not logo invention

**Status:** Accepted, 2026-09-09

The Integration checkpoint `23c23ab7bbb03d211033e1ca954852fe57b61247` remains
the product shell. This pass is presentation only.

JOM logo files are not production masters: JPEG-encoded rasters, no alpha,
baked black fields. The header integrates the unaltered white/gold primary as
a black plaque with a brass rule. The footer keeps monumental typography.
Required later: `JOM_Primary_Horizontal_White_Gold_Transparent.svg`.

OTD lion/star stay in History rooms. Homepage and About no longer use the
lion as a generic JOM watermark. Invented site-wide line drawings were
removed after founder review; global JOM surfaces use type, material, and
whitespace instead.

News, Events, Originals, History expansion, Production, DNS, and the GitHub
default branch remain out of scope.

## ADR-038 — Authentic assets only; invented motifs removed

**Status:** Accepted, 2026-09-09

The visual-identity checkpoint `d13c2f4d8381bc77efdae5e0db70e1c6c9b716be`
is approved except for the invented arch / manuscript / seal / masonry /
menorah drawings. Those placements and the unused `JomMotif` system are
removed. Do not invent another icon family.

Priority: authentic asset, then typography, then material, then whitespace.
If nothing authentic belongs in a space, leave it empty. OTD lion/star remain
History-only. Header plaque and typographic footer stay until a transparent
JOM master exists.

## ADR-039 — News and Events automation without a design pass

**Status:** Accepted, 2026-09-09

Implement the research plan from `research/news-events@128a537` on
`feature/integration-homepage` without merging that branch and without
redesigning the frozen visual baseline.

News is an outward-linking curated record. Events own their timezone. Four
News desks only. JNS is capped. Haaretz and wire services stay out. AI is a
swappable Gateway provider, defaulting to `openai/gpt-4.1-nano`, and must not
publish when unconfigured. Cron writes stay fail-closed behind
`CRON_SECRET`, Gateway credentials, a write token, and
`INGEST_WRITES_ENABLED`.

Nav stays unchanged until volume gates are met. Homepage modules render only
when real published items exist.

## ADR-040 — News and Events persist only approved ingest types

**Status:** Accepted, 2026-09-11

Ingest writes use deterministic IDs and `createOrReplace`. Allowed types:
`curatedNewsItem`, `event`, `ingestSource`, `ingestRun`, `ingestException`,
`ingestReceipt`. History, Podcast, Jewish Today, and reference records are
out of scope. First publication caps News at 10 selected items and Events
at actual qualifying upcoming programs. Homepage News requires 3 items.
Homepage Events require two organizers and two geography buckets.

## ADR-041 — Originals are the JOM journal, not a blog

**Status:** Accepted, 2026-09-12

The existing `article` document is the Originals model. Do not add
`blogPost` or `newsletterPost`. Public name is Originals. Routes are
`/originals` and `/originals/[slug]`.

The first published essays adapt founder-approved About copy: _Our Path
Forward_ and _What Drives Us_. Do not invent additional Originals to fill
the journal. Nav and homepage expose Originals only after a published
essay exists.

News stays out of primary nav until five strong items and three publishers
exist. Events stay off Home, nav, and sitemap while inventory is thin.
Production, DNS, and the GitHub default branch remain unchanged.

## ADR-042 — Exhibition homepage is a presentation merge

**Status:** Accepted, 2026-09-19

The design package in `design-reference/` restyles the Integration homepage
only. Data fetching, published-only reads, News/Events gates, Originals, SEO,
and date computation stay as they are. The two-column hero uses the existing
class A morning-tefillin photograph with its stored alt and credit. Chapter
navigation numbers live destinations; Originals remains conditional. The
manifesto band is removed because that founder line now lives in the published
house essay. Production, DNS, Sanity writes, and the GitHub default branch
remain unchanged.

## ADR-043 — V1 discovery is URL-backed and editorially honest

**Status:** Accepted, 2026-09-19

History discovery operates over the complete public-ready summary query before
pagination. Search covers only text already present on eligible summaries.
Topic, Place, Gregorian month/day, historical oldest/newest, and Recently
Updated combine through GET parameters so links are durable and browser Back
works without a client state store. Recently Updated means Sanity
`_updatedAt`, not import `_createdAt` and not the historical date.

Jewish Today remains Eastern Time and Diaspora (`i=off`). Hebcal’s verified
`leyning.torah` references produce Sefaria study links. Missing references
produce no link. Gregorian History anniversaries remain separate from Hebrew
calendar information, and unmatched dates receive an archive invitation
instead of an unrelated story.

`our-path-forward` and `what-drives-us` are presentation-level samples until
approved replacements exist. They retain their source records, show the exact
sample notice, suppress founder bylines and Article author metadata, are
`noindex`, and stay out of the sitemap. No Sanity write, Production change,
DNS change, or default-branch change is involved.

## ADR-044 — Public History uses reviewed publications only

**Status:** Accepted, 2026-09-19

The 332-row archive report is 9 published ready records and 323 drafts, not
332 public stories. Public search, filters, counts, related History payloads,
and Today matching use only published ready documents. Draft IDs stay out of
those queries and payloads.

Filter options are built from eligible published records. Published stories
with missing topic or place metadata remain in unfiltered results. Topic,
place, and region controls appear only when two or more published options
exist, or when that filter is already selected. Geographic regions are not
places.

Only the 9 reviewed publications currently have verified Gregorian calendar
status. Drafts retain `calendarSystem: other` and are not treated as verified
anniversaries. Today may have no match; that empty state links to the archive.
The discovery interface stays ready to expand as reviewed content is
published. Exhibition and discovery design work is preserved. No Sanity write,
Production change, DNS change, or default-branch change is involved.

## ADR-045 — V1 History is the complete unique archive

**Status:** Accepted, 2026-09-19

V1 launch scope is every unique usable History story after editorial review:
**298** unique stories from the 332-row workbook, per
`docs/HISTORY_V1_COMPLETION_LEDGER.md`. Duplicate source rows are not public
stories. The current nine publications are the live approved subset, not the
finished archive.

Public `/history` search, filters, sort, pagination, and Today matching are
verified against that complete eligible unique set. They do not cap results
at nine. Public GROQ still requires published + `ready`. Parsed draft dates
are not live anniversaries until review confirms them.

The homepage remains curated: one History lead and two supporting stories,
preferring a verified On This Day match when one exists. Integration does not
publish drafts, write to Sanity, or change Production, DNS, or `main`.

## ADR-046 — Visual storytelling stays rights-cleared and inquiry-led

**Status:** Accepted, 2026-09-19

Homepage desks use approved photography only where the record has it. History
cards stay typographic until rights-cleared featured media exist. History
headers show the complete lion mark with contain sizing. Article date lines
do not treat a related place as the event location. Public citations keep
titles and source links and hold bibliographic review notes for preview.
History search suggestions come from published-ready taxonomy only.
Podcast feed rows play enclosure audio or load a provider embed on
interaction, never Apple or Spotify page URLs as files. `/support` follows
the reviewed revenue-prep structure with email actions until approved
payment links exist. About uses institutional copy and does not repeat
unlabeled sample essays.

## ADR-047 — Support offers stay inquiry-led across conflicting deliverables

**Status:** Accepted, 2026-09-19

The revenue-prep package and the founder’s earlier plan do not agree on
sponsorship deliverables. The package describes a shorter podcast credit, a
website acknowledgment for a Day in Jewish History, and a limited month
bundle. The earlier plan describes a beginning-and-end podcast message of
about 30 seconds, a History day that includes blog and social, and exclusive
monthly recognition.

`/support` does not adopt either version as a public promise. Featured
prices stay $360 / $180 / $36. Monthly $18 / $36 / $72 stay recorded as
proposed pending founder confirmation. They are not approved copy, pricing,
or commercial-deliverable decisions. Custom month, article, and major-project
rates stay off the catalog. Every action opens an email draft. Availability
and deliverables are confirmed before payment is requested. No Stripe
products, test Payment Links, or demonstration checkout ship on the public
page.

## ADR-048 — Launch readiness lives in `docs/launch-readiness/V1.md`

**Status:** Accepted, 2026-09-19

`docs/launch-readiness/V1.md` at `eebb7c2` is the launch plan.
`docs/V1_LAUNCH.md` is a pointer. Visual Preview approval does not authorize
Production cutover. V1 still requires every unique, usable History story
edited, verified, and publicly available after approval.

Homepage News uses a 7-day `sourcePublishedAt` freshness window and needs
three items. Primary nav uses a separate five-item / three-publisher rule
on the 14-day `/news` set. Do not backdate items, widen those windows, or
enable ingest writes to force the homepage band.

## ADR-049 — Homepage News prefers publisher and desk mix

**Status:** Accepted, 2026-09-21

`selectHomepageNews` still ranks by freshness and still caps a publisher at
two items. When the eligible 7-day pool can support it, the homepage prefers
three distinct publishers and more than one desk instead of taking a second
item from the newest publisher. If fewer publishers or desks exist, it fills
from the remaining eligible items. Showing the band still requires only three
fresh items. The primary-nav five-item / three-publisher gate is unchanged.

## ADR-050 — `/explore` is the canonical interconnected archive

**Status:** Accepted, 2026-10-05

V1 exposes a first-class `/explore` destination. Durable results combine
published-ready History, Originals, and Podcast episodes through a normalized,
server-side read model. News and Events remain a separate Current view because
they are time-bound outbound records, not permanent archive articles. The
implementation adds no search service, browser index, dependency, CMS writes,
or inferred editorial relationships.

Resolved Sanity references link to canonical `/topics`, `/people`, `/places`,
`/regions`, `/eras`, and `/organizations` pages. Unknown entities return 404.
Entity pages are public and canonical, but become indexable and enter the
sitemap only when a CMS description exists and at least three durable
published records refer to the entity. Existing `/history?...` filters remain
backward compatible.

Only clean `/explore` is indexable. Query, filter, sort, Current, and pagination
states are `noindex, follow` with canonical `/explore`. News and Event outbound
URLs never enter the sitemap. This quality gate favors useful, editorially
described collections over thin taxonomy pages.

## ADR-051 — Daily knowledge stays source-backed

**Status:** Accepted, 2026-10-05

Jewish Today may present Hebcal holiday and Torah memos, Hebcal source links,
verified Torah, Maftir, and Haftarah references, and Sefaria study links. It
may derive a factual sentence naming the biblical books present in those
references. It must not infer a holiday’s meaning, summarize a Torah portion,
or present generated religious interpretation as editorial knowledge.

The `/today` sequence is Gregorian/Hebrew date ledger, eligible observance,
festival or weekly readings, then reviewed Gregorian History. The homepage
uses a compact subset from the same `JewishTodayDay`; it does not make a second
provider request.

News and Events retain their existing freshness, diversity, and publication
gates. Their homepage and desk links are tracked outbound links, and
`/explore?view=current` explains that these records are current pathways rather
than permanent JOM archive articles. No CMS write, new provider, or ingest
activation is part of this pass.

## ADR-052 — Immersive discovery remains evidence-led

**Status:** Accepted, 2026-10-05

Eligible desktop navigation now exposes the same gated destinations as the
native mobile menu. Scoped editorial rooms share a server-rendered archive
trail, and clean `/explore` offers entry paths ranked from real resolved facet
counts. These devices are wayfinding: generic cross-room links do not assert a
relationship, and entity filters require an existing CMS reference.

News and Events keep their distinct publication gates and outbound semantics
while receiving different art direction: News is a night current desk; Events
is a warm calendar room. The homepage Living Archive invitation enters the
generic Explore index and does not imply mappings from local-review objects to
CMS entities.

JFC remains a rights-research source only. No catalog image, video, still,
excerpt, embed, or derivative may ship until the exact item has a documented
license or written permission and an approved credit. Collection contacts and
candidate rights holders live in `docs/ASSET_INVENTORY.md`.

## ADR-053 — Daily rooms are composed, motion is progressive, revenue follows launch

**Status:** Accepted, 2026-10-05

`/today` is a boxed daily editorial dashboard. Its date, observance, Torah,
History, News, and Events remain separate source domains. Exact Gregorian
anniversaries remain primary. When none exists, the page may show records from
the nearest earlier reviewed Gregorian month/day only under “Previous date in
the archive”; it must display the records’ real dates and deny that they are
today’s anniversaries. News and Events reuse the existing homepage freshness
and diversity gates.

The homepage stays brand-first. It uses three founder-cleared still
photographs rather than autoplay video or a content carousel. Morning tefillin
is the sole eager image. Secondary frames and rotating descriptors are
progressive decoration; reduced-motion and no-script reading preserve a
complete “Jewish Original” identity statement.

History detail pages use existing dates, references, citations, and
rights-cleared primary media as museum labels. Counts may summarize those
fields, but the interface does not derive facts from prose. No unrelated
public-domain image may fill an empty media state.

V2—not V1—owns expanded Support, payments, sponsorship, and advertising. Those
features require approved terms and real providers, visible commercial labels,
an editorial firewall, fixed layout space, accessible controls, and privacy
rules that prohibit sensitive Jewish-identity targeting.

## ADR-054 — Today is the daily gateway; the archive remains circular

**Status:** Accepted, 2026-10-05

The brand homepage remains the cinematic lobby, but Today is the primary
daily navigation gateway. Its accessible submenu groups the Gregorian and
Hebrew day, Jewish calendar, Torah, reviewed On This Day History, and eligible
News and Events. News and Events keep standalone URLs and outbound semantics;
they enter the submenu, daily ribbon, and Events sitemap only when their
existing inventory gates pass.

The global shell may expose a horizontally scrollable, server-rendered daily
ribbon made only from data already fetched for the shell. It never autoplays,
never invents a headline or observance, and omits unavailable items. Generic
cross-room paths remain wayfinding rather than inferred editorial
relationships.

Meaningful interface text has a 13px minimum and body text targets 17–18px.
Living editorial rooms may use flowing bands, capsules, circular markers, and
restrained asymmetric corners. History remains the square, rule-led museum
exception. These distinctions are responsive, keyboard-accessible, and static
under reduced motion.

## ADR-055 — Explore stays secondary while History is the archive

**Status:** Accepted, 2026-10-05

`/explore` remains the interconnected archive: search, facets, entity rooms,
and the source-honest Current view. It is not a primary navigation item while
nearly all published inventory is On This Day History. History is the primary
archive door. Its submenu links the index, this calendar date, archive search,
and the busiest reviewed topics, places, and eras. Originals and About use the
same panel pattern when they have real destinations. Explore stays reachable
from that History submenu, the homepage secondary strip, the footer, trails,
and entity pages.

Promote Explore back to primary navigation when Originals, News, Podcasts, and
entity rooms carry enough distinct inventory that Explore is no longer a
second door into History.

The On This Day in Jewish History Instagram account
(`https://www.instagram.com/onthisdayinjewishistory/`) is a tracked outbound
destination in the About submenu, About page, homepage strip, footer,
and Organization `sameAs`. It is not a header action beside Listen and
Support. Do not invent follower counts or additional social accounts.

The Today submenu and daily ribbon still require five current items and three
publishers. See ADR-057 for the 30-day news archive.

## ADR-056 — Hotlinked news images, and the footer mark

**Status:** Accepted, 2026-10-05

News cards show the featured image declared by the original article on the
homepage wire, `/news`, Today’s current panel, and Current discovery. Jewish
Original reads that image URL and lets the browser load the file from the
publisher. The image is not saved in this repository, Sanity, or the Next
image cache. Article bodies and RSS excerpts stay unpublished.

The footer identity line is “Am Yisrael Chai.” Desktop submenus close when the
pointer leaves, including after a click has focused a link. History submenu
destinations stay on the filtered archive: the index, this Gregorian date,
`/explore`, and real topic, place, and era records.

## ADR-057 — News is a 30-day desk, then it is deleted

**Status:** Accepted, 2026-10-05

The public news desk keeps published outbound cards for 30 days from
`sourcePublishedAt`, newest first. The homepage band stays capped at five.
When news ingest writes are enabled, the same run deletes `curatedNewsItem`
documents older than 30 days so the dataset does not accumulate an archive.
Do not backdate headlines. Do not store publisher bodies or images.

## ADR-058 — Freshness automation and owned full text remain gated

**Status:** Accepted, 2026-11-01

The scheduled news route may request writes every two hours, but it fails
closed unless cron authentication, AI Gateway, the Sanity write token, and
`INGEST_WRITES_ENABLED=1` are all present. High-confidence items from the
approved registry may auto-publish; exceptions remain review work. A changed
news dataset receives immediate tag and path invalidation. A separate secured
calendar rollover invalidates the daily surfaces around Eastern midnight.

ADR-051’s ban on request-time or unreviewed Torah interpretation remains in
force. Its broader ban on summaries is superseded: a `torahPortionBrief` may
publish an original synopsis and optional teaching only after human approval
and verified citations. Hebcal still determines the portion and date. The
runtime fallback never invents a summary or quotation.

Owned History and Originals detail pages carry complete bodies; discovery
surfaces carry excerpts. Publication now requires explicit `fullText`
confirmation and rejects a body that only repeats its excerpt. Preserved
source-body repair is checksum-verified and draft-only. No migration overwrites
a published record, an existing editorial draft, or immutable provenance.
Third-party news remains outbound context only and never receives this
full-text treatment.

## ADR-059 — Gifts check out on Stripe; dedications stay by email

**Status:** Accepted, 2026-12-21 (Andy). Amends ADR-047.

`/support` sends gifts to live Stripe Payment Links: $18, $36, $72 and $180,
once or monthly, plus a one-time amount the supporter chooses. The project the
supporter picks travels as `client_reference_id` on the payment. Dedications
and partnerships still start with an email so the date and wording are agreed
first. The News page is retired; `/news` redirects to `/today`.

## ADR-060 — One look, one address, and only what is used

**Status:** Accepted, 2026-12-21 (Andy). Supersedes the Explore, Originals and
Events decisions above.

- The published address is `https://www.jewishoriginal.com` everywhere.
- Topics, regions and months are pages of their own, built from the stories and
  shown once they have five. People, places, eras and organizations are not.
- Explore, Originals, News and Events are gone from the site. Their addresses
  redirect. The Sanity document types stay, so nothing stored is lost.
- Visits are counted by Cloudflare Web Analytics only.
- The first-build scripts, page specs and planning documents were deleted. They
  remain in git history before this date.

## ADR-061 — Episodes come from the feed; Jewish Today is retired

**Status:** Accepted, 2026-12-21 (Andy). Supersedes the news, calendar and
podcast import decisions above.

- The site reads the podcast's own feed, so every episode is listed and new ones
  need no work here. A Sanity episode with the same address replaces the feed's.
- There is one podcast page, `/podcasts`. The show's second page redirects to it.
- Jewish Today, its calendar and Torah data, the automatic news feed with its
  AI-written context lines, and all timed jobs are gone. `/today` redirects to
  `/history`.
