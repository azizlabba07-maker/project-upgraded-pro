import { describe, it, expect } from "vitest";
import { parseWikimediaViews, parseGdeltCount, parsePixabayTotal } from "./realSources";

describe("realSources parsers", () => {
  it("sums wikimedia views, null on empty", () => {
    expect(parseWikimediaViews({ items: [{ views: 10 }, { views: 5 }] })).toBe(15);
    expect(parseWikimediaViews({ items: [] })).toBeNull();
    expect(parseWikimediaViews(null)).toBeNull();
  });
  it("counts gdelt articles", () => {
    expect(parseGdeltCount({ articles: [1, 2, 3] })).toBe(3);
    expect(parseGdeltCount({})).toBeNull();
  });
  it("reads pixabay totalHits", () => {
    expect(parsePixabayTotal({ totalHits: 1234 })).toBe(1234);
    expect(parsePixabayTotal({})).toBeNull();
  });
});
