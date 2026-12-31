import Image from "next/image";

import { TIMELINE_STORIES } from "@/content/timeline/preview";
import type { HistoryEntrySummary } from "@/content/history/types";
import { WRITING_AUTHOR, WRITING_PIECES } from "@/content/writing/pieces";
import { formatHistoricalDate } from "@/lib/history/format-date";
import { jewishTodayUrl, siteConfig, yourDayUrl } from "@/lib/site";

import { Button } from "./button";
import { HeroScene } from "./hero-scene";
import { PieceCard } from "./piece-card";
import { SignupForm } from "./signup-form";
import { TimelinePreview } from "./timeline-preview";

const TILES = [
  "Meir",
  "Begin",
  "Eshkol",
  "Rabin",
  "Einstein",
  "Odessa",
  "Kafka",
  "Vilna",
  "Lodz",
  "Freud",
  "Minsk",
  "Chagall",
  "Riga",
  "Buber",
  "Krakow",
  "Arendt",
];
const START_YEAR = 1909;

export function HomeView({
  entries,
  lead,
}: {
  entries: readonly HistoryEntrySummary[];
  lead: HistoryEntrySummary | null;
}) {
  const slugs = new Map(
    entries.map((entry) => [entry.title.trim(), entry.slug]),
  );
  const stories = TIMELINE_STORIES.map((story) => {
    const slug = slugs.get(story.title);
    return { ...story, href: slug ? `/history/${slug}` : undefined };
  });
  const [feature, ...pieces] = WRITING_PIECES;

  return (
    <div className="j">
      <section className="j-hero">
        <div className="j-hero__text j-stack">
          <h1 className="j-h1">
            Ancient story.
            <br />
            Original media.
          </h1>
          <p className="j-italic j-lead">
            We carry yesterday’s lessons into tomorrow, through the stories we
            retell and the products we create.
          </p>
          <Button href="#timeline">See what we make</Button>
        </div>
        <HeroScene />
      </section>

      <section className="j-pad j-navy" id="timeline">
        <div className="j-row">
          <h2 className="j-h2" style={{ flex: "1.4 1 380px" }}>
            The Jewish History Timeline
          </h2>
          <div className="j-stack" style={{ flex: "1 1 320px", gap: 18 }}>
            <p className="j-copy">
              Follow our people from Barcelona to Havana, from Warsaw to Tel
              Aviv. Stories from our archive, on one living map. Come see the
              first preview.
            </p>
            <div>
              <Button gold href="https://timeline.jewishoriginal.com">
                Explore the Timeline
              </Button>
            </div>
            <div className="j-signup-block">
              <p className="j-card__title">Hear what comes next</p>
              <SignupForm from="timeline" />
              <p className="j-small">
                You’ll join the Jewish Original mailing list. Leave any time.
              </p>
            </div>
          </div>
        </div>
        <TimelinePreview
          start={stories.findIndex((story) => story.year === START_YEAR)}
          stories={stories}
        />
      </section>

      <section
        className="j-cream"
        style={{ padding: "var(--j-block) clamp(10px, 2vw, 30px)" }}
      >
        <div
          className="j-row"
          style={{ paddingInline: "clamp(10px, 2vw, 30px)" }}
        >
          <h2 className="j-h2">What we make</h2>
          <p className="j-italic">
            Each one stands on its own.
            <br />
            Together they build one house.
          </p>
        </div>
        <div className="j-wall">
          <article className="j-stone j-stone--full j-stone--night">
            <div className="j-stone__face">
              <div className="j-stone__text">
                <div>
                  <h3 className="j-h3">Jewish Today</h3>
                  <p className="j-copy">
                    Being Jewish today, on one page. The Hebrew date and the
                    time in Jerusalem, a story from our history, the news, this
                    week’s Torah portion, something good to eat and a song to go
                    with it.
                  </p>
                  <p className="j-small">New. Early preview.</p>
                </div>
                <Button gold href={jewishTodayUrl}>
                  Open Jewish Today
                </Button>
              </div>
              <div className="j-stone__art">
                <Image
                  alt="Jerusalem at night under a Star of David in the stars, from Jewish Today"
                  className="j-cover"
                  fill
                  sizes="(max-width: 820px) 100vw, 55vw"
                  src="/art/jewish-today.webp"
                  style={{ objectPosition: "50% 80%" }}
                />
              </div>
            </div>
          </article>

          <article className="j-stone j-stone--full j-stone--night">
            <div className="j-stone__face">
              <div className="j-stone__text">
                <div>
                  <h3 className="j-h3">Your Jewish Day</h3>
                  <p className="j-copy">
                    The day they were born, stood under the chuppah or read from
                    the Torah, made into a print with its Hebrew date, its Torah
                    portion and a story from our history. Step into our little
                    gallery in Jerusalem and make one.
                  </p>
                  <p className="j-small">
                    New. Early preview, not taking orders yet.
                  </p>
                </div>
                <Button gold href={yourDayUrl}>
                  Visit the shop
                </Button>
              </div>
              <div className="j-stone__art">
                <Image
                  alt="A gallery window in a Jerusalem market lane at dusk, with three framed prints"
                  className="j-cover"
                  fill
                  sizes="(max-width: 820px) 100vw, 55vw"
                  src="/art/day/shop-dusk-wide.webp"
                />
              </div>
            </div>
          </article>

          <article className="j-stone j-stone--wide j-stone--blue">
            <div className="j-stone__face">
              <div className="j-stone__text">
                <div>
                  <h3 className="j-h3">On This Day in Jewish History</h3>
                  <p className="j-copy">
                    A daily dose of Jewish history. Every date on the calendar
                    holds a story of our people, and 45,000 friends read along
                    with us.
                  </p>
                </div>
                {lead ? (
                  <div className="j-note">
                    <p className="j-date">
                      {formatHistoricalDate(
                        lead.historicalDate,
                        lead.entryKind,
                        lead.observanceRule,
                      )}
                    </p>
                    <p className="j-card__title">{lead.title}</p>
                  </div>
                ) : null}
                <Button href="/history">Read the day’s story</Button>
              </div>
              <div className="j-stone__art">
                <Image
                  alt=""
                  className="j-stone__lion"
                  fill
                  sizes="(max-width: 820px) 90vw, 30vw"
                  src="/brand/otd-lion.png"
                />
              </div>
            </div>
          </article>

          <article className="j-stone j-stone--sand">
            <div className="j-stone__face">
              <div className="j-stone__text">
                <div>
                  <div className="j-kesher">
                    <h3 className="j-h3">Kesher</h3>
                    <span className="j-hebrew" dir="rtl" lang="he">
                      קשר
                    </span>
                  </div>
                  <p className="j-copy">
                    Kesher means connection. Sixteen tiles, four hidden groups,
                    and a new puzzle every day.
                  </p>
                </div>
                <div aria-hidden="true" className="j-tiles">
                  {TILES.map((tile) => (
                    <span key={tile}>{tile}</span>
                  ))}
                </div>
                <Button href="https://kesher.jewishoriginal.com">
                  Play today’s game
                </Button>
              </div>
            </div>
          </article>

          <article className="j-stone j-stone--sky">
            <div className="j-stone__face">
              <div className="j-stone__text">
                <div>
                  <h3 className="j-h3">More is ripening</h3>
                  <p className="j-copy">
                    New games, tools and programs are on the branch. If you have
                    something to build for our people, come build it with us.
                  </p>
                </div>
                <Image
                  alt=""
                  className="j-pom"
                  height={900}
                  sizes="230px"
                  src="/art/pomegranate.png"
                  width={920}
                />
                <Button href={`mailto:${siteConfig.email}`}>Talk to us</Button>
              </div>
            </div>
          </article>

          <article className="j-stone j-stone--wide j-stone--gold">
            <div className="j-stone__face">
              <div className="j-stone__text">
                <h3 className="j-badge">
                  <Image
                    alt="The Two Tall Jews Show"
                    height={469}
                    sizes="240px"
                    src="/brand/ttjs-logo.png"
                    width={577}
                  />
                </h3>
                <p className="j-copy">
                  Some stories need more than a caption. Meyer and Isaac pull up
                  a chair and go deeper on the people, places and ideas that
                  make us who we are.
                </p>
                <Button href="/podcasts">Hear the show</Button>
              </div>
              <div className="j-stone__art">
                <Image
                  alt="Meyer Grunberg and Isaac Simon leaning on a plaster wall painted with Hebrew letters"
                  className="j-cover"
                  fill
                  sizes="(max-width: 820px) 100vw, 35vw"
                  src="/media/founder/meyer-isaac-street.webp"
                  style={{ objectPosition: "55% 75%" }}
                />
              </div>
            </div>
          </article>
        </div>
      </section>

      {feature ? (
        <section className="j-pad">
          <div className="j-split">
            <Image
              alt="Poster illustration of a lit chanukiah in an arched stone window at night"
              className="j-window"
              height={1240}
              sizes="(max-width: 820px) 100vw, 560px"
              src="/art/window.jpg"
              width={1100}
            />
            <div className="j-stack">
              <h2 className="j-h2">From our pen</h2>
              <p className="j-italic j-quote">“{feature.quote}”</p>
              <p>
                <strong style={{ fontWeight: 500 }}>{WRITING_AUTHOR}</strong>
                <br />
                {feature.occasion}
              </p>
              <Button href={`/writing/${feature.slug}`}>
                Read the full piece
              </Button>
            </div>
          </div>
          <div
            className="j-cards"
            style={{ paddingTop: "clamp(32px, 4vw, 60px)" }}
          >
            {pieces.map((piece) => (
              <PieceCard key={piece.slug} piece={piece} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="j-pad" style={{ paddingTop: 0 }}>
        <div className="j-split">
          <div className="j-stack">
            <h2 className="j-h2">Who we are</h2>
            <p className="j-italic j-quote">
              Yesterday’s lessons for tomorrow.
            </p>
            <p className="j-copy">
              Meyer Grunberg is in Jerusalem and Isaac Simon is in New York. In
              2020 they began sharing one Jewish story a day, and it has grown
              into a home for the stories, shows and games we make for our
              people.
            </p>
            <Button href="/about">Meet the founders</Button>
          </div>
          <div className="j-photo">
            <Image
              alt="Meyer Grunberg and Isaac Simon sitting on stone steps in Jerusalem"
              fill
              sizes="(max-width: 820px) 100vw, 50vw"
              src="/media/founder/meyer-isaac-steps.webp"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
