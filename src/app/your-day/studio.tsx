"use client";

import { useEffect, useRef, useState } from "react";

import { type Light, lightAt, LIGHTS, momentOf } from "./light";
import { More } from "./more";
import { ART, artSrc, describe, LANGUAGES, Print } from "./print";
import { Storefront, type Sample } from "./storefront";

export type DayStory = {
  slug: string;
  month: number;
  day: number;
  year?: number;
  title: string;
  text: string;
  heavy: boolean;
};

const OCCASIONS = [
  { label: "A birth", line: "Born" },
  { label: "Bat mitzvah", line: "Bat mitzvah," },
  { label: "Bar mitzvah", line: "Bar mitzvah," },
  { label: "Wedding", line: "Married" },
  { label: "Another day", line: "" },
];

// Placeholder prices until a print partner is chosen.
const FINISHES = [
  { label: "Download", note: "Print it yourself", price: 18, framed: false },
  { label: "Art print", note: "12 × 18 in", price: 36, framed: false },
  { label: "Framed", note: "12 × 18 in", price: 108, framed: true },
  { label: "Framed, large", note: "16 × 24 in", price: 144, framed: true },
] as const;

const FRAMES = ["Oak", "Black", "Brass"];
// Sample price for adding the day to our archive.
const KEEP_PRICE = 18;
const NO_STORY = "none";

type BagItem = {
  id: number;
  name: string;
  date: string;
  art: number;
  finish: number;
  frame: number;
  note: string;
  keep?: boolean;
};

const BAG_KEY = "your-jewish-day-bag";

function Choice({
  name,
  label,
  note,
  checked,
  onPick,
  children,
}: {
  name: string;
  label: string;
  note?: string;
  checked: boolean;
  onPick: () => void;
  children?: React.ReactNode;
}) {
  return (
    <label className="yd-choice">
      <input type="radio" name={name} checked={checked} onChange={onPick} />
      {children}
      <span className="yd-choice-label">{label}</span>
      {note && <span className="yd-choice-note">{note}</span>}
    </label>
  );
}

export function Studio({ stories }: { stories: DayStory[] }) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("2026-04-11");
  const [occasion, setOccasion] = useState(0);
  const [afterSunset, setAfterSunset] = useState(false);
  const [art, setArt] = useState(0);
  const [language, setLanguage] = useState(2);
  const [slug, setSlug] = useState("");
  const [finish, setFinish] = useState(2);
  const [frame, setFrame] = useState(0);
  const [gift, setGift] = useState(false);
  const [note, setNote] = useState("");
  const [keep, setKeep] = useState(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [closing, setClosing] = useState(false);
  const [light, setLight] = useState<Light | null>(null);
  const chosenLight = useRef(false);
  const inside = useRef<HTMLDivElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const closer = useRef<HTMLDialogElement>(null);

  // The shop keeps the visitor's own hours. ?light=dusk shows a set one.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const day = query.get("date");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) setDate(day);
    const asked = query.get("light");
    const fixed = LIGHTS.find((option) => option === asked);
    if (fixed) chosenLight.current = true;
    const read = () => {
      if (!chosenLight.current) setLight(lightAt(momentOf(new Date())));
    };

    if (fixed) setLight(fixed);
    read();
    const timer = setInterval(read, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(BAG_KEY) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (Array.isArray(saved)) setBag(saved);
    } catch {
      // A private window may refuse storage. The bag still works on the page.
    }
  }, []);

  function saveBag(next: BagItem[]) {
    setBag(next);
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(next));
    } catch {
      // See above.
    }
  }

  function enter(sample?: Sample) {
    if (sample) {
      setName(sample.name);
      setDate(sample.date);
      setArt(sample.art);
      setOccasion(sample.occasion);
      setAfterSunset(false);
      setSlug("");
    }
    inside.current?.scrollIntoView({ behavior: "instant" });
  }

  function openBag() {
    setClosing(false);
    drawer.current?.showModal();
  }

  const info = describe(date, afterSunset);
  const matches = info
    ? stories.filter((s) => s.month === info.month && s.day === info.day)
    : [];
  // Hard days are offered, never chosen for you.
  const story =
    slug === NO_STORY
      ? undefined
      : (matches.find((s) => s.slug === slug) ?? matches.find((s) => !s.heavy));
  const chosen = FINISHES[finish] ?? FINISHES[2];
  const total = bag.reduce(
    (sum, item) =>
      sum + (FINISHES[item.finish]?.price ?? 0) + (item.keep ? KEEP_PRICE : 0),
    0,
  );

  const print = (
    <Print
      art={art}
      name={name || "Noa"}
      occasion={OCCASIONS[occasion]?.line}
      info={info}
      english={language !== 1}
      hebrew={language !== 0}
      story={story && { year: story.year, text: story.text || story.title }}
    />
  );

  function add() {
    saveBag([
      ...bag,
      {
        id: Date.now(),
        name: name || "Noa",
        date: info?.english ?? "",
        art,
        finish,
        frame,
        note: gift ? note : "",
        keep,
      },
    ]);
    openBag();
  }

  return (
    <>
      <Storefront
        light={light}
        onLight={(next) => {
          chosenLight.current = true;
          setLight(next);
        }}
        onEnter={enter}
        bagCount={bag.length}
        onBag={openBag}
      />

      <div className="yd" ref={inside} id="make">
        <div className="yd-wall" data-light={light ?? undefined}>
          <article
            className={`yd-hung yd-hung--${chosen.framed ? FRAMES[frame]?.toLowerCase() : "paper"}`}
            aria-label="Your print"
            onPointerMove={(event) => {
              if (event.pointerType !== "mouse") return;
              const area = event.currentTarget.getBoundingClientRect();
              const x = (event.clientX - area.left) / area.width - 0.5;
              const y = (event.clientY - area.top) / area.height - 0.5;
              event.currentTarget.style.transform = `perspective(1600px) rotateY(${x * 5}deg) rotateX(${y * -4}deg)`;
            }}
            onPointerLeave={(event) => {
              event.currentTarget.style.transform = "";
            }}
          >
            {print}
          </article>
          <button
            type="button"
            className="yd-closer"
            onClick={() => closer.current?.showModal()}
          >
            Look closer
          </button>
        </div>

        <form className="yd-panel" onSubmit={(event) => event.preventDefault()}>
          <header>
            <h2>Make it theirs</h2>
            <p className="yd-sub">It changes on the wall as you go.</p>
          </header>

          <fieldset>
            <legend>The day</legend>
            <div className="yd-row">
              {OCCASIONS.map((option, i) => (
                <Choice
                  key={option.label}
                  name="occasion"
                  label={option.label}
                  checked={occasion === i}
                  onPick={() => setOccasion(i)}
                />
              ))}
            </div>
            <div className="yd-fields">
              <label className="yd-field">
                Name or names
                <input
                  value={name}
                  maxLength={28}
                  placeholder="Noa"
                  autoComplete="off"
                  onChange={(event) => setName(event.target.value)}
                />
              </label>
              <label className="yd-field">
                Date
                <input
                  type="date"
                  value={date}
                  min="1600-01-01"
                  onChange={(event) => {
                    setDate(event.target.value);
                    setSlug("");
                  }}
                />
              </label>
            </div>
            <label className="yd-check">
              <input
                type="checkbox"
                checked={afterSunset}
                onChange={(event) => setAfterSunset(event.target.checked)}
              />
              It was after sunset, so the next Hebrew day had begun
            </label>
          </fieldset>

          <fieldset>
            <legend>The art</legend>
            <div className="yd-arts">
              {ART.map((option, i) => (
                <Choice
                  key={option.key}
                  name="art"
                  label={option.name}
                  checked={art === i}
                  onPick={() => setArt(i)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={artSrc(option.key, 480)}
                    alt=""
                    width={480}
                    height={600}
                    loading="lazy"
                  />
                </Choice>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>The story from that day</legend>
            {matches.length > 0 ? (
              <div className="yd-stack">
                {matches.map((option) => (
                  <Choice
                    key={option.slug}
                    name="story"
                    label={option.title}
                    note={option.year ? String(option.year) : undefined}
                    checked={story?.slug === option.slug}
                    onPick={() => setSlug(option.slug)}
                  />
                ))}
                <Choice
                  name="story"
                  label="Leave the story off"
                  checked={!story}
                  onPick={() => setSlug(NO_STORY)}
                />
              </div>
            ) : (
              <p role="status">
                We are still writing the story for this day. The print shows the
                date and the Torah portion.
              </p>
            )}
          </fieldset>

          <fieldset>
            <legend>The words</legend>
            <div className="yd-row">
              {LANGUAGES.map((label, i) => (
                <Choice
                  key={label}
                  name="language"
                  label={label}
                  checked={language === i}
                  onPick={() => setLanguage(i)}
                />
              ))}
            </div>
            {language === 1 && story && (
              <p>The stories are only in English for now.</p>
            )}
          </fieldset>

          <fieldset>
            <legend>How it arrives</legend>
            <div className="yd-finishes">
              {FINISHES.map((option, i) => (
                <Choice
                  key={option.label}
                  name="finish"
                  label={option.label}
                  note={`${option.note} · $${option.price}`}
                  checked={finish === i}
                  onPick={() => setFinish(i)}
                />
              ))}
            </div>
            {chosen.framed && (
              <div className="yd-row" role="group" aria-label="Frame">
                {FRAMES.map((option, i) => (
                  <Choice
                    key={option}
                    name="frame"
                    label={option}
                    checked={frame === i}
                    onPick={() => setFrame(i)}
                  />
                ))}
              </div>
            )}
          </fieldset>

          <fieldset>
            <legend>A gift?</legend>
            <label className="yd-check">
              <input
                type="checkbox"
                checked={gift}
                onChange={(event) => setGift(event.target.checked)}
              />
              Yes, add a note from me
            </label>
            {gift && (
              <label className="yd-field">
                Your note
                <textarea
                  rows={3}
                  maxLength={240}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </label>
            )}
          </fieldset>

          <fieldset>
            <legend>Keep it in our story</legend>
            <label className="yd-check">
              <input
                type="checkbox"
                checked={keep}
                onChange={(event) => setKeep(event.target.checked)}
              />
              Add this day to the Jewish Original archive, ${KEEP_PRICE}
            </label>
            <p>
              Each year on its Hebrew date, it could appear on Jewish Today and
              beside our history stories. First names and the occasion only,
              checked by our team first. For a child, a parent or guardian adds
              it. We are still building this, so nothing is published yet.
            </p>
          </fieldset>

          <div className="yd-buy">
            <p>
              <b>${chosen.price + (keep ? KEEP_PRICE : 0)}</b>
              <span>Sample price</span>
            </p>
            <button
              type="button"
              className="yd-cta"
              disabled={!info}
              onClick={add}
            >
              Add to bag
            </button>
          </div>
        </form>
      </div>

      <More
        onMake={(piece) => {
          setArt(piece);
          inside.current?.scrollIntoView();
        }}
      />

      <dialog
        ref={closer}
        className="yd-close"
        aria-label="Your print, up close"
        onClick={() => closer.current?.close()}
      >
        <div className="yd-close-in">{print}</div>
        <button type="button" className="yd-cta">
          Back to the wall
        </button>
      </dialog>

      <dialog
        ref={drawer}
        className="yd-bag"
        aria-labelledby="bag-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="yd-bag-in">
          <header>
            <h2 id="bag-title">Your bag</h2>
            <button type="button" onClick={() => drawer.current?.close()}>
              Close
            </button>
          </header>
          {bag.length === 0 ? (
            <p>Nothing here yet. Start with a name and a date.</p>
          ) : (
            <>
              <ul>
                {bag.map((item) => {
                  const made = FINISHES[item.finish] ?? FINISHES[2];
                  const work = ART[item.art as 0 | 1 | 2] ?? ART[0];
                  return (
                    <li key={item.id}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={artSrc(work.key, 480)} alt="" />
                      <div>
                        <b>{item.name}</b>
                        <span>{item.date}</span>
                        <span>
                          {work.name}, {made.label.toLowerCase()}
                          {made.framed &&
                            ` in ${FRAMES[item.frame]?.toLowerCase()}`}
                        </span>
                        {item.keep && <span>With a place in our archive</span>}
                        {item.note && <em>{item.note}</em>}
                        <button
                          type="button"
                          onClick={() =>
                            saveBag(bag.filter((other) => other.id !== item.id))
                          }
                        >
                          Remove
                        </button>
                      </div>
                      <b>${made.price + (item.keep ? KEEP_PRICE : 0)}</b>
                    </li>
                  );
                })}
              </ul>
              <p className="yd-total">
                <span>Total before shipping</span>
                <b>${total}</b>
              </p>
              <button
                type="button"
                className="yd-cta"
                onClick={() => setClosing(true)}
              >
                Check out
              </button>
              {closing && (
                <p role="status">
                  Checkout opens when the shop does. This is a preview, so
                  nothing has been ordered or charged.
                </p>
              )}
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
