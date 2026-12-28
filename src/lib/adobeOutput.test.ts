import { describe, it, expect } from "vitest";
import { parseAdobeOutput } from "./adobeOutput";

describe("parseAdobeOutput", () => {
  it("repairs commas, dedupes and lowercases keywords", () => {
    const out = parseAdobeOutput({ title: "Solar panels, desert dawn over dunes", keywords: ["Solar", "solar", "desert dawn", "renewable energy", "copy space", "background"], category: 5 });
    expect(out?.title).not.toContain(",");
    expect(out?.keywords).toEqual(["solar", "desert dawn", "renewable energy", "copy space", "background"]);
    expect(out?.category).toBe(5);
  });
  it("defaults category and rejects too few keywords", () => {
    expect(parseAdobeOutput({ title: "A valid long enough title", keywords: ["a1", "b2", "c3", "d4", "e5"] })?.category).toBe(8);
    expect(parseAdobeOutput({ title: "A valid long enough title", keywords: ["only"] })).toBeNull();
    expect(parseAdobeOutput(null)).toBeNull();
  });
});
