"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import type { TimelineStory } from "@/content/timeline/preview";

import { Arrow } from "./button";

export type TimelinePreviewStory = TimelineStory & { href?: string };

export function TimelinePreview({
  start,
  stories,
}: {
  start: number;
  stories: readonly TimelinePreviewStory[];
}) {
  const [index, setIndex] = useState(start);
  const story = stories[index]!;
  const move = (step: number) =>
    setIndex((index + step + stories.length) % stories.length);

  return (
    <div className="j-timeline">
      <div className="j-timeline__top">
        <div className="j-map">
          <Image
            alt="Map from the Americas to the Middle East"
            height={496}
            src="/art/map.svg"
            unoptimized
            width={1000}
          />
          {stories.map((item, position) => (
            <button
              aria-label={`${item.year}, ${item.place}`}
              aria-pressed={position === index}
              className="j-dot"
              key={item.title}
              onClick={() => setIndex(position)}
              style={{ left: `${item.x}%`, top: `${item.y}%` }}
              type="button"
            >
              <span />
            </button>
          ))}
        </div>
        <div className="j-map-story">
          <div aria-live="polite" className="j-map-story__copy">
            <p className="j-date">{story.date}</p>
            <h3>{story.title}</h3>
            <p className="j-muted">{story.place}</p>
            <p className="j-serif">{story.text}</p>
          </div>
          <div className="j-actions">
            <button
              aria-label="Earlier story"
              className="j-btn j-btn--round"
              onClick={() => move(-1)}
              type="button"
            >
              <Arrow back />
            </button>
            <button
              aria-label="Later story"
              className="j-btn j-btn--round"
              onClick={() => move(1)}
              type="button"
            >
              <Arrow />
            </button>
            {story.href ? <Link href={story.href}>Read the story</Link> : null}
          </div>
        </div>
      </div>
      <div aria-label="Year" className="j-years" role="group">
        {stories.map((item, position) => (
          <button
            aria-pressed={position === index}
            key={item.title}
            onClick={() => setIndex(position)}
            type="button"
          >
            {item.year}
          </button>
        ))}
      </div>
    </div>
  );
}
