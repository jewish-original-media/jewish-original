import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { JsonLd } from "@/components/seo/json-ld";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  isPreviewDeployment,
} from "@/lib/seo/site";
import { jewishTodayUrl, siteConfig, yourDayUrl } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description:
    "Meet Meyer Grunberg and Isaac Simon, the founders of Jewish Original Media.",
  path: "/about",
});

const STEPS = [
  [
    "2020",
    "On This Day in Jewish History begins, and The Two Tall Jews Show premieres on July 1.",
  ],
  [
    "2022",
    "A new look for all three brands, made with the World Jewish Congress and NextGen Inc. 21,000 people are reading along.",
  ],
  [
    "2026",
    "Kesher opens its first daily puzzles, and On This Day passes 45,000 readers.",
  ],
  [
    "Now",
    "Jewish Today, the Jewish History Timeline and Your Jewish Day open in preview.",
  ],
] as const;

/** Placeholder until Meyer and Isaac write it. Shown on previews only. */
function FoundersLetter() {
  return (
    <section style={{ padding: "0 var(--j-pad) var(--j-block)" }}>
      <div className="j-letter j-navy">
        <div className="j-stack">
          <p className="j-date">Placeholder</p>
          <h2 className="j-h2">A letter from Meyer and Isaac</h2>
          <p className="j-italic j-lead">
            This is where Meyer and Isaac tell you, in their own words, how it
            all began, what they hope you carry with you, and where we are going
            together.
          </p>
        </div>
        <div className="j-letter__art">
          <Image
            alt=""
            className="j-cover"
            fill
            sizes="(max-width: 820px) 100vw, 40vw"
            src="/art/poster-road.jpg"
          />
        </div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="j">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <section className="j-pad" style={{ paddingTop: 32 }}>
        <div className="j-split">
          <div className="j-stack">
            <h1 className="j-h1">Two tall Jews, one long story</h1>
            <p className="j-italic j-lead">
              One of us is in Jerusalem and one is in New York, and between us
              runs the story of our people. We tell it one day at a time.
            </p>
          </div>
          <div className="j-photo">
            <Image
              alt="Meyer Grunberg and Isaac Simon sitting on stone steps in Jerusalem"
              fill
              priority
              sizes="(max-width: 820px) 100vw, 50vw"
              src="/media/founder/meyer-isaac-steps.webp"
            />
          </div>
        </div>
      </section>

      <section style={{ padding: "0 var(--j-pad) var(--j-block)" }}>
        <h2 className="j-h2" style={{ paddingBottom: 36 }}>
          The founders
        </h2>
        <div className="j-split" style={{ alignItems: "stretch", gap: 12 }}>
          <div className="j-photo">
            <Image
              alt="Meyer Grunberg and Isaac Simon leaning on a plaster wall painted with Hebrew letters"
              fill
              sizes="(max-width: 820px) 100vw, 45vw"
              src="/media/founder/meyer-isaac-street.webp"
              style={{ objectPosition: "55% 70%" }}
            />
          </div>
          <div className="j-bios">
            <article className="j-card">
              <h3 className="j-h3">Meyer Grunberg</h3>
              <p>
                Meyer comes from Caracas, Venezuela, by way of Miami, and in
                October 2021 he made Aliyah. He lives in Jerusalem, where he
                leads our content and writes our Torah pieces. He is a Jewish
                educator who studied Jewish education at the Hebrew University,
                and he co-hosts The Two Tall Jews Show.
              </p>
            </article>
            <article className="j-card">
              <h3 className="j-h3">Isaac Simon</h3>
              <p>
                Isaac is a native New Yorker and a Holocaust educator at the
                Museum of Jewish Heritage in Lower Manhattan, where he runs the
                internship programs and trains the people who teach. He edits
                our history work and co-hosts The Two Tall Jews Show. He stands
                6-foot-9, and you may know him as Roger, hustled at ping-pong in{" "}
                <em>Marty Supreme</em>.
              </p>
            </article>
          </div>
        </div>
      </section>

      {isPreviewDeployment() ? <FoundersLetter /> : null}

      <section className="j-pad j-cream">
        <div className="j-row">
          <h2 className="j-h2">One house, many rooms</h2>
          <p style={{ maxWidth: "34ch" }}>
            Jewish Original Media is the home for everything we make.
          </p>
        </div>
        <div className="j-cards">
          <a className="j-card j-room" href={jewishTodayUrl}>
            <span className="j-room__mark">
              Jewish
              <br />
              Today
            </span>
            <span>Being Jewish today, on one page</span>
          </a>
          <Link className="j-card j-room" href="/history">
            <span className="j-room__mark">
              <Image
                alt="On This Day in Jewish History"
                height={934}
                sizes="150px"
                src="/brand/otd-seal.png"
                width={944}
              />
            </span>
            <span>A daily dose of Jewish history</span>
          </Link>
          <Link className="j-card j-room" href="/podcasts">
            <span className="j-room__mark">
              <Image
                alt="The Two Tall Jews Show"
                height={469}
                sizes="180px"
                src="/brand/ttjs-logo.png"
                width={577}
              />
            </span>
            <span>Long talks on the people, places and ideas that make us</span>
          </Link>
          <a className="j-card j-room" href="https://kesher.jewishoriginal.com">
            <span className="j-room__mark">
              <span>
                Kesher
                <br />
                <span className="j-hebrew" dir="rtl" lang="he">
                  קשר
                </span>
              </span>
            </span>
            <span>The daily game of Jewish connections</span>
          </a>
          <a
            className="j-card j-room"
            href="https://timeline.jewishoriginal.com"
          >
            <span className="j-room__mark">
              The Jewish
              <br />
              History
              <br />
              Timeline
            </span>
            <span>Our story across time and place, open in preview</span>
          </a>
          <a className="j-card j-room" href={yourDayUrl}>
            <span className="j-room__mark">
              Your
              <br />
              Jewish
              <br />
              Day
            </span>
            <span>Their Hebrew date, made into a print for the wall</span>
          </a>
        </div>
      </section>

      <section className="j-pad">
        <h2 className="j-h2" style={{ paddingBottom: 36 }}>
          Onwards and upwards
        </h2>
        <ol className="j-steps">
          {STEPS.map(([year, text]) => (
            <li key={year}>
              <strong>{year}</strong>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section style={{ padding: "0 var(--j-pad) var(--j-block)" }}>
        <div className="j-stack" style={{ maxWidth: 760, gap: 16 }}>
          <h2 className="j-h3">How we work</h2>
          <p>
            Found a mistake in a story? Write to{" "}
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a> and we
            will fix it.
          </p>
          <p>
            Jewish Original uses automation and AI-assisted tools for selected
            curation and drafting tasks. Editorial rules, source selection, and
            publication safeguards are set by Jewish Original.
          </p>
          <p>
            Sponsorship supports Jewish Original Media. It does not determine
            editorial judgment. Jewish Original Media is a for-profit business.
          </p>
        </div>
      </section>
    </div>
  );
}
