import { describe, it, expect } from "vitest";
import { buildFreeLLMRequest, normalizeFreeLLMBaseUrl, DEFAULT_FREELLM_CONFIG, FREELLM_PRESETS, parseFreeLLMKeys } from "./freellmapi";

describe("FreeLLMAPI", () => {
  it("normalizes base URL", () => {
    expect(normalizeFreeLLMBaseUrl("http://localhost:3001/")).toBe("http://localhost:3001/v1");
    expect(normalizeFreeLLMBaseUrl("https://llm.example.com/v1/")).toBe("https://llm.example.com/v1");
    expect(normalizeFreeLLMBaseUrl("https://api.kilo.ai/api/gateway")).toBe("https://api.kilo.ai/api/gateway");
    expect(() => normalizeFreeLLMBaseUrl("ftp://example.com")).toThrow();
  });
  it("builds vision request", () => {
    const body = buildFreeLLMRequest(DEFAULT_FREELLM_CONFIG, "Describe", 0.5, { base64: "abc", mimeType: "image/png" });
    expect(body.model).toBe("auto");
    expect(JSON.stringify(body)).toContain("data:image/png;base64,abc");
  });
});

describe("presets", () => {
  it("are unique vision providers with key links", () => {
    expect(new Set(FREELLM_PRESETS.map(p => p.id)).size).toBe(FREELLM_PRESETS.length);
    for (const p of FREELLM_PRESETS) {
      expect(p.keyUrl.startsWith("https://")).toBe(true);
      expect(() => normalizeFreeLLMBaseUrl(p.baseUrl)).not.toThrow();
    }
  });
});

describe("multi-key", () => {
  it("parses and dedupes pasted keys; kilo/llm7 removed, agnes kept", () => {
    expect(parseFreeLLMKeys("a\nb, a; c")).toEqual(["a", "b", "c"]);
    expect(FREELLM_PRESETS.map(p => p.id)).toEqual(["local", "gemini", "openrouter", "agnes"]);
  });
});
