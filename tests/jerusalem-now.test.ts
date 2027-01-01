import assert from "node:assert/strict";
import test from "node:test";

import { jerusalemNow } from "../src/lib/jerusalem";

test("the card matches Jewish Today at the same moment", () => {
  const now = jerusalemNow(new Date("2027-01-01T00:59:00Z"));
  assert.equal(now.time, "02:59");
  assert.equal(now.english, "22 Tevet 5787");
  assert.match(now.hebrew, /^כ״ב ב?טבת תשפ״ז$/);
  assert.equal(now.sky, "night");
});

test("the Hebrew date turns at sunset in Jerusalem", () => {
  const before = jerusalemNow(new Date("2027-01-01T14:30:00Z"));
  const after = jerusalemNow(new Date("2027-01-01T15:00:00Z"));
  assert.equal(before.english, "22 Tevet 5787");
  assert.equal(after.english, "23 Tevet 5787");
});

test("the sky follows the sun", () => {
  const sky = (time: string) => jerusalemNow(new Date(time)).sky;
  assert.equal(sky("2027-01-01T04:40:00Z"), "sunrise");
  assert.equal(sky("2027-01-01T10:00:00Z"), "day");
  assert.equal(sky("2027-01-01T14:40:00Z"), "sunset");
  assert.equal(sky("2027-06-21T18:30:00Z"), "night");
});
