"use client";

import { useEffect, useRef, useState } from "react";

import { type Light, lightAt, momentOf } from "@/app/your-day/light";
import { yourDayUrl } from "@/lib/site";

import { Button } from "./button";

/** The Your Jewish Day shop window, in the visitor's own light. */
export function ShopCard() {
  const [light, setLight] = useState<Light>("dusk");
  const [film, setFilm] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const view = useRef<HTMLAnchorElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = view.current;
    if (!element) return;
    const now = lightAt(momentOf(new Date()));

    setLight(now);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // The film is only fetched once the window is on screen.
    const shape = window.matchMedia("(max-width: 820px)").matches
      ? "tall"
      : "wide";
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setFilm(`/art/day/shop-${now}-${shape}.mp4`);
          video.current?.play().catch(() => {});
        } else {
          video.current?.pause();
        }
      },
      { threshold: 0.25 },
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  return (
    <article className="j-shop">
      <a
        aria-hidden="true"
        className="j-shop__view"
        href={yourDayUrl}
        ref={view}
        tabIndex={-1}
      >
        <picture>
          <source
            media="(max-width: 820px)"
            srcSet={`/art/day/shop-${light}-tall.webp`}
          />
          {}
          <img alt="" loading="lazy" src={`/art/day/shop-${light}-wide.webp`} />
        </picture>
        {film && (
          <video
            autoPlay
            className={playing ? "is-on" : undefined}
            loop
            muted
            onPlaying={() => setPlaying(true)}
            playsInline
            ref={video}
            src={film}
          />
        )}
      </a>
      <div className="j-shop__label">
        <h3 className="j-h3">Your Jewish Day</h3>
        <p className="j-copy">
          Give them the day they were born, stood under the chuppah or read from
          the Torah, as a print for the wall. It carries their Hebrew date,
          their Torah portion and a story from our history.
        </p>
        <div className="j-shop__go">
          <Button href={yourDayUrl}>Visit the shop</Button>
          <p className="j-small">New. Early preview, not taking orders yet.</p>
        </div>
      </div>
    </article>
  );
}
