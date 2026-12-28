// The drawn waves must show what the page says about them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { lineOf, pathOf, SECONDS, STAGES } from "../src/scripts/waves.ts";

const size = (values: number[]) => Math.max(...values) - Math.min(...values);
/** How often a second the line goes up through its middle. */
const beats = (values: number[]) => values.filter((value, i) => i > 0 && values[i - 1]! < 0 && value >= 0).length / SECONDS;
const part = (values: number[], from: number, to: number) => values.slice((from / SECONDS) * values.length, (to / SECONDS) * values.length);

test("Wake is a steady, quick rhythm of about ten waves a second", () => {
  const beat = beats(lineOf("Wake", "brain"));
  assert.ok(beat > 9 && beat < 11, `${beat}`);
});

test("N1 has lost that rhythm", () => {
  assert.ok(size(lineOf("N1", "brain")) < size(lineOf("Wake", "brain")));
  assert.ok(beats(lineOf("N1", "brain")) < 8);
});

test("N2 has two quick bursts, and is small beside them", () => {
  const line = lineOf("N2", "brain");
  const quiet = size(part(line, 4, 6));
  for (const [from, to] of [[2.2, 3.4], [6.7, 7.8]] as const) assert.ok(size(part(line, from, to)) > 2 * quiet, `${from}`);
});

test("N3 is taller and slower than every other stage", () => {
  const line = lineOf("N3", "brain");
  for (const stage of STAGES.filter((one) => one !== "N3")) assert.ok(size(line) > 1.2 * size(lineOf(stage, "brain")), stage);
  assert.ok(beats(line) < 2);
});

test("only in REM do the eyes dart", () => {
  for (const stage of STAGES.filter((one) => one !== "REM")) assert.ok(size(lineOf("REM", "eyes")) > 3 * size(lineOf(stage, "eyes")), stage);
});

test("every wave stays inside its picture", () => {
  for (const stage of STAGES) {
    for (const row of ["brain", "eyes"] as const) for (const value of lineOf(stage, row)) assert.ok(Math.abs(value) <= 1, `${stage} ${row} ${value}`);
  }
  assert.equal(pathOf([1, 0, -1], 100, 40), "M0 0L50 20L100 40");
});
