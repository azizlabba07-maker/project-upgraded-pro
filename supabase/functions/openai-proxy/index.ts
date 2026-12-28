// Supabase Edge Function: openai-proxy
// Deploy: supabase functions deploy openai-proxy
// Secret: supabase secrets set OPENAI_API_KEY=...
// Authorization: signed-in Supabase JWT (verify_jwt = true in config.toml).
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsFor(req), "Content-Type": "application/json" } });


const ALLOWED = (Deno.env.get("ALLOWED_ORIGINS") || "http://localhost:5173,http://localhost:8080").split(",").map(s=>s.trim()).filter(Boolean);
function corsFor(req: Request) {
  const origin = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0],
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  };
}
const hits = new Map<string, number[]>();
function rateLimited(req: Request, max = 30): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < 60000);
  arr.push(now); hits.set(ip, arr);
  return arr.length > max;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsFor(req) });
  if (req.method !== "POST") return json(req, { error: "Method not allowed" }, 405);
  if (rateLimited(req)) return json(req, { error: "Rate limit" }, 429);
  try {
    const body = await req.json().catch(() => ({}));
    const userPrompt = String(body.userPrompt || "");
    const systemPrompt = typeof body.systemPrompt === "string" ? body.systemPrompt : undefined;
    const maxTokens = Math.min(Math.max(Number(body.maxTokens || 4096) || 4096, 64), 8192);
    if (!userPrompt.trim() || userPrompt.length > 50000) return json(req, { error: "Invalid userPrompt" }, 400);
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) return json(req, { error: "Missing OPENAI_API_KEY secret" }, 500);
    const messages = [
      ...(systemPrompt?.trim() ? [{ role: "system", content: systemPrompt.trim() }] : []),
      { role: "user", content: userPrompt },
    ];
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: "gpt-4o-mini", max_tokens: maxTokens, temperature: 0.8, messages }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return json(req, { error: data?.error?.message || `OpenAI error ${res.status}` }, res.status);
    return json(req, { result: data.choices?.[0]?.message?.content || "" });
  } catch (error) {
    return json(req, { error: error instanceof Error ? error.message : "Unexpected proxy failure" }, 500);
  }
});
