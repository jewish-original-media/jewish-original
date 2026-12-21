"use client";

import Link from "next/link";
import { useState } from "react";

import { MONTHS } from "@/lib/history/calendar";

export type YearStory = {
  slug: string;
  title: string;
  year: number;
  month: number;
  day: number;
  topics: readonly string[];
};

const TOPICS = [
  { name: "Israel", label: "Israel" },
  { name: "Resistance", label: "Resistance" },
  { name: "American Jews", label: "American Jews" },
  { name: "Holocaust", label: "Holocaust" },
  { name: "Inquisition", label: "Inquisition" },
  { name: "Jews in Politics", label: "In politics" },
  { name: "Jews in STEM", label: "In science" },
] as const;

const PAGE = 12;

export function YearBrowser({
  month: initialMonth,
  stories,
}: {
  month: number;
  stories: readonly YearStory[];
}) {
  const [month, setMonth] = useState(initialMonth);
  const [topic, setTopic] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);

  const matches = stories.filter((story) =>
    topic ? story.topics.includes(topic) : story.month === month,
  );
  const noun = matches.length === 1 ? "story" : "stories";
  const heading = topic
    ? `${TOPICS.find((item) => item.name === topic)?.label}: ${matches.length} ${noun} across the year`
    : `${matches.length} ${noun} in ${MONTHS[month - 1]}`;

  return (
    <>
      <div aria-label="Month" className="j-months" role="group">
        {MONTHS.map((name, position) => (
          <button
            aria-label={name}
            aria-pressed={!topic && month === position + 1}
            className="j-chip"
            key={name}
            onClick={() => {
              setMonth(position + 1);
              setTopic(null);
              setLimit(PAGE);
            }}
            type="button"
          >
            {name.slice(0, 3)}
          </button>
        ))}
      </div>
      <div aria-label="Topic" className="j-topics" role="group">
        {TOPICS.map((item) => (
          <button
            aria-pressed={topic === item.name}
            className="j-chip"
            key={item.name}
            onClick={() => {
              setTopic(topic === item.name ? null : item.name);
              setLimit(PAGE);
            }}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>
      <form action="/history" className="j-search" id="search" role="search">
        <input
          aria-label="Search the stories"
          name="q"
          placeholder="Search a name or place"
          type="search"
        />
        <button className="j-btn" type="submit">
          Search
        </button>
      </form>
      <p aria-live="polite" className="j-count">
        {heading}
      </p>
      <ul className="j-stories">
        {matches.slice(0, limit).map((story) => (
          <li key={story.slug}>
            <Link
              className="j-story-card"
              href={`/history/${story.slug}`}
              prefetch={false}
            >
              <span className="j-story-card__day">
                {story.day}
                <small>{MONTHS[story.month - 1]!.slice(0, 3)}</small>
              </span>
              <span>
                <span className="j-story-card__year">{story.year}</span>
                <span className="j-story-card__title">{story.title}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {matches.length > limit ? (
        <div className="j-center">
          <button
            className="j-btn"
            onClick={() => setLimit(limit + PAGE * 2)}
            type="button"
          >
            Show more stories
          </button>
        </div>
      ) : null}
    </>
  );
}
