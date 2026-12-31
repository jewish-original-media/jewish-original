export const LIGHTS = ["morning", "day", "dusk", "night"] as const;
export type Light = (typeof LIGHTS)[number];

export type Moment = {
  /** Local clock time in hours, 0 to 24. */
  hour: number;
  /** Day of the year, 1 to 366. */
  day: number;
  daylightSaving?: boolean;
  southern?: boolean;
};

/**
 * Which light the shop should be in at a local moment. Sunrise and sunset are
 * estimates for the middle latitudes, good to about half an hour, so we never
 * need to ask or look up where someone is.
 */
export function lightAt({
  hour,
  day,
  daylightSaving = false,
  southern = false,
}: Moment): Light {
  const season =
    Math.cos((2 * Math.PI * (day - 172)) / 365) * (southern ? -1 : 1);
  const noon = daylightSaving ? 13 : 12;
  const half = 6.1 + 1.35 * season;
  const sunrise = noon - half;
  const sunset = noon + half;

  if (hour >= sunrise - 0.5 && hour < sunrise + 3.5) return "morning";
  if (hour >= sunrise + 3.5 && hour < sunset - 1) return "day";
  if (hour >= sunset - 1 && hour < sunset + 0.9) return "dusk";
  return "night";
}

/** The visitor's moment, read from their own clock and time zone. */
export function momentOf(date: Date): Moment {
  const year = date.getFullYear();
  const january = new Date(year, 0, 1).getTimezoneOffset();
  const july = new Date(year, 6, 1).getTimezoneOffset();

  return {
    hour: date.getHours() + date.getMinutes() / 60,
    day: Math.floor((date.getTime() - new Date(year, 0, 0).getTime()) / 864e5),
    daylightSaving: date.getTimezoneOffset() < Math.max(january, july),
    southern: january < july,
  };
}
