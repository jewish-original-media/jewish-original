"use client";

import { useRef, useState } from "react";

import { ART, describe, LANGUAGES, Print } from "./print";
import { Storefront, type Sample } from "./storefront";

const FRAMES = ["Oak", "Black", "Gold"];

export type DayStory = {
  slug: string;
  month: number;
  day: number;
  year?: number;
  title: string;
  text: string;
  heavy: boolean;
};

export function Studio({ stories }: { stories: DayStory[] }) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("2026-04-11");
  const [afterSunset, setAfterSunset] = useState(false);
  const [art, setArt] = useState(0);
  const [language, setLanguage] = useState(2);
  const [slug, setSlug] = useState("");
  const [frame, setFrame] = useState(0);
  const inside = useRef<HTMLDivElement>(null);

  function enter(sample?: Sample) {
    if (sample) {
      setName(sample.name);
      setDate(sample.date);
      setArt(sample.art);
      setAfterSunset(false);
    }
    inside.current?.scrollIntoView({ behavior: "smooth" });
  }

  const info = describe(date, afterSunset);
  const matches = info
    ? stories.filter((s) => s.month === info.month && s.day === info.day)
    : [];
  const story = matches.find((s) => s.slug === slug) ?? matches[0];
  const english = language !== 1;
  const hebrew = language !== 0;

  return (
    <>
      <Storefront onEnter={enter} />
      <div className="yd" ref={inside}>
        <form className="yd-panel" onSubmit={(event) => event.preventDefault()}>
          <p className="yd-brand">
            Welcome in <span>early preview</span>
          </p>
          <h2>What’s your date?</h2>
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
            <legend>Frame</legend>
            {FRAMES.map((option, i) => (
              <button
                type="button"
                key={option}
                aria-pressed={frame === i}
                onClick={() => setFrame(i)}
              >
                {option}
              </button>
            ))}
          </fieldset>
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
          <button
            type="button"
            className="yd-go"
            onClick={() => window.print()}
          >
            Print or save
          </button>
        </form>

        <div className="yd-wall">
          <article
            className={`yd-hung yd-hung--${frame}`}
            aria-live="polite"
            onPointerMove={(event) => {
              const box = event.currentTarget.getBoundingClientRect();
              const x = (event.clientX - box.left) / box.width - 0.5;
              const y = (event.clientY - box.top) / box.height - 0.5;
              event.currentTarget.style.transform = `perspective(1400px) rotateY(${x * 7}deg) rotateX(${y * -5}deg)`;
            }}
            onPointerLeave={(event) => {
              event.currentTarget.style.transform = "";
            }}
          >
            <Print
              art={art}
              name={name || "Noa"}
              info={info}
              english={english}
              hebrew={hebrew}
              story={
                story && { year: story.year, text: story.text || story.title }
              }
            />
          </article>
        </div>
      </div>
    </>
  );
}
