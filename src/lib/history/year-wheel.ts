import { MONTHS } from "./calendar";

const DAY = 86_400_000;
export const DAYS = 366;

/** 0 to 365, counted in a leap year so February 29 has its place. */
export function dayOfYear(month: number, day: number) {
  return Math.round(
    (Date.UTC(2024, month - 1, day) - Date.UTC(2024, 0, 1)) / DAY,
  );
}

export function dateOfDay(index: number) {
  const date = new Date(Date.UTC(2024, 0, 1 + index));
  return { month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

export function daysInMonth(month: number) {
  return new Date(Date.UTC(2024, month, 0)).getUTCDate();
}

/** A spot on the wheel, which is drawn in a 600 x 600 box with January on top. */
export function point(day: number, radius: number) {
  const turn = (day / DAYS) * 2 * Math.PI - Math.PI / 2;
  return [
    (300 + radius * Math.cos(turn)).toFixed(1),
    (300 + radius * Math.sin(turn)).toFixed(1),
  ] as const;
}

export const spoke = (day: number, from: number, to: number) =>
  `M${point(day, from)}L${point(day, to)}`;

/** The day under a pointer, from its place in the box (0 to 1 each way). */
export function dayAt(x: number, y: number) {
  const turn = Math.atan2(y - 0.5, x - 0.5) + Math.PI / 2;
  const share = (turn / (2 * Math.PI) + 1) % 1;
  return Math.round(share * DAYS) % DAYS;
}

/** The closest day, either way round the year, that has a story. */
export function nearestDay(from: number, days: readonly number[]) {
  const gap = (day: number) => {
    const apart = Math.abs(day - from);
    return Math.min(apart, DAYS - apart);
  };
  return days.reduce<number | undefined>(
    (best, day) => (best === undefined || gap(day) < gap(best) ? day : best),
    undefined,
  );
}

export const MONTH_SPOTS = MONTHS.map((name, index) => {
  const [x, y] = point(dayOfYear(index + 1, 15), 285);
  return { name, x, y };
});

// Most stories are modern, so the early centuries share a shorter stretch.
export const ERA_MARKS = [1200, 1500, 1800, 1900, 1925, 1950, 2000] as const;
const ERA_STOPS = [0, 9, 19, 32, 54, 78, 97] as const;

/** Where a year sits along a thread, 0 to 100. */
export function alongThread(year: number) {
  if (year <= ERA_MARKS[0]) return 0;
  for (let index = 1; index < ERA_MARKS.length; index += 1) {
    const [from, to] = [ERA_MARKS[index - 1]!, ERA_MARKS[index]!];
    const [start, end] = [ERA_STOPS[index - 1]!, ERA_STOPS[index]!];
    if (year <= to)
      return start + ((year - from) / (to - from)) * (end - start);
  }
  return Math.min(100, 97 + (year - 2000) / 10);
}
