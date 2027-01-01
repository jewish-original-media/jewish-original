"use client";

import { useEffect, useState } from "react";

import { jerusalemNow } from "@/lib/jerusalem";
import { jewishTodayUrl } from "@/lib/site";

import { Button } from "./button";

/** Jewish Today's own sky, showing the real time in Jerusalem. */
export function TodayCard() {
  const [now, setNow] = useState<ReturnType<typeof jerusalemNow> | null>(null);

  useEffect(() => {
    const read = () => setNow(jerusalemNow(new Date()));
    read();
    const timer = setInterval(read, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <article className="j-sky-card" data-sky={now?.sky ?? "night"}>
      <svg
        aria-hidden="true"
        className="j-sky-card__city"
        preserveAspectRatio="xMidYMax slice"
        viewBox="0 440 1600 456"
      >
        <use href="/art/jerusalem.svg#city" />
      </svg>
      <div className="j-sky-card__text">
        <h3 className="j-h3">Jewish Today</h3>
        <div className="j-sky-card__now">
          <p className="j-sky-card__clock">{now?.time ?? "\u00a0"}</p>
          <p className="j-sky-card__date">
            <span className="j-hebrew" dir="rtl" lang="he">
              {now?.hebrew ?? "\u00a0"}
            </span>
            <span>{now ? `${now.english}, now in Jerusalem` : "\u00a0"}</span>
          </p>
        </div>
        <p className="j-copy">
          Being Jewish today, on one page. A story from our history, the news,
          this week’s Torah portion, something good to eat and a song to go with
          it.
        </p>
        <Button gold href={jewishTodayUrl}>
          Open Jewish Today
        </Button>
        <p className="j-small">New. Early preview.</p>
      </div>
    </article>
  );
}
