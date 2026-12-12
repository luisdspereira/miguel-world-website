import assert from "node:assert/strict";
import test from "node:test";
import { launch, countdownUnits, secondsRemaining } from "../app/launch.ts";

test("the launch is midnight in Lisbon on 18 December", () => {
  const local = new Intl.DateTimeFormat("pt-PT", {
    timeZone: launch.timeZone,
    dateStyle: "short",
    timeStyle: "short",
  });
  assert.equal(local.format(Date.parse(launch.date)), "18/12/26, 00:00");
});

test("the countdown rolls over and stops at zero", () => {
  const target = Date.parse("2026-12-18T00:00:00Z");
  const values = ms => countdownUnits(secondsRemaining(target - ms)).map(unit => unit.value);
  assert.deepEqual(values(86400000), [1, 0, 0, 0]);
  assert.deepEqual(values(86399000), [0, 23, 59, 59]);
  assert.deepEqual(values(1000), [0, 0, 0, 1]);
  assert.deepEqual(values(1), [0, 0, 0, 1]);
  assert.deepEqual(values(0), [0, 0, 0, 0]);
  assert.deepEqual(values(-1000), [0, 0, 0, 0]);
});
