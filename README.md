# jewishoriginal.com

The website of Jewish Original Media: On This Day in Jewish History, The Two
Tall Jews Show, Meyer's writing, and support.

Next.js on Cloudflare Workers (through OpenNext). Stories live in Sanity.
Podcast episodes come from the show's own feed.

## Publishing

Pushing to `main` puts the site live in about four minutes. Any other branch
gets a private preview at
`https://<branch-with-dashes>-jewish-original.otd-jewishistory.workers.dev`,
which reads Sanity's `staging` data and is hidden from search engines.

Before pushing: `npm run typecheck && npm run lint && npm test`

## Where things are

| What                            | Where                                       |
| ------------------------------- | ------------------------------------------- |
| Stories                         | Sanity (`development` is the live dataset)  |
| Podcast episodes                | The show's feed, `src/lib/podcasts/feed.ts` |
| Pages                           | `src/app/(site)`                            |
| The look                        | `src/app/jom.css`, `src/components/site`    |
| Titles, share cards, JSON-LD    | `src/lib/seo`                               |
| Topic, place and month pages    | `src/content/history/hubs.ts`               |
| Meyer's pieces (until Sanity)   | `src/content/writing/pieces.ts`             |
| Stripe gift links               | `src/lib/support/gift.ts`                   |
| Retired and guessed addresses   | `next.config.ts`                            |
| Hero, share card and icon art   | `scripts/art`                               |
| Why things are the way they are | `docs/DECISIONS.md`                         |
| Photo and logo rights           | `docs/ASSET_INVENTORY.md`                   |

## Good to know

- Saved Sanity answers outlive a deploy. To clear them, raise
  `NEXT_INC_CACHE_R2_PREFIX` in `wrangler.jsonc`.
- A new podcast episode shows up by itself within an hour or two. Add an
  episode in Sanity, with the same address, only to give it a video, guests or
  chapters.
- A topic, place or month gets its own page and sitemap entry by itself once it
  has five stories.
- The story CSV in `scripts/history/data` is the December 2026 snapshot. Do not
  import it over later edits in Sanity.
