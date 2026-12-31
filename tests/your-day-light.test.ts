import assert from "node:assert/strict";
import test from "node:test";

import { lightAt, momentOf } from "../src/app/your-day/light";

const june = { day: 172, daylightSaving: true };
const december = { day: 355 };

test("the shop follows the sun through a day", () => {
  assert.equal(lightAt({ hour: 8, ...december }), "morning");
  assert.equal(lightAt({ hour: 13, ...december }), "day");
  assert.equal(lightAt({ hour: 16.5, ...december }), "dusk");
  assert.equal(lightAt({ hour: 19, ...december }), "night");
  assert.equal(lightAt({ hour: 2, ...december }), "night");
});

test("summer evenings stay light for longer", () => {
  assert.equal(lightAt({ hour: 18, ...june }), "day");
  assert.equal(lightAt({ hour: 20.5, ...june }), "dusk");
  assert.equal(lightAt({ hour: 22, ...june }), "night");
});

test("the seasons turn over south of the equator", () => {
  const summer = { hour: 19, day: 355, daylightSaving: true };
  assert.equal(lightAt({ ...summer, southern: true }), "day");
});

test("a moment comes from the local clock", () => {
  const moment = momentOf(new Date(2026, 0, 1, 9, 30));
  assert.equal(moment.hour, 9.5);
  assert.equal(moment.day, 1);
});
