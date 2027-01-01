import Image from "next/image";
import type { ReactNode } from "react";

import { products } from "@/lib/site";

// Door shapes from around the Jewish world, drawn in a 1 x 1 box.
const SHAPES = {
  round: "M0,1V.36A.5,.36 0 0 1 1,.36V1Z",
  horseshoe:
    "M.06,1V.5C-.03,.42 -.01,.3 .03,.24C.13,.08 .3,0 .5,0S.87,.08 .97,.24C1.01,.3 1.03,.42 .94,.5V1Z",
  pointed: "M0,1V.42C0,.24 .24,.1 .5,0C.76,.1 1,.24 1,.42V1Z",
  ogee: "M0,1V.4C.02,.2 .36,.24 .5,0C.64,.24 .98,.2 1,.4V1Z",
  scalloped:
    "M0,1V.44C0,.36 .05,.31 .11,.3C.1,.2 .18,.13 .27,.14C.3,.05 .4,0 .5,0S.7,.05 .73,.14C.82,.13 .9,.2 .89,.3C.95,.31 1,.36 1,.44V1Z",
  stepped:
    "M0,1V.3H.1V.2H.22V.11H.35V.05H.42V0H.58V.05H.65V.11H.78V.2H.9V.3H1V1Z",
} as const;

const VIEWS: Record<
  (typeof products)[number]["id"],
  { shape: keyof typeof SHAPES; view: ReactNode }
> = {
  "jewish-today": {
    shape: "round",
    view: (
      <span className="j-door__sky">
        <svg preserveAspectRatio="xMidYMax slice" viewBox="560 420 480 476">
          <use href="/art/jerusalem.svg#city" />
        </svg>
      </span>
    ),
  },
  "your-day": {
    shape: "horseshoe",
    view: (
      <Image
        alt=""
        fill
        sizes="(max-width: 820px) 45vw, 16vw"
        src="/art/day/morocco-1440.webp"
      />
    ),
  },
  "on-this-day": {
    shape: "ogee",
    view: (
      <span className="j-door__lion">
        <Image
          alt=""
          fill
          sizes="(max-width: 820px) 40vw, 14vw"
          src="/brand/otd-lion.png"
        />
      </span>
    ),
  },
  timeline: {
    shape: "pointed",
    view: (
      <span className="j-door__map">
        <svg preserveAspectRatio="xMidYMid slice" viewBox="0 0 200 300">
          <path d="M24,228C58,150 92,196 104,132S150,92 172,58" />
          <circle cx="24" cy="228" r="7" />
          <circle cx="104" cy="132" r="7" />
          <circle className="is-here" cx="172" cy="58" r="12" />
        </svg>
      </span>
    ),
  },
  kesher: {
    shape: "scalloped",
    view: (
      <span className="j-door__tiles" dir="rtl" lang="he">
        {["ק", "ש", "ר", "א", "ב", "ג", "ח", "י", "ל"].map((letter) => (
          <span key={letter}>{letter}</span>
        ))}
      </span>
    ),
  },
  podcast: {
    shape: "stepped",
    view: (
      <Image
        alt=""
        fill
        sizes="(max-width: 820px) 45vw, 16vw"
        src="/media/founder/meyer-isaac-street.webp"
        style={{ objectPosition: "52% 100%" }}
      />
    ),
  },
};

export function Doors({
  title = "Where to first?",
  children = (
    <>
      Six doors into one story.
      <br />
      Every one of them is open.
    </>
  ),
}: {
  title?: string;
  children?: ReactNode;
}) {
  return (
    <section className="j-doors" id="doors">
      <svg aria-hidden="true" height="0" width="0">
        {Object.entries(SHAPES).map(([name, shape]) => (
          <clipPath
            clipPathUnits="objectBoundingBox"
            id={`door-${name}`}
            key={name}
          >
            <path d={shape} />
          </clipPath>
        ))}
      </svg>
      <div className="j-row">
        <h2 className="j-h2">{title}</h2>
        <p className="j-italic">{children}</p>
      </div>
      <ul className="j-doors__row">
        {products.map(({ id, name, line, href, isNew }) => {
          const { shape, view } = VIEWS[id];
          const clipPath = `url(#door-${shape})`;
          return (
            <li key={id}>
              <a className="j-door" href={href}>
                <span aria-hidden="true" className="j-door__frame">
                  <span className="j-door__stone" style={{ clipPath }} />
                  <span className="j-door__view" style={{ clipPath }}>
                    {view}
                  </span>
                </span>
                <span className="j-door__name">
                  {name}
                  {isNew ? <span className="j-new">New</span> : null}
                </span>
                <span className="j-door__line">{line}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
