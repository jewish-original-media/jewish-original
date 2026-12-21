"use client";

import Image from "next/image";
import { type CSSProperties, useState } from "react";

// The poster is 2000 x 1120 units. Each moving piece is cut from the printed
// art and sits exactly where it was, so with motion off it is the same picture.
// Boxes are [left, top, width, height] in percent of the poster.
type Box = readonly [number, number, number, number];
const SAILS: Box = [31.1429, 47.5765, 16.9286, 30.2296];
const CYPRESS: Box = [34.3571, 73.2143, 1.8929, 11.8622];

// Swifts circle over the city. tilt is the way each bird was drawn facing,
// radius is its circle in poster units, lap is seconds per circle.
const SWIFTS = [
  { box: [54.3929, 24.8724, 2.8571, 3.5077], tilt: -22, radius: 230, lap: 26 },
  { box: [57.8214, 22.1301, 2.3214, 2.4872], tilt: -14, radius: 150, lap: 19 },
  { box: [51.8571, 29.5918, 1.9286, 2.6148], tilt: -30, radius: 210, lap: 31 },
  { box: [61.0714, 27.4872, 1.8929, 1.7857], tilt: -8, radius: 120, lap: 17 },
  { box: [49.5714, 22.1301, 1.6429, 2.2959], tilt: -26, radius: 170, lap: 23 },
] as const;

const place = ([left, top, width, height]: Box): CSSProperties => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
});

function swiftStyle({ box, tilt, radius, lap }: (typeof SWIFTS)[number]) {
  // The circle's center is to the bird's right, so it always flies forward.
  const angle = (tilt * Math.PI) / 180;
  const x = ((radius * Math.cos(angle)) / (box[2] * 20)) * 100;
  const y = ((radius * Math.sin(angle)) / (box[3] * 11.2)) * 100;
  return {
    ...place(box),
    transformOrigin: `${(50 + x).toFixed(2)}% ${(50 + y).toFixed(2)}%`,
    animationDuration: `${lap}s`,
    "--tilt": `${tilt}deg`,
    "--flap": `${(2.4 + lap / 20).toFixed(2)}s`,
  } as CSSProperties;
}

export function HeroScene() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="j-hero__art" data-paused={paused}>
      <div className="j-scene">
        <Image
          alt="Poster illustration of Jerusalem at sunrise: the Montefiore windmill, the Hurva Synagogue behind the old city wall, the Tower of David and the Chords Bridge, with a hoopoe on a pomegranate branch"
          fill
          priority
          sizes="(max-width: 820px) 179vw, 100vw"
          src="/art/hero/still.jpg"
        />
        {SWIFTS.map((swift, index) => (
          <span
            className="j-swift"
            key={swift.radius}
            style={swiftStyle(swift)}
          >
            <Image
              alt=""
              fill
              loading="eager"
              src={`/art/hero/bird${index}.webp`}
              unoptimized
            />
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
