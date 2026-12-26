// FreeLLMAPI: self-hosted OpenAI-compatible proxy aggregating free provider tiers.
// The unified key is the user's own and stays in their browser (like other provider
// keys in Settings). Never bake it into a VITE_* variable or a public deployment.
export interface FreeLLMConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  enabled: boolean;
  preferFirst: boolean;
}

const STORAGE_KEY = "freellmapi_config";
export const DEFAULT_FREELLM_CONFIG: FreeLLMConfig = {
  baseUrl: "http://localhost:3001/v1",
  apiKey: "",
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

export function getFreeLLMConfig(): FreeLLMConfig {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return { ...DEFAULT_FREELLM_CONFIG, ...saved };
  } catch {
    return { ...DEFAULT_FREELLM_CONFIG };
  }
}

export function setFreeLLMConfig(config: FreeLLMConfig): FreeLLMConfig {
  const clean = {
    ...config,
    baseUrl: normalizeFreeLLMBaseUrl(config.baseUrl || DEFAULT_FREELLM_CONFIG.baseUrl),
    apiKey: config.apiKey.trim(),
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
  return c.enabled && Boolean(c.apiKey && c.baseUrl);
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

async function freeLLMFetch(path: string, config: FreeLLMConfig, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 90_000);
  try {
    return await fetch(`${normalizeFreeLLMBaseUrl(config.baseUrl)}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey.trim()}`,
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
  if (!config.apiKey.trim()) return { ok: false, message: "أدخل المفتاح الموحد أولاً." };
  try {
    const res = await freeLLMFetch("/models", config);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, message: `❌ FreeLLMAPI ${res.status}: ${data?.error?.message || data?.error || "فشل الاتصال"}` };
    const models = Array.isArray(data?.data) ? data.data : [];
    const vision = models.filter((m: any) => m?.supports_vision || m?.supportsVision).length;
    return { ok: true, message: `✅ متصل — ${models.length} نموذجاً${vision ? `، منها ${vision} Vision` : ""}.` };
  } catch (error) {
    return { ok: false, message: `❌ ${error instanceof Error ? error.message : "تعذر الاتصال"}` };
  }
}

export async function generateWithFreeLLMAPI(
  prompt: string,
  temperature = 0.5,
  image?: { base64: string; mimeType: string },
): Promise<string> {
  const config = getFreeLLMConfig();
  if (!hasFreeLLMAPI()) throw new Error("NO_FREELLMAPI_KEY: Enable FreeLLMAPI in Settings");
  const res = await freeLLMFetch("/chat/completions", config, {
    method: "POST",
    body: JSON.stringify(buildFreeLLMRequest(config, prompt, temperature, image)),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || data?.error || `FreeLLMAPI error ${res.status}`;
    if (res.status === 401 || res.status === 403) throw new Error(`AUTH_ERROR: ${msg}`);
    if (res.status === 429) throw new Error(`RATE_LIMIT: ${msg}`);
    if (res.status === 422 && String(msg).toLowerCase().includes("vision")) {
      throw new Error(`NO_VISION_MODEL: ${msg}`);
    }
    throw new Error(`API_ERROR_${res.status}: ${msg}`);
  }
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text === "string" && text.trim()) return text;
  if (Array.isArray(text)) {
    const joined = text.map((p: any) => p?.text || "").join("").trim();
    if (joined) return joined;
  }
  throw new Error("EMPTY_FREELLMAPI_RESPONSE: لم يتم الحصول على رد");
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
  { id: "kilo", name: "Kilo Code", baseUrl: "https://api.kilo.ai/api/gateway", model: "nvidia/nemotron-3.5-super-vl:free",
    keyUrl: "https://app.kilo.ai", note: "Vision، نحو 200 طلب/ساعة" },
  { id: "agnes", name: "Agnes AI", baseUrl: "https://apihub.agnes-ai.com/v1", model: "agnes-3.0-flash",
    keyUrl: "https://platform.agnes-ai.com", note: "Vision، نحو 30 طلب/دقيقة" },
  { id: "llm7", name: "LLM7.io", baseUrl: "https://api.llm7.io/v1", model: "gemma4:31b",
    keyUrl: "https://token.llm7.io", note: "Vision، بلا بطاقة" },
];
