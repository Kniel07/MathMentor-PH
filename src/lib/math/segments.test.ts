import { describe, expect, it } from "vitest";
import { splitMath } from "./segments";

describe("splitMath", () => {
  it("returns plain text unchanged", () => {
    expect(splitMath("no math here")).toEqual([{ type: "text", value: "no math here" }]);
  });

  it("splits inline math", () => {
    expect(splitMath("Let $x = 2$ now")).toEqual([
      { type: "text", value: "Let " },
      { type: "inline", value: "x = 2" },
      { type: "text", value: " now" },
    ]);
  });

  it("splits display math", () => {
    expect(splitMath("A $$a^2$$ B")).toEqual([
      { type: "text", value: "A " },
      { type: "display", value: "a^2" },
      { type: "text", value: " B" },
    ]);
  });

  it("treats escaped dollars as literal", () => {
    expect(splitMath("costs \\$5")).toEqual([{ type: "text", value: "costs $5" }]);
  });

  it("keeps LaTeX escapes inside math", () => {
    expect(splitMath("$5\\%$")).toEqual([{ type: "inline", value: "5\\%" }]);
  });

  it("leaves unterminated math as text", () => {
    expect(splitMath("price $5")).toEqual([{ type: "text", value: "price $5" }]);
  });
});
