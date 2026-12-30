import { HDate, Locale, Sedra } from "@hebcal/core";

export const ART = [
  { key: "jerusalem", name: "Jerusalem", src: "/art/day/jerusalem.jpg" },
  { key: "morocco", name: "Morocco", src: "/art/day/morocco.svg" },
  { key: "poland", name: "Poland", src: "/art/day/poland.svg" },
] as const;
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

export function Print({
  art,
  name,
  info,
  english = true,
  hebrew = true,
  story,
}: {
  art: number;
  name: string;
  info: Info;
  english?: boolean;
  hebrew?: boolean;
  story?: { year?: number; text: string };
}) {
  const chosen = ART.find((_, i) => i === art) ?? ART[0];
  return (
    <div className="pr">
      <div className="pr-arch" key={chosen.key}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={chosen.src}
          alt={`${chosen.name} artwork`}
          className={`pr-art pr-art--${chosen.key}`}
        />
        {chosen.key === "jerusalem" && (
          <span className="pr-stars" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
      </div>
      <h2>{name}</h2>
      {info ? (
        <>
          {hebrew && (
            <div lang="he" dir="rtl" className="pr-he">
              <p>{info.hebrew}</p>
              {info.portionHebrew && <p>פרשת {info.portionHebrew}</p>}
            </div>
          )}
          {english && (
            <p className="pr-en">
              {info.english} · {info.hebrewEnglish}
              {info.portion && <br />}
              {info.portion && `The week of ${info.portion}`}
            </p>
          )}
          {story && (
            <p className="pr-story">
              <strong>
                On this day{story.year ? ` in ${story.year}` : ""}
              </strong>
              {story.text}
            </p>
          )}
        </>
      ) : (
        <p className="pr-en">Choose a date to begin.</p>
      )}
      <p className="pr-mark">Jewish Original</p>
    </div>
  );
}
