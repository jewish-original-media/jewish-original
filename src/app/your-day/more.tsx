"use client";

import { ART, artSrc } from "./print";

const STEPS = [
  {
    title: "Tell us the day",
    text: "A birth, a bat mitzvah, a wedding. We work out the Hebrew date and the Torah portion of that week.",
  },
  {
    title: "Meet its story",
    text: "Every story comes from On This Day in Jewish History, our own archive. If your day has more than one, you choose.",
  },
  {
    title: "Hang it or give it",
    text: "Download it, or have it printed or framed. Add a note if it is going to someone you love.",
  },
];

const QUESTIONS = [
  {
    q: "Why do you ask about sunset?",
    a: "The Jewish day begins in the evening. A baby born on Tuesday night was born on Wednesday’s Hebrew date.",
  },
  {
    q: "What if something sad happened on that day?",
    a: "Our history has hard days in it. We never put one on a print for you. You can choose it, pick another story, or leave the story off.",
  },
  {
    q: "What if you have no story for my day?",
    a: "We are still writing them. Until yours is ready, the print carries the date and the Torah portion.",
  },
];

export function More({ onMake }: { onMake: (art: number) => void }) {
  return (
    <>
      <section className="mo mo-how" aria-labelledby="how">
        <h2 id="how">How it works</h2>
        <ol>
          {STEPS.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mo-art" aria-labelledby="art">
        <header className="mo">
          <h2 id="art">Cut from paper, lit from behind</h2>
          <p className="yd-sub">
            Jewish families have cut paper into prayers for centuries. These
            three pieces carry that on.
          </p>
        </header>
        {ART.map((piece, i) => (
          <figure key={piece.key}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={artSrc(piece.key)}
              alt=""
              width={1440}
              height={1800}
              loading="lazy"
            />
            <figcaption>
              <h3>{piece.name}</h3>
              <p lang="he" dir="rtl" className="mo-verse">
                {piece.verse}
              </p>
              <p className="yd-sub">
                {piece.english}. {piece.source}
              </p>
              <p>{piece.about}</p>
              <button
                type="button"
                className="yd-cta"
                onClick={() => onMake(i)}
              >
                Make one
              </button>
            </figcaption>
          </figure>
        ))}
      </section>

      <section className="mo mo-ask" aria-labelledby="ask">
        <h2 id="ask">Good questions</h2>
        <dl>
          {QUESTIONS.map((item) => (
            <div key={item.q}>
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="mo-end">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/jom-logo-reversed.png"
          alt="Jewish Original Media"
          width={966}
          height={743}
          loading="lazy"
        />
        <p>Early preview. Prices are samples and nothing is for sale yet.</p>
      </footer>
    </>
  );
}
