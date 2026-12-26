import { describe, it, expect, beforeEach } from "vitest";
import { cooldownMsFor, orderKeysByHealth, recordKeyFailure, recordKeySuccess } from "./keyHealth";
describe("key health", () => {
  beforeEach(() => localStorage.clear());
  it("maps errors to cooldowns", () => {
    expect(cooldownMsFor(new Error("RATE_LIMIT 429"))).toBe(60_000);
    expect(cooldownMsFor(new Error("AUTH_ERROR 401"))).toBe(86_400_000);
    expect(cooldownMsFor(new Error("boom"))).toBe(0);
  });
  it("puts cooling keys last and clears on success", () => {
    recordKeyFailure("gemini", "bad", new Error("429"));
    expect(orderKeysByHealth("gemini", ["bad", "good"])).toEqual(["good", "bad"]);
    recordKeySuccess("gemini", "bad");
    expect(orderKeysByHealth("gemini", ["bad", "good"])[0]).toBe("bad");
  });
});
