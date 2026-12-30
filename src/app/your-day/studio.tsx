"use client";

import { HDate, Locale, Sedra } from "@hebcal/core";
import { useState } from "react";

export type DayStory = {
  slug: string;
  month: number;
  day: number;
  year?: number;
  title: string;
  text: string;
  heavy: boolean;
};

const ART = [
  { key: "jerusalem", name: "Jerusalem", src: "/art/day/jerusalem.jpg" },
  { key: "morocco", name: "Morocco", src: "/art/day/morocco.svg" },
  { key: "poland", name: "Poland", src: "/art/day/poland.svg" },
] as const;
const LANGUAGES = ["English", "עברית", "Both"];

function describe(value: string, afterSunset: boolean) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || year < 1600 || !month || !day) return null;

  // The Jewish day begins the evening before.
  const hebrew = new HDate(
    new Date(year, month - 1, day + (afterSunset ? 1 : 0)),
  );
  const week = hebrew.onOrAfter(6);
  const reading = new Sedra(week.getFullYear(), false).lookup(week);
  const portion = reading.chag ? null : reading.parsha;

  return {
    month,
    day,
    english: new Intl.DateTimeFormat("en-US", {
      dateStyle: "long",
    }).format(new Date(year, month - 1, day)),
    hebrewEnglish: `${hebrew.getDate()} ${Locale.gettext(hebrew.getMonthName(), "en")} ${hebrew.getFullYear()}`,
    hebrew: hebrew.renderGematriya(true),
    portion: portion?.join("-"),
    portionHebrew: portion
      ?.map((name) => Locale.gettext(name, "he-x-NoNikud"))
      .join("־"),
  };
}

export function Studio({ stories }: { stories: DayStory[] }) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("2026-04-11");
  const [afterSunset, setAfterSunset] = useState(false);
  const [art, setArt] = useState(0);
  const [language, setLanguage] = useState(2);
  const [slug, setSlug] = useState("");

  const info = describe(date, afterSunset);
  const matches = info
    ? stories.filter((s) => s.month === info.month && s.day === info.day)
    : [];
  const story = matches.find((s) => s.slug === slug) ?? matches[0];
  const chosen = ART.find((_, i) => i === art) ?? ART[0];
  const english = language !== 1;
  const hebrew = language !== 0;

  return (
    <div className="yd">
      <form className="yd-panel" onSubmit={(event) => event.preventDefault()}>
        <p className="yd-brand">
          Your Jewish Day <span>early preview</span>
        </p>
        <h1>What’s your date?</h1>
        <label>
          Date
          <input
            type="date"
            value={date}
            min="1600-01-01"
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <label className="yd-check">
          <input
            type="checkbox"
            checked={afterSunset}
            onChange={(event) => setAfterSunset(event.target.checked)}
          />
          After sunset
        </label>
        <label>
          Name
          <input
            value={name}
            maxLength={28}
            placeholder="Noa"
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <fieldset>
          <legend>Artwork</legend>
          {ART.map((option, i) => (
            <button
              type="button"
              key={option.key}
              aria-pressed={art === i}
              onClick={() => setArt(i)}
            >
              {option.name}
            </button>
          ))}
        </fieldset>
        {matches.length > 1 && (
          <fieldset>
            <legend>Story</legend>
            {matches.map((option) => (
              <button
                type="button"
                key={option.slug}
                aria-pressed={story?.slug === option.slug}
                onClick={() => setSlug(option.slug)}
              >
                {option.title}
              </button>
            ))}
          </fieldset>
        )}
        <fieldset>
          <legend>Language</legend>
          {LANGUAGES.map((label, i) => (
            <button
              type="button"
              key={label}
              aria-pressed={language === i}
              onClick={() => setLanguage(i)}
            >
              {label}
            </button>
          ))}
        </fieldset>
        {info && !story && (
          <p role="status">
            We are still writing the story for this day. Your print shows the
            date and Torah portion.
          </p>
        )}
        <button type="button" className="yd-go" onClick={() => window.print()}>
          Print or save
        </button>
      </form>

      <div className="yd-wall">
        <article className="yd-poster" aria-live="polite">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={chosen.src}
            alt={`${chosen.name} artwork`}
            className={`yd-art yd-art--${chosen.key}`}
          />
          <h2>{name || "Noa"}</h2>
          {info ? (
            <>
              {hebrew && (
                <div lang="he" dir="rtl" className="yd-he">
                  <p>{info.hebrew}</p>
                  {info.portionHebrew && <p>פרשת {info.portionHebrew}</p>}
                </div>
              )}
              {english && (
                <p>
                  {info.english} · {info.hebrewEnglish}
                  {info.portion && <br />}
                  {info.portion && `The week of ${info.portion}`}
                </p>
              )}
              {story && (
                <p className="yd-story">
                  <strong>
                    On this day{story.year ? ` in ${story.year}` : ""}
                  </strong>
                  {story.text || story.title}
                </p>
              )}
            </>
          ) : (
            <p>Choose a date to begin.</p>
          )}
          <p className="yd-mark">Jewish Original</p>
        </article>
      </div>
    </div>
  );
}
