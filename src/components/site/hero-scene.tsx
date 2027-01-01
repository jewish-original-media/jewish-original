"use client";

import Image from "next/image";
import { type CSSProperties, useState } from "react";

// The poster is 2000 x 1120 units. Each moving piece is cut from the printed
// art and sits exactly where it was, so with motion off it is the same picture.
// Boxes are [left, top, width, height] in percent of the poster.
type Box = readonly [number, number, number, number];
const SAILS: Box = [31.1429, 47.5765, 16.9286, 30.2296];
const CYPRESS: Box = [34.3571, 73.2143, 1.8929, 11.8622];

// Swifts drift over the city and back, staying upright. across and up are how
// far each one wanders in poster units, and the two uneven timings (seconds)
// bend its path into loops that never quite repeat.
const SWIFTS = [
  {
    box: [54.3929, 24.8724, 2.8571, 3.5077],
    tilt: -22,
    across: 300,
    up: -120,
    x: 17,
    y: 11,
  },
  {
    box: [57.8214, 22.1301, 2.3214, 2.4872],
    tilt: -14,
    across: 260,
    up: 60,
    x: 15,
    y: 9,
  },
  {
    box: [51.8571, 29.5918, 1.9286, 2.6148],
    tilt: -30,
    across: 330,
    up: -170,
    x: 21,
    y: 13,
  },
  {
    box: [61.0714, 27.4872, 1.8929, 1.7857],
    tilt: -8,
    across: -230,
    up: -110,
    x: 14,
    y: 10,
  },
  {
    box: [49.5714, 22.1301, 1.6429, 2.2959],
    tilt: -26,
    across: 280,
    up: -90,
    x: 19,
    y: 12,
  },
] as const;

const place = ([left, top, width, height]: Box): CSSProperties => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
});

const swiftStyle = (swift: (typeof SWIFTS)[number]) =>
  ({
    ...place(swift.box),
    "--across": `${((swift.across / (swift.box[2] * 20)) * 100).toFixed(1)}%`,
    "--up": `${((swift.up / (swift.box[3] * 11.2)) * 100).toFixed(1)}%`,
    "--x-time": `${swift.x}s`,
    "--y-time": `${swift.y}s`,
    "--flap": `${(1.6 + swift.y / 8).toFixed(2)}s`,
    "--tilt": `${swift.tilt}deg`,
  }) as CSSProperties;

// The places on the road to Jerusalem, in poster units.
const PLACES = [
  ["Cochin", 64, 786],
  ["Gondar", 160, 782],
  ["Fez", 262, 768],
  ["Venice", 372, 712],
  ["Poland", 474, 722],
  ["New York", 572, 714],
] as const;
const ROAD =
  "M56,932C95,948 120,915 158,908S225,900 262,896S335,896 368,893S440,900 474,900S535,904 561,912C620,928 660,958 730,962S820,950 870,954S930,960 960,957C1060,945 1180,944 1290,938";
const GLINTS = [
  [300, 56],
  [480, 92],
  [1010, 86],
  [1240, 40],
  [1560, 60],
  [1888, 168],
] as const;

const at = (x: number, y: number): CSSProperties => ({
  left: `${x / 20}%`,
  top: `${y / 11.2}%`,
});

export function HeroScene() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="j-hero__art" data-paused={paused}>
      <div className="j-scene">
        <Image
          alt="Poster illustration of Jerusalem at sunrise: the Montefiore windmill, the Hurva Synagogue behind the old city wall, the Tower of David and the Chords Bridge, with a hoopoe on a pomegranate branch. A road runs to the city from Cochin, Gondar, Fez, Venice, a wooden synagogue in Poland and New York, and each ray of the sun carries a pattern from a different Jewish community"
          fill
          priority
          sizes="(max-width: 820px) 179vw, 100vw"
          src="/art/hero/road.jpg"
        />
        <span className="j-light">
          <span />
        </span>
        {GLINTS.map(([x, y], index) => (
          <span
            className="j-glint"
            key={x}
            style={{ ...at(x, y), animationDelay: `${index * -1.7}s` }}
          />
        ))}
        <svg aria-hidden="true" className="j-road" viewBox="0 0 2000 1120">
          <path className="j-road__edge" d={ROAD} />
          <path className="j-road__steps" d={ROAD} />
        </svg>
        {PLACES.map(([name, x, y]) => (
          <span
            aria-hidden="true"
            className="j-place"
            key={name}
            style={at(x, y)}
          >
            <span>{name}</span>
          </span>
        ))}
        {SWIFTS.map((swift, index) => (
          <span className="j-swift" key={swift.x} style={swiftStyle(swift)}>
            <span>
              <Image
                alt=""
                fill
                loading="eager"
                src={`/art/hero/bird${index}.webp`}
                unoptimized
              />
            </span>
          </span>
        ))}
        <span className="j-sails" style={place(SAILS)}>
          <Image
            alt=""
            fill
            loading="eager"
            src="/art/hero/sails.webp"
            unoptimized
          />
        </span>
        <span style={place(CYPRESS)}>
          <Image
            alt=""
            fill
            loading="eager"
            src="/art/hero/cypress.webp"
            unoptimized
          />
        </span>
      </div>
      <button
        aria-label={paused ? "Play the animation" : "Pause the animation"}
        className="j-motion"
        onClick={() => setPaused(!paused)}
        type="button"
      >
        <svg aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
          <path
            d={
              paused
                ? "M8 5.5v13l11-6.5z"
                : "M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z"
            }
          />
        </svg>
      </button>
    </div>
  );
}
