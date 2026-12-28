// Supabase Edge Function: claude-proxy
// Deploy path:
//   supabase functions deploy claude-proxy
//
// Required secrets:
//   supabase secrets set CLAUDE_API_KEY=...
// Optional:
//
// Frontend env:
//   VITE_CLAUDE_PROXY_URL=https://<project-ref>.supabase.co/functions/v1/claude-proxy


const CLAUDE_ENDPOINT = "https://api.anthropic.com/v1/messages";
const CLAUDE_MODEL = "claude-sonnet-4-20250514";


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
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsFor(req) });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsFor(req), "Content-Type": "application/json" },
    });
  }

  if (rateLimited(req)) return new Response(JSON.stringify({ error: "Rate limit" }), { status: 429, headers: { ...corsFor(req), "Content-Type": "application/json" } });
  try {

    const body = await req.json().catch(() => ({}));
    const userPrompt = String(body.userPrompt || "");
    const systemPrompt = typeof body.systemPrompt === "string" ? body.systemPrompt : undefined;
    const maxTokens = Number(body.maxTokens || 4096);

    if (!userPrompt.trim() || userPrompt.length > 50000) {
      return new Response(JSON.stringify({ error: "Missing userPrompt" }), {
        status: 400,
        headers: { ...corsFor(req), "Content-Type": "application/json" },
      });
    }

    const apiKey = Deno.env.get("CLAUDE_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing CLAUDE_API_KEY secret" }), {
        status: 500,
        headers: { ...corsFor(req), "Content-Type": "application/json" },
      });
    }

    const claudeBody: Record<string, unknown> = {
      model: CLAUDE_MODEL,
      max_tokens: Number.isFinite(maxTokens) ? Math.min(Math.max(maxTokens, 64), 8192) : 4096,
      messages: [{ role: "user", content: userPrompt }],
    };
    if (systemPrompt?.trim()) claudeBody.system = systemPrompt.trim();

    const claudeRes = await fetch(CLAUDE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(claudeBody),
    });

    const data = await claudeRes.json().catch(() => ({}));
    if (!claudeRes.ok) {
      return new Response(JSON.stringify({ error: data?.error?.message || `Claude error ${claudeRes.status}` }), {
        status: claudeRes.status,
        headers: { ...corsFor(req), "Content-Type": "application/json" },
      });
    }

    const text = data?.content?.[0]?.text || "";
    return new Response(JSON.stringify({ text }), {
      status: 200,
      headers: { ...corsFor(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected proxy failure";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsFor(req), "Content-Type": "application/json" },
    });
  }
});

