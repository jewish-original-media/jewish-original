"use client";

import { useEffect, useRef, useState } from "react";

import { siteConfig } from "@/lib/site";

import { type Light, LIGHTS } from "./light";

export type Sample = {
  name: string;
  date: string;
  art: number;
  occasion: number;
};

type Spot = {
  sample: Sample;
  wide: [number, number, number, number];
  tall: [number, number, number, number];
};

// Where each print hangs in the footage: left, top, right, bottom, in percent.
const SPOTS: Spot[] = [
  {
    sample: { name: "Noa", date: "2026-04-11", art: 0, occasion: 0 },
    wide: [30.6, 46.6, 38.6, 67.4],
    tall: [16.8, 53, 33.8, 68],
  },
  {
    sample: { name: "Maya", date: "2027-01-03", art: 1, occasion: 0 },
    wide: [41.6, 41.6, 52.4, 70.4],
    tall: [36.6, 48.4, 63.4, 71.2],
  },
  {
    sample: { name: "Talia & Ari", date: "2028-05-14", art: 2, occasion: 3 },
    wide: [55.4, 46.6, 63.3, 67.4],
    tall: [66.2, 53, 83.2, 68],
  },
];

const box = ([l, t, r, b]: Spot["wide"]) => ({
  left: `${l}%`,
  top: `${t}%`,
  width: `${r - l}%`,
  height: `${b - t}%`,
});

const SCENES: Record<Light, { alt: string; next: string }> = {
  morning: { alt: "early morning sun", next: "See it at midday" },
  day: { alt: "bright midday sun", next: "See it at dusk" },
  dusk: { alt: "violet dusk, with the lamps lit", next: "See it at night" },
  night: { alt: "night, lit by lanterns", next: "See it in the morning" },
};

export function Storefront({
  light,
  onLight,
  onEnter,
  bagCount,
  onBag,
}: {
  light: Light | null;
  onLight: (light: Light) => void;
  onEnter: (sample?: Sample) => void;
  bagCount: number;
  onBag: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [shape, setShape] = useState<"wide" | "tall" | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const film = shape && light ? `${light}-${shape}` : null;
  const lit = LIGHTS.filter((option) => option === light);
  const [toward, setToward] = useState<string | null>(null);

  useEffect(() => {
    const portrait = window.matchMedia("(max-aspect-ratio: 4/5)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pick = () =>
      setShape(calm.matches ? null : portrait.matches ? "tall" : "wide");
    pick();
    portrait.addEventListener("change", pick);
    calm.addEventListener("change", pick);
    return () => {
      portrait.removeEventListener("change", pick);
      calm.removeEventListener("change", pick);
    };
  }, []);

  // Rest the footage when the window is out of sight.
  useEffect(() => {
    const el = video.current;
    if (!el || !film) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void el.play().catch(() => {});
      else el.pause();
    });
    watcher.observe(el);
    return () => watcher.disconnect();
  }, [film]);

  function walkIn(origin: string, sample?: Sample) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onEnter(sample);
      return;
    }
    setToward(origin);
    setTimeout(() => {
      onEnter(sample);
      setTimeout(() => setToward(null), 400);
    }, 950);
  }

  return (
    <section
      className={toward ? "sf sf--in" : "sf"}
      aria-labelledby="shop-title"
      data-light={light ?? undefined}
    >
      <h1 id="shop-title" className="yd-sr">
        Your Jewish Day, by Jewish Original
      </h1>
      <div
        className="sf-stage"
        style={toward ? { transformOrigin: toward } : undefined}
      >
        {lit.map((option) => (
          <picture key={option}>
            <source
              media="(max-aspect-ratio: 4/5)"
              srcSet={`/art/day/shop-${option}-tall.webp`}
            />
            {}
            <img
              src={`/art/day/shop-${option}-wide.webp`}
              alt={`A gallery in a Jerusalem market lane, in ${SCENES[option].alt}. Three framed prints hang in an arched window between a spice stall and a wall of bougainvillea.`}
              className="sf-shot sf-still"
              fetchPriority="high"
            />
          </picture>
        ))}
        {film && (
          <video
            key={film}
            ref={video}
            className={
              playing === film ? "sf-shot sf-film is-on" : "sf-shot sf-film"
            }
            src={`/art/day/shop-${film}.mp4`}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            aria-hidden="true"
            onPlaying={() => setPlaying(film)}
          />
        )}
        {SPOTS.map(({ sample, wide, tall }) =>
          [wide, tall].map((area, i) => (
            <button
              type="button"
              key={`${sample.name}-${i}`}
              className={i ? "sf-spot sf-spot--tall" : "sf-spot sf-spot--wide"}
              style={box(area)}
              onClick={() =>
                walkIn(
                  `${(area[0] + area[2]) / 2}% ${(area[1] + area[3]) / 2}%`,
                  sample,
                )
              }
            >
              <span>Make one like {sample.name}’s</span>
            </button>
          )),
        )}
        <button
          type="button"
          className="sf-spot sf-spot--wide sf-spot--door"
          style={box([70.6, 27, 81.2, 84])}
          onClick={() => walkIn("76% 55%")}
        >
          <span>Come in</span>
        </button>
      </div>

      <div className="sf-top">
        <a href={siteConfig.url} className="yd-bagbtn sf-home">
          Jewish Original
        </a>
        <button type="button" className="yd-bagbtn" onClick={onBag}>
          Bag{bagCount > 0 && ` (${bagCount})`}
        </button>
      </div>

      <div className="sf-foot">
        <span className="sf-soon">Early preview. Not taking orders yet.</span>
        <p>
          Give them the day they were born, stood under the chuppah or read from
          the Torah.
        </p>
        <button
          type="button"
          className="yd-cta"
          onClick={() => walkIn("47% 55%")}
        >
          Come in
        </button>
        {light && (
          <button
            type="button"
            className="sf-light"
            onClick={() =>
              onLight(LIGHTS[(LIGHTS.indexOf(light) + 1) % 4] ?? "morning")
            }
          >
            {SCENES[light].next}
          </button>
        )}
      </div>
    </section>
  );
}
