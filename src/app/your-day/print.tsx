import { HDate, Locale, Sedra } from "@hebcal/core";

export const ART = [
  {
    key: "jerusalem",
    name: "Jerusalem",
    verse: "אם אשכחך ירושלים",
    english: "If I forget you, Jerusalem",
    source: "Psalm 137",
    about:
      "The Old City at sunrise. The walls, the dome of the Hurva synagogue and the Montefiore windmill, under a branch heavy with pomegranates.",
  },
  {
    key: "morocco",
    name: "Morocco",
    verse: "ברוך אתה בבאך",
    english: "Blessed are you when you come in",
    source: "Deuteronomy 28",
    about:
      "A doorway of carved arches and star tilework, with orange trees on the step and a hamsa to watch over the house.",
  },
  {
    key: "poland",
    name: "Poland",
    verse: "עץ חיים היא",
    english: "She is a tree of life",
    source: "Proverbs 3",
    about:
      "The Tree of Life, the way Jewish families in Poland cut it from folded paper. Two lions, a crown, and birds in the branches.",
  },
] as const;

export const artSrc = (key: string, size: 480 | 1440 = 1440) =>
  `/art/day/${key}-${size}.webp`;

export const LANGUAGES = ["English", "עברית", "Both"];

export function describe(value: string, afterSunset: boolean) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || year < 1600 || !month || !day) return null;

  // The Jewish day begins the evening before.
  const hebrew = new HDate(
    new Date(year, month - 1, day + (afterSunset ? 1 : 0)),
  );
  const week = hebrew.onOrAfter(6);
  const reading = new Sedra(week.getFullYear(), false).lookup(week);
  const portion = reading.chag ? null : reading.parsha;

  return {
    month,
    day,
    english: new Intl.DateTimeFormat("en-US", {
      dateStyle: "long",
    }).format(new Date(year, month - 1, day)),
    hebrewEnglish: `${hebrew.getDate()} ${Locale.gettext(hebrew.getMonthName(), "en")} ${hebrew.getFullYear()}`,
    hebrew: hebrew.renderGematriya(true),
    portion: portion?.join("-"),
    portionHebrew: portion
      ?.map((name) => Locale.gettext(name, "he-x-NoNikud"))
      .join("־"),
  };
}

type Info = ReturnType<typeof describe>;

/** One 2:3 print. Every measure is a share of its width, so it scales whole. */
export function Print({
  art,
  name,
  occasion,
  info,
  english = true,
  hebrew = true,
  story,
}: {
  art: number;
  name: string;
  occasion?: string;
  info: Info;
  english?: boolean;
  hebrew?: boolean;
  story?: { year?: number; text: string };
}) {
  const chosen = ART.find((_, i) => i === art) ?? ART[0];
  const nameSize = Math.min(6.4, 92 / Math.max(name.length, 1));
  const storySize = story
    ? Math.max(1.25, Math.min(2.2, Math.sqrt(900 / story.text.length)))
    : 2;

  return (
    <div className="pr">
      <div className="pr-sheet">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={chosen.key}
          src={artSrc(chosen.key)}
          alt={`${chosen.name}. ${chosen.about}`}
          width={1440}
          height={1800}
          className="pr-art"
        />
        <p className="pr-name" style={{ fontSize: `${nameSize}cqw` }}>
          {name}
        </p>
        {info ? (
          <>
            {hebrew && (
              <p lang="he" dir="rtl" className="pr-he">
                {info.hebrew}
                {!english && info.portionHebrew && ` · ${info.portionHebrew}`}
              </p>
            )}
            {english && (
              <p className="pr-en">
                <span>
                  {occasion && `${occasion} `}
                  {info.english}
                </span>
                <span>{info.hebrewEnglish}</span>
                {info.portion && <span>{info.portion}</span>}
              </p>
            )}
            <span className="pr-rule" aria-hidden="true" />
            {story && english && (
              <p className="pr-story" style={{ fontSize: `${storySize}cqw` }}>
                {story.text}
              </p>
            )}
          </>
        ) : (
          <p className="pr-en">Choose a date to begin.</p>
        )}
      </div>
    </div>
  );
}
