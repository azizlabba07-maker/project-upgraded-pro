// Supabase Edge Function: openai-proxy
// Deploy: supabase functions deploy openai-proxy
// Secret: supabase secrets set OPENAI_API_KEY=...
// Authorization: signed-in Supabase JWT (verify_jwt = true in config.toml).
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json().catch(() => ({}));
    const userPrompt = String(body.userPrompt || "");
    const systemPrompt = typeof body.systemPrompt === "string" ? body.systemPrompt : undefined;
    const maxTokens = Math.min(Math.max(Number(body.maxTokens || 4096) || 4096, 64), 8192);
    if (!userPrompt.trim() || userPrompt.length > 50000) return json({ error: "Invalid userPrompt" }, 400);
    const apiKey = Deno.env.get("OPENAI_API_KEY");
    if (!apiKey) return json({ error: "Missing OPENAI_API_KEY secret" }, 500);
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
    if (!res.ok) return json({ error: data?.error?.message || `OpenAI error ${res.status}` }, res.status);
    return json({ result: data.choices?.[0]?.message?.content || "" });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected proxy failure" }, 500);
  }
});
