"use client";

import { useEffect, useState } from "react";

import { describe, Print } from "./print";

export type Sample = { name: string; date: string; art: number };

const SAMPLES: Sample[] = [
  { name: "Noa", date: "2026-04-11", art: 0 },
  { name: "Maya", date: "2027-08-03", art: 1 },
  { name: "Talia & Ari", date: "2028-05-14", art: 2 },
];

// Fixed positions so the server and the browser draw the same snow.
const FLAKES = Array.from({ length: 46 }, (_, i) => ({
  left: `${(i * 37.7) % 100}%`,
  size: `${2 + ((i * 7) % 4)}px`,
  duration: `${9 + ((i * 13) % 11)}s`,
  delay: `-${(i * 29) % 19}s`,
}));

function Candle() {
  return (
    <span className="sf-candle">
      <span className="sf-flame" />
      <span className="sf-wax" />
      <span className="sf-stick" />
    </span>
  );
}

export function Storefront({ onEnter }: { onEnter: (s?: Sample) => void }) {
  const [front, setFront] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (held || calm.matches) return;
    const timer = setInterval(() => setFront((n) => (n + 1) % 3), 5000);
    return () => clearInterval(timer);
  }, [held]);

  // Left, middle, right: the middle print changes, its neighbours follow.
  const order = [(front + 2) % 3, front, (front + 1) % 3];

  return (
    <section className="sf" aria-label="Our shop window">
      <header className="sf-sign">
        <p className="sf-city">Jerusalem · New York</p>
        <h1>Your Jewish Day</h1>
        <p className="sf-by">by Jewish Original</p>
      </header>
      <div className="sf-awning" aria-hidden="true" />

      <div className="sf-front">
        <div
          className="sf-window"
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
        >
          <p className="sf-gilt">Every date holds a Jewish story</p>
          <div className="sf-display">
            {order.map((n, place) => {
              const sample = SAMPLES[n] ?? SAMPLES[0]!;
              return (
                <button
                  type="button"
                  key={place}
                  className={`sf-hang sf-hang--${place}`}
                  onClick={() => onEnter(sample)}
                  aria-label={`Come in and start from the print for ${sample.name}`}
                >
                  <span className="sf-lamp" aria-hidden="true" />
                  <span className="sf-frame" key={sample.name}>
                    <Print
                      art={sample.art}
                      name={sample.name}
                      info={describe(sample.date, false)}
                    />
                  </span>
                </button>
              );
            })}
          </div>
          <div className="sf-ledge" aria-hidden="true">
            <span className="sf-pair">
              <Candle />
              <Candle />
            </span>
            <span className="sf-card">Made for one person, on one day.</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/pomegranate.png" alt="" className="sf-pom" />
          </div>
          <div className="sf-glass" aria-hidden="true">
            <span className="sf-sheen" />
            <span className="sf-cab" />
            <span className="sf-cab sf-cab--white" />
          </div>
        </div>

        <button type="button" className="sf-door" onClick={() => onEnter()}>
          <span className="sf-mezuzah" aria-hidden="true">
            ש
          </span>
          <span className="sf-pane" aria-hidden="true" />
          <span className="sf-open">
            <b lang="he">ברוכים הבאים</b>
            Come in
          </span>
          <span className="sf-knob" aria-hidden="true" />
        </button>
      </div>

      <div className="sf-walk" aria-hidden="true" />
      <div className="sf-snow" aria-hidden="true">
        {FLAKES.map((flake, i) => (
          <i
            key={i}
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              animationDuration: flake.duration,
              animationDelay: flake.delay,
            }}
          />
        ))}
      </div>
    </section>
  );
}
