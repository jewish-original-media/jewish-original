"use client";

import { useEffect, useRef, useState } from "react";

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
    wide: [29, 44.5, 38, 67.5],
    tall: [15.3, 53, 34, 68.5],
  },
  {
    sample: { name: "Maya", date: "2027-01-03", art: 1, occasion: 0 },
    wide: [40.5, 40, 52.4, 70.5],
    tall: [36, 48.3, 64, 71.8],
  },
  {
    sample: { name: "Talia & Ari", date: "2028-05-14", art: 2, occasion: 3 },
    wide: [55, 44.5, 64, 67.5],
    tall: [66, 53, 84.5, 68.5],
  },
];

const box = ([l, t, r, b]: Spot["wide"]) => ({
  left: `${l}%`,
  top: `${t}%`,
  width: `${r - l}%`,
  height: `${b - t}%`,
});

export function Storefront({
  onEnter,
  bagCount,
  onBag,
}: {
  onEnter: (sample?: Sample) => void;
  bagCount: number;
  onBag: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [shape, setShape] = useState<"wide" | "tall" | null>(null);
  const [playing, setPlaying] = useState(false);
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
    if (!el || !shape) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) void el.play().catch(() => {});
      else el.pause();
    });
    watcher.observe(el);
    return () => watcher.disconnect();
  }, [shape]);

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
    >
      <h1 id="shop-title" className="yd-sr">
        Your Jewish Day, by Jewish Original
      </h1>
      <div
        className="sf-stage"
        style={toward ? { transformOrigin: toward } : undefined}
      >
        <picture>
          <source
            media="(max-aspect-ratio: 4/5)"
            srcSet="/art/day/shop-tall.webp"
          />
          {}
          <img
            src="/art/day/shop-wide.webp"
            alt="A navy New York shopfront on a snowy evening. Three framed prints hang in the lit window beside candles and pomegranates."
            className="sf-shot"
            fetchPriority="high"
          />
        </picture>
        {shape && (
          <video
            key={shape}
            ref={video}
            className={playing ? "sf-shot sf-film is-on" : "sf-shot sf-film"}
            src={`/art/day/shop-${shape}.mp4`}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            aria-hidden="true"
            onPlaying={() => setPlaying(true)}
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
          style={box([71, 40, 81.2, 84])}
          onClick={() => walkIn("76% 55%")}
        >
          <span>Come in</span>
        </button>
      </div>

      <div className="sf-top">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="sf-home">
          Jewish Original
        </a>
        <button type="button" className="yd-bagbtn" onClick={onBag}>
          Bag{bagCount > 0 && ` (${bagCount})`}
        </button>
      </div>

      <div className="sf-foot">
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
      </div>
    </section>
  );
}
