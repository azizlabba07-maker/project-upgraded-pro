import { describe, it, expect } from "vitest";
import { CLAUDE_BROWSER_HEADERS } from "./claude";

describe("Claude browser access", () => {
  it("sends Anthropic direct-browser opt-in header", () => {
    expect(CLAUDE_BROWSER_HEADERS["anthropic-dangerous-direct-browser-access"]).toBe("true");
  });
});
