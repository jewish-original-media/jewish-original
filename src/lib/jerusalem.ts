const MINUTE = 60_000;
const DAY = 86_400_000;

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Jerusalem",
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
});

function partsOf(format: Intl.DateTimeFormat, date: Date | number) {
  return Object.fromEntries(
    format.formatToParts(date).map((part) => [part.type, part.value]),
  );
}

/** Sunrise and sunset in Jerusalem, as times, for a civil day given in UTC. */
function sunOf(day: number) {
  const rad = Math.PI / 180;
  const n = (day - Date.UTC(new Date(day).getUTCFullYear(), 0, 0)) / DAY;
  const tilt = -23.44 * rad * Math.cos(((2 * Math.PI) / 365) * (n + 10));
  const b = (2 * Math.PI * (n - 81)) / 364;
  const drift = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const lat = 31.78 * rad;
  const half =
    (Math.acos(
      (Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(tilt)) /
        (Math.cos(lat) * Math.cos(tilt)),
    ) /
      rad) *
    4;
  const noon = 720 - 4 * 35.22 - drift;
  return {
    rise: day + (noon - half) * MINUTE,
    set: day + (noon + half) * MINUTE,
  };
}

const LETTERS = [
  [400, "ת"],
  [300, "ש"],
  [200, "ר"],
  [100, "ק"],
  [90, "צ"],
  [80, "פ"],
  [70, "ע"],
  [60, "ס"],
  [50, "נ"],
  [40, "מ"],
  [30, "ל"],
  [20, "כ"],
  [10, "י"],
  [9, "ט"],
  [8, "ח"],
  [7, "ז"],
  [6, "ו"],
  [5, "ה"],
  [4, "ד"],
  [3, "ג"],
  [2, "ב"],
  [1, "א"],
] as const;

function inLetters(value: number) {
  let rest = value;
  let text = "";
  for (const [worth, letter] of LETTERS) {
    while (rest >= worth) {
      if (rest === 15 || rest === 16) {
        text += rest === 15 ? "טו" : "טז";
        rest = 0;
        break;
      }
      text += letter;
      rest -= worth;
    }
  }
  return text.length > 1
    ? `${text.slice(0, -1)}״${text.slice(-1)}`
    : `${text}׳`;
}

const hebrewDate = (language: string) =>
  new Intl.DateTimeFormat(`${language}-u-ca-hebrew-nu-latn`, {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** The Hebrew date that a civil day falls on until sunset. */
export function hebrewDateOf(year: number, month: number, day: number) {
  const noon = Date.UTC(year, month - 1, day, 12);
  const english = partsOf(hebrewDate("en"), noon);
  const hebrew = partsOf(hebrewDate("he"), noon);
  return {
    hebrew: `${inLetters(Number(hebrew.day))} ${hebrew.month} ${inLetters(Number(hebrew.year) % 1000)}`,
    english: `${english.day} ${english.month} ${english.year}`,
  };
}

export type JerusalemSky = "night" | "sunrise" | "day" | "sunset";

/** The time, the Hebrew date and the sky in Jerusalem, as Jewish Today shows them. */
export function jerusalemNow(now: Date) {
  const time = now.getTime();
  const at = partsOf(clock, now);
  const civil = Date.UTC(Number(at.year), Number(at.month) - 1, Number(at.day));
  const { rise, set } = sunOf(civil);
  // A Jewish day begins at sunset.
  const day = (time >= set ? civil + DAY : civil) + DAY / 2;
  const english = partsOf(hebrewDate("en"), day);
  const hebrew = partsOf(hebrewDate("he"), day);

  let sky: JerusalemSky = "night";
  if (time >= rise - 40 * MINUTE && time < rise + 50 * MINUTE) sky = "sunrise";
  else if (time >= rise && time < set - 60 * MINUTE) sky = "day";
  else if (time >= rise && time < set + 30 * MINUTE) sky = "sunset";

  return {
    time: `${at.hour?.padStart(2, "0")}:${at.minute?.padStart(2, "0")}`,
    hebrew: `${inLetters(Number(hebrew.day))} ${hebrew.month} ${inLetters(Number(hebrew.year) % 1000)}`,
    english: `${english.day} ${english.month} ${english.year}`,
    sky,
  };
}
