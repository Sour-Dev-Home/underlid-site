// Ten seconds of a drawn wave for each sleep stage. Made up from sines, so nobody's sleep is in it. No page in here: tests run it.
export const STAGES = ["Wake", "N1", "N2", "N3", "REM"] as const;
export type Stage = (typeof STAGES)[number];

export const SECONDS = 10;
const RATE = 48; // points a second

const sine = (hertz: number, t: number, turn = 0) => Math.sin(2 * Math.PI * (hertz * t + turn));
/** 1 in the middle of a stretch and 0 outside it, without a corner. */
const swell = (t: number, from: number, to: number) => (t <= from || t >= to ? 0 : Math.sin((Math.PI * (t - from)) / (to - from)) ** 2);
/** The small, mixed waves under everything else. */
const mixed = (t: number) => 0.09 * sine(4.7, t) + 0.07 * sine(6.3, t, 0.3) + 0.05 * sine(9.1, t, 0.7) + 0.04 * sine(2.3, t, 0.1);

const BRAIN: Record<Stage, (t: number) => number> = {
  Wake: (t) => 0.4 * mixed(t) + (0.3 + 0.1 * sine(0.21, t)) * sine(10, t),
  N1: (t) => 1.1 * mixed(t),
  N2: (t) => mixed(t) + 0.55 * (swell(t, 2.2, 3.4) + swell(t, 6.7, 7.8)) * sine(13, t),
  N3: (t) => 0.5 * mixed(t) + 0.72 * sine(0.9, t) + 0.18 * sine(1.7, t, 0.2),
  REM: (t) => 0.95 * mixed(t + 3),
};

/** When the eyes jump in REM, and how far. */
const DARTS = [[1.4, 0.9], [1.9, -1.2], [4.6, 1.1], [5, -0.7], [5.5, 0.8], [8.1, -1]] as const;
const EYES: Record<Stage, (t: number) => number> = {
  Wake: (t) => 0.3 * mixed(t),
  N1: (t) => 0.3 * mixed(t),
  N2: (t) => 0.3 * mixed(t),
  N3: (t) => 0.3 * mixed(t) + 0.1 * sine(0.9, t),
  // A jump, then slowly back.
  REM: (t) => 0.3 * mixed(t) + DARTS.reduce((sum, [at, far]) => sum + (t < at ? 0 : far * (1 - Math.exp((at - t) * 40)) * Math.exp((at - t) * 2.2)), 0) * 0.75,
};

export const lineOf = (stage: Stage, row: "brain" | "eyes"): number[] =>
  Array.from({ length: SECONDS * RATE + 1 }, (_, i) => (row === "brain" ? BRAIN : EYES)[stage](i / RATE));

/** As the path of an SVG. A value of 1 reaches the edge. */
export function pathOf(values: number[], width: number, height: number): string {
  const x = (i: number) => +((i / (values.length - 1)) * width).toFixed(1);
  const y = (value: number) => +(height / 2 - (value * height) / 2).toFixed(1);
  return values.map((value, i) => `${i ? "L" : "M"}${x(i)} ${y(value)}`).join("");
}
