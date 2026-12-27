import { describe, it, expect } from "vitest";
import { dHash, findSimilar, hammingDistance, qualityWarnings, sharpnessScore } from "./imageQuality";
describe("image quality", () => {
  it("hashes and detects near-duplicates", () => {
    const flat = Array(72).fill(100);
    const gradient = Array.from({ length: 72 }, (_, i) => ((i % 9) % 2 ? 0 : 200));
    expect(hammingDistance(dHash(flat), dHash(flat))).toBe(0);
    const similar = findSimilar([
      { id: "a", phash: dHash(gradient) },
      { id: "b", phash: dHash(gradient) },
      { id: "c", phash: dHash(flat) },
    ]);
    expect(similar.get("a")).toEqual(["b"]);
    expect(similar.has("c")).toBe(false);
  });
  it("scores sharp above blurry and warns", () => {
    const blurry = Array(256 * 256).fill(128);
    const sharp = Array.from({ length: 256 * 256 }, (_, i) => (i % 2 ? 255 : 0));
    expect(sharpnessScore(blurry, 256, 256)).toBe(0);
    expect(sharpnessScore(sharp, 256, 256)).toBeGreaterThan(80);
    expect(qualityWarnings({ sharpness: 10, width: 800, height: 600 })).toHaveLength(2);
    expect(qualityWarnings({ sharpness: 500, width: 4000, height: 3000 })).toHaveLength(0);
  });
});
