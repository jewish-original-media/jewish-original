"use client";

import Link from "next/link";
import { type PointerEvent, useMemo, useRef, useState } from "react";

import { MONTHS } from "@/lib/history/calendar";
import {
  dateOfDay,
  dayAt,
  dayOfYear,
  DAYS,
  daysInMonth,
  MONTH_SPOTS,
  nearestDay,
  spoke,
} from "@/lib/history/year-wheel";
import { siteConfig, yourDayUrl } from "@/lib/site";

import { Arrow, Button } from "./button";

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

const two = (value: number) => String(value).padStart(2, "0");

export function YearBrowser({
  today,
  stories,
}: {
  today: { year: number; month: number; day: number };
  stories: readonly YearStory[];
}) {
  const [picked, setPicked] = useState(dayOfYear(today.month, today.day));
  const [topic, setTopic] = useState<string | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const turning = useRef(false);

  const byDay = useMemo(() => {
    const days = new Map<number, YearStory[]>();
    for (const story of stories) {
      const key = dayOfYear(story.month, story.day);
      days.set(key, [...(days.get(key) ?? []), story]);
    }
    return days;
  }, [stories]);
  const storyDays = useMemo(
    () => [...byDay.keys()].sort((a, b) => a - b),
    [byDay],
  );

  const { month, day } = dateOfDay(picked);
  const onDay = byDay.get(picked) ?? [];
  const nearest = nearestDay(picked, storyDays);

  function pick(next: number) {
    setPicked(next);
    setTopic(null);
    setLimit(PAGE);
  }
  function step(way: 1 | -1) {
    if (storyDays.length === 0) return;
    const next =
      way === 1
        ? (storyDays.find((item) => item > picked) ?? storyDays[0]!)
        : (storyDays.findLast((item) => item < picked) ?? storyDays.at(-1)!);
    pick(next);
  }
  function turn(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    const near = dayAt(x, y);
    // A finger is wider than a day, so lean toward a gold line close by.
    const gold = nearestDay(near, storyDays);
    const close = gold !== undefined && Math.abs(gold - near) <= 1;
    pick(close ? gold : near);
  }

  const matches = stories.filter((story) =>
    topic ? story.topics.includes(topic) : story.month === month,
  );
  const noun = matches.length === 1 ? "story" : "stories";
  const heading = topic
    ? `${TOPICS.find((item) => item.name === topic)?.label}: ${matches.length} ${noun} across the year`
    : `${matches.length} ${noun} in ${MONTHS[month - 1]}`;

  return (
    <>
      <div className="j-finder">
        <div className="j-wheel j-wheel--turn">
          <svg
            aria-hidden="true"
            onPointerCancel={() => (turning.current = false)}
            onPointerDown={(event) => {
              turning.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              turn(event);
            }}
            onPointerMove={(event) => {
              if (turning.current) turn(event);
            }}
            onPointerUp={() => (turning.current = false)}
            viewBox="0 0 600 600"
          >
            <circle className="j-wheel__rim" cx="300" cy="300" r="219" />
            <path
              className="j-wheel__empty"
              d={Array.from({ length: DAYS }, (_, index) => index)
                .filter((index) => !byDay.has(index))
                .map((index) => spoke(index, 212, 224))
                .join("")}
            />
            <path
              className="j-wheel__story"
              d={storyDays
                .map((index) =>
                  spoke(
                    index,
                    206,
                    232 + Math.min(byDay.get(index)!.length, 3) * 9,
                  ),
                )
                .join("")}
            />
            <path className="j-wheel__picked" d={spoke(picked, 176, 270)} />
            {MONTH_SPOTS.map(({ name, x, y }, index) => (
              <text
                className={index + 1 === month ? "is-on" : undefined}
                key={name}
                x={x}
                y={y}
              >
                {name.slice(0, 3)}
              </text>
            ))}
          </svg>
          <p aria-hidden="true" className="j-wheel__date">
            <strong>{day}</strong>
            {MONTHS[month - 1]}
          </p>
        </div>

        <div className="j-finder__side">
          <div className="j-finder__pick">
            <label>
              Month
              <select
                onChange={(event) => {
                  const next = Number(event.target.value);
                  pick(dayOfYear(next, Math.min(day, daysInMonth(next))));
                }}
                value={month}
              >
                {MONTHS.map((name, index) => (
                  <option key={name} value={index + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Day
              <select
                onChange={(event) =>
                  pick(dayOfYear(month, Number(event.target.value)))
                }
                value={day}
              >
                {Array.from({ length: daysInMonth(month) }, (_, index) => (
                  <option key={index} value={index + 1}>
                    {index + 1}
                  </option>
                ))}
              </select>
            </label>
            <span className="j-finder__steps">
              <button
                aria-label="Earlier day with a story"
                className="j-btn j-btn--round"
                onClick={() => step(-1)}
                type="button"
              >
                <Arrow back />
              </button>
              <button
                aria-label="Later day with a story"
                className="j-btn j-btn--round"
                onClick={() => step(1)}
                type="button"
              >
                <Arrow />
              </button>
            </span>
          </div>

          <div aria-live="polite" className="j-finder__found">
            {onDay.length > 0 ? (
              <ul>
                {onDay.map((story) => (
                  <li key={story.slug}>
                    <Link href={`/history/${story.slug}`} prefetch={false}>
                      <span className="j-story-card__year">
                        {MONTHS[month - 1]} {day}, {story.year}
                      </span>
                      <span className="j-finder__title">{story.title}</span>
                      <span className="j-finder__read">
                        Read the story <Arrow />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <p className="j-finder__title">
                  {MONTHS[month - 1]} {day} is still waiting for its story.
                </p>
                <p>
                  Know one from that day?{" "}
                  <a
                    href={`mailto:${siteConfig.email}?subject=${encodeURIComponent(`A story for ${MONTHS[month - 1]} ${day}`)}`}
                  >
                    Send it to us
                  </a>
                  {nearest === undefined ? (
                    "."
                  ) : (
                    <>
                      , or{" "}
                      <button
                        className="j-link"
                        onClick={() => pick(nearest)}
                        type="button"
                      >
                        go to {MONTHS[dateOfDay(nearest).month - 1]}{" "}
                        {dateOfDay(nearest).day}
                      </button>
                      .
                    </>
                  )}
                </p>
              </>
            )}
          </div>

          <div className="j-finder__gift">
            <p>
              Is {MONTHS[month - 1]} {day} someone’s day? Make it into art for
              their wall.
            </p>
            <Button
              gold
              href={`${yourDayUrl}/?date=${month === 2 && day === 29 ? 2024 : today.year}-${two(month)}-${two(day)}#make`}
            >
              Your Jewish Day
            </Button>
          </div>
        </div>
      </div>

      <div aria-label="Month" className="j-months" role="group">
        {MONTHS.map((name, position) => (
          <button
            aria-label={name}
            aria-pressed={!topic && month === position + 1}
            className="j-chip"
            key={name}
            onClick={() => {
              const first = storyDays.find(
                (item) => dateOfDay(item).month === position + 1,
              );
              pick(first ?? dayOfYear(position + 1, 1));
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
                <small>{MONTHS[story.month - 1]!.slice(0, 3)}</small>
                {story.day}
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
