import assert from "node:assert/strict";
import test from "node:test";

import {
  alongThread,
  dateOfDay,
  dayAt,
  dayOfYear,
  daysInMonth,
  nearestDay,
  point,
} from "../src/lib/history/year-wheel";

test("every day keeps its place on the wheel", () => {
  for (let day = 0; day < 366; day += 1) {
    const { month, day: date } = dateOfDay(day);
    assert.equal(dayOfYear(month, date), day);
    const [x, y] = point(day, 220);
    assert.equal(dayAt(Number(x) / 600, Number(y) / 600), day);
  }
  assert.equal(daysInMonth(2), 29);
});

test("the nearest story can be across New Year", () => {
  assert.equal(nearestDay(364, [3, 300]), 3);
  assert.equal(nearestDay(10, []), undefined);
});

test("threads run forward in time and stay on the line", () => {
  let last = -1;
  for (let year = 1201; year < 2030; year += 1) {
    const place = alongThread(year);
    assert.ok(place > last && place <= 100);
    last = place;
  }
});
