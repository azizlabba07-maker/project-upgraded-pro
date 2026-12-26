// FreeLLMAPI: self-hosted OpenAI-compatible proxy aggregating free provider tiers.
// The unified key is the user's own and stays in their browser (like other provider
// keys in Settings). Never bake it into a VITE_* variable or a public deployment.
export interface FreeLLMConfig {
  baseUrl: string;
  apiKey: string;
  apiKeys: string[];
  model: string;
  enabled: boolean;
  preferFirst: boolean;
}

import { orderKeysByHealth, recordKeyFailure, recordKeySuccess } from "./keyHealth";
const STORAGE_KEY = "freellmapi_config";
export const DEFAULT_FREELLM_CONFIG: FreeLLMConfig = {
  baseUrl: "http://localhost:3001/v1",
  apiKey: "",
  apiKeys: [],
  model: "auto",
  enabled: false,
  preferFirst: true,
};

export function normalizeFreeLLMBaseUrl(value: string): string {
  const raw = value.trim().replace(/\/+$/, "");
  const url = new URL(raw);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new Error("FreeLLMAPI Base URL must be http(s) without embedded credentials");
  }
  const path = url.pathname.replace(/\/+$/, "");
  // Respect explicit provider paths (/openai/v1, /api/gateway, /v1beta/openai);
  // only a bare host gets the conventional /v1 suffix.
  url.pathname = path || "/v1";
  url.search = "";
  url.hash = "";
  return url.toString().replace(/\/$/, "");
}

export function parseFreeLLMKeys(text: string): string[] {
  return [...new Set(text.split(/[\s,;]+/).map((k) => k.trim()).filter(Boolean))].slice(0, 25);
}

export function getFreeLLMConfig(): FreeLLMConfig {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const merged = { ...DEFAULT_FREELLM_CONFIG, ...saved };
    const apiKeys = parseFreeLLMKeys([...(merged.apiKeys || []), merged.apiKey || ""].join("\n"));
    return { ...merged, apiKeys, apiKey: apiKeys[0] || "" };
  } catch {
    return { ...DEFAULT_FREELLM_CONFIG };
  }
}

export function setFreeLLMConfig(config: FreeLLMConfig): FreeLLMConfig {
  const apiKeys = parseFreeLLMKeys([...(config.apiKeys || []), config.apiKey || ""].join("\n"));
  const clean = {
    ...config,
    baseUrl: normalizeFreeLLMBaseUrl(config.baseUrl || DEFAULT_FREELLM_CONFIG.baseUrl),
    apiKeys,
    apiKey: apiKeys[0] || "",
    model: config.model.trim() || "auto",
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  return clean;
}

export function clearFreeLLMConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function hasFreeLLMAPI(): boolean {
  const c = getFreeLLMConfig();
  return c.enabled && Boolean(c.apiKeys.length && c.baseUrl);
}

export function buildFreeLLMRequest(
  config: FreeLLMConfig,
  prompt: string,
  temperature = 0.5,
  image?: { base64: string; mimeType: string },
) {
  const content = image
    ? [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: `data:${image.mimeType};base64,${image.base64.split(",").pop()}` } },
      ]
    : prompt;
  return {
    model: config.model || "auto",
    messages: [{ role: "user", content }],
    temperature,
    max_tokens: 4096,
  };
}

async function freeLLMFetch(path: string, config: FreeLLMConfig, apiKey: string, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90_000);
  try {
    return await fetch(`${normalizeFreeLLMBaseUrl(config.baseUrl)}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey.trim()}`,
        ...(init.headers || {}),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("TIMEOUT: FreeLLMAPI did not respond within 90 seconds");
    }
    throw new Error("NETWORK: Cannot reach FreeLLMAPI. Check the server is running, Base URL, and CORS.");
  } finally {
    clearTimeout(timer);
  }
}

export async function validateFreeLLMAPI(config: FreeLLMConfig): Promise<{ ok: boolean; message: string }> {
  const keys = parseFreeLLMKeys([...(config.apiKeys || []), config.apiKey || ""].join("\n"));
  if (!keys.length) return { ok: false, message: "أدخل مفتاحاً واحداً على الأقل أولاً." };
  let ok = 0; let models = 0; let lastError = "";
  for (const key of keys) {
    try {
      const res = await freeLLMFetch("/models", config, key);
      const data = await res.json().catch(() => ({}));
      if (res.ok) { ok++; models = Math.max(models, Array.isArray(data?.data) ? data.data.length : 0); }
      else lastError = `${res.status}: ${data?.error?.message || data?.error || "فشل الاتصال"}`;
    } catch (error) { lastError = error instanceof Error ? error.message : "تعذر الاتصال"; }
  }
  return ok
    ? { ok: true, message: `✅ ${ok}/${keys.length} مفاتيح صالحة — ${models} نموذجاً.` }
    : { ok: false, message: `❌ لا مفتاح صالحاً (${keys.length}). ${lastError}` };
}

export async function generateWithFreeLLMAPI(
  prompt: string,
  temperature = 0.5,
  image?: { base64: string; mimeType: string },
): Promise<string> {
  const config = getFreeLLMConfig();
  if (!hasFreeLLMAPI()) throw new Error("NO_FREELLMAPI_KEY: Enable FreeLLMAPI in Settings");
  const errors: string[] = [];
  for (const key of orderKeysByHealth("freellmapi", config.apiKeys)) {
    try {
      const res = await freeLLMFetch("/chat/completions", config, key, {
        method: "POST",
        body: JSON.stringify(buildFreeLLMRequest(config, prompt, temperature, image)),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.error?.message || data?.error || `FreeLLMAPI error ${res.status}`;
        if (res.status === 422 && String(msg).toLowerCase().includes("vision")) throw new Error(`NO_VISION_MODEL: ${msg}`);
        recordKeyFailure("freellmapi", key, new Error(String(res.status)));
        errors.push(res.status === 429 ? `RATE_LIMIT: ${msg}` : res.status === 401 || res.status === 403 ? `AUTH_ERROR: ${msg}` : `API_ERROR_${res.status}: ${msg}`);
        continue;
      }
      const text = data?.choices?.[0]?.message?.content;
      if (typeof text === "string" && text.trim()) { recordKeySuccess("freellmapi", key); return text; }
      if (Array.isArray(text)) {
        const joined = text.map((part: any) => part?.text || "").join("").trim();
        if (joined) return joined;
      }
      errors.push("EMPTY_FREELLMAPI_RESPONSE");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.startsWith("NO_VISION_MODEL")) throw error;
      errors.push(msg);
    }
  }
  throw new Error(errors.join(" | ") || "EMPTY_FREELLMAPI_RESPONSE: لم يتم الحصول على رد");
}

export interface FreeLLMPreset {
  id: string;
  name: string;
  baseUrl: string;
  model: string;
  keyUrl: string;
  note: string;
}

// Curated from open-free-llm-api/awesome-freellm-apis (checked 2026-12-26):
// vision-capable, OpenAI-compatible, no credit card. Limits/models change —
// the /models test in Settings is the source of truth for the user's key.
export const FREELLM_PRESETS: FreeLLMPreset[] = [
  { id: "local", name: "FreeLLMAPI محلي", baseUrl: "http://localhost:3001/v1", model: "auto",
    keyUrl: "https://github.com/open-free-llm-api/awesome-freellm-apis",
    note: "مفتاح موحد + fallback بين مزوديك" },
  { id: "gemini", name: "Google Gemini", baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai", model: "gemini-2.5-flash",
    keyUrl: "https://aistudio.google.com/app/apikey", note: "Vision قوي، بلا بطاقة" },
  { id: "openrouter", name: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", model: "nvidia/nemotron-3.5-super-vl:free",
    keyUrl: "https://openrouter.ai/keys", note: "Vision مجاني، حد يومي منخفض" },
  { id: "agnes", name: "Agnes AI", baseUrl: "https://apihub.agnes-ai.com/v1", model: "agnes-3.0-flash",
    keyUrl: "https://platform.agnes-ai.com", note: "Vision، نحو 30 طلب/دقيقة" },
];
