import { describe, expect, it } from "vitest";
import { slugify } from "./utils";

describe("slugify", () => {
  it.each([
    ["Distance, speed, and time", "distance-speed-and-time"],
    ["Calculus I: Differential Calculus", "calculus-i-differential-calculus"],
    ["Chords, arcs & tangents", "chords-arcs-and-tangents"],
    ["  Law of Sines ", "law-of-sines"],
  ])("%s → %s", (input, out) => expect(slugify(input)).toBe(out));
});
