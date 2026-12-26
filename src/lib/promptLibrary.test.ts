import { describe, it, expect } from "vitest";
import { extractPromptVariables, fillPromptVariables, toAdobeStockPrompt } from "./promptLibrary";

describe("prompt library", () => {
  it("extracts and fills variables", () => {
    expect(extractPromptVariables("Photo of {{topic}} for [buyer]")).toEqual(["topic", "buyer"]);
    expect(fillPromptVariables("Photo of {{topic}} for [buyer]", { topic: "coffee", buyer: "cafes" }))
      .toBe("Photo of coffee for cafes");
  });
  it("adds Adobe Stock constraints", () => {
    const out = toAdobeStockPrompt("A mountain lake");
    expect(out).toContain("49 keywords");
    expect(out).toContain("Avoid people");
  });
});
