// Real trends only: Google Trends RSS. No invented competition/profitability.
// Deploy: supabase functions deploy market-pulse

function parseRss(xml: string): { topic: string; traffic: number }[] {
  const items: { topic: string; traffic: number }[] = [];
  for (const part of xml.split("</item>")) {
    if (!part.includes("<item>")) continue;
    const title = part.match(/<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?<\/title>/i)?.[1]?.trim();
    const trafficRaw = part.match(/<ht:approx_traffic>([^<]+)<\/ht:approx_traffic>/i)?.[1];
    const traffic = parseInt((trafficRaw || "").replace(/[,\s+]/g, ""), 10);
    if (title && title.length < 80 && Number.isFinite(traffic)) items.push({ topic: title, traffic });
  }
  return items.slice(0, 20);
}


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
  if (rateLimited(req, 60)) return new Response(JSON.stringify({ error: "Rate limit" }), { status: 429, headers: { ...corsFor(req), "Content-Type": "application/json" } });
  const geoParam = new URL(req.url).searchParams.get("geo") || "US";
  const geo = /^[A-Z]{2}$/.test(geoParam) ? geoParam : "US";
  try {
    const res = await fetch(`https://trends.google.com/trending/rss?geo=${geo}`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; StockPulse/1.0)" },
    });
    if (!res.ok) throw new Error(`Google Trends RSS ${res.status}`);
    const items = parseRss(await res.text());
    if (!items.length) throw new Error("Google Trends RSS returned no items");
    const max = Math.max(...items.map((i) => i.traffic), 1);
    return new Response(JSON.stringify({
      success: true,
      geo,
      source: "google_trends_rss",
      fetchedAt: new Date().toISOString(),
      trends: items.map((i) => ({
        topic: i.topic,
        searches: i.traffic,
        demand: i.traffic >= 100000 || i.traffic / max >= 0.7 ? "high" : i.traffic >= 20000 ? "medium" : "low",
      })),
    }), { headers: { ...corsFor(req), "Content-Type": "application/json", "Cache-Control": "public, max-age=21600" } });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error instanceof Error ? error.message : "fetch failed" }),
      { status: 502, headers: { ...corsFor(req), "Content-Type": "application/json" } });
  }
});
