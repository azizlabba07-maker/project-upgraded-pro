import { describe, it, expect } from "vitest";
import { createSourcePulse, parseMarketPulse, pulseLocalTrends } from "./livePulse";

const trend: any = { topic: "Solar", demand: "high", competition: "low", profitability: 80, category: "Nature", searches: 1000 };
describe("honest trends", () => {
  it("never labels unfetched sources live or invents metrics", () => {
    for (const s of createSourcePulse([trend])) {
      expect(s.status).toBe("manual");
      expect(s.impact).toBe(0);
      expect(s.confidence).toBe(0);
    }
    expect(pulseLocalTrends([trend])[0].searches).toBe(1000);
  });
  it("accepts only real RSS payloads", () => {
    expect(parseMarketPulse({ success: true, source: "fallback", trends: [trend] })).toBeNull();
    const real = parseMarketPulse({ success: true, source: "google_trends_rss", trends: [{ topic: "Eclipse", searches: 500000, demand: "high" }] });
    expect(real?.[0]).toMatchObject({ topic: "Eclipse", searches: 500000, profitability: 0 });
  });
});
