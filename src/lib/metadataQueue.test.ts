import { describe, it, expect } from "vitest";
import { isTransientQueueError, queueRetryDelayMs, recoverPersistedJobs } from "./metadataQueue";

describe("metadata queue", () => {
  it("retries only transient failures", () => {
    expect(isTransientQueueError(new Error("RATE_LIMIT 429"))).toBe(true);
    expect(isTransientQueueError(new Error("503 overloaded"))).toBe(true);
    expect(isTransientQueueError(new Error("AUTH_ERROR invalid key"))).toBe(false);
    expect(isTransientQueueError(new Error("GEMINI_ALL_KEYS_EXHAUSTED_DAILY"))).toBe(false);
  });
  it("backs off", () => {
    expect([1, 2, 3].map(queueRetryDelayMs)).toEqual([5000, 15000, 45000]);
  });
  it("recovers interrupted jobs without losing results", () => {
    const jobs = recoverPersistedJobs([
      { id: "1", name: "a.jpg", size: 1, status: "processing", frameBase64: "x" },
      { id: "2", name: "b.jpg", size: 1, status: "processing" },
    ] as never);
    expect(jobs[0].status).toBe("pending");
    expect(jobs[1].status).toBe("error");
  });
});
