/**
 * Real, free global data sources. Every value carries its source and fetch
 * time; on failure we return null ("unavailable") — never invented numbers.
 * - Wikimedia Pageviews: public interest proxy (no key).
 * - GDELT: global news article volume, updated every 15 min (no key).
 * - Pixabay: result count as a competition proxy (user's own free key).
 * Google Trends RSS is served by the market-pulse Supabase function
 * (see livePulse.ts). Adobe publishes no contributor sales/search API,
 * so no Adobe demand/profit figure can be "real" — estimates must be
 * labelled as internal estimates.
 */
export interface RealMetric {
  source: string;
  query: string;
  value: number;
  unit: string;
  fetchedAt: string;
}

const TTL_MS = 6 * 60 * 60 * 1000;

function cacheGet(key: string): RealMetric | null {
  try {
    const raw = localStorage.getItem(`real_metric_${key}`);
    if (!raw) return null;
    const m = JSON.parse(raw) as RealMetric;
    return Date.now() - Date.parse(m.fetchedAt) < TTL_MS ? m : null;
  } catch { return null; }
}
function cacheSet(key: string, m: RealMetric) {
  try { localStorage.setItem(`real_metric_${key}`, JSON.stringify(m)); } catch { /* ignore */ }
}

export function parseWikimediaViews(json: unknown): number | null {
  const items = (json as { items?: Array<{ views?: number }> })?.items;
  if (!Array.isArray(items) || items.length === 0) return null;
  return items.reduce((s, i) => s + (typeof i.views === "number" ? i.views : 0), 0);
}

export function parseGdeltCount(json: unknown): number | null {
  const arts = (json as { articles?: unknown[] })?.articles;
  return Array.isArray(arts) ? arts.length : null;
}

export function parsePixabayTotal(json: unknown): number | null {
  const t = (json as { totalHits?: number })?.totalHits;
  return typeof t === "number" ? t : null;
}

async function fetchMetric(
  key: string, source: string, query: string, unit: string,
  url: string, parse: (j: unknown) => number | null,
): Promise<RealMetric | null> {
  const cached = cacheGet(key);
  if (cached) return cached;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const value = parse(await res.json());
    if (value === null) return null;
    const m: RealMetric = { source, query, value, unit, fetchedAt: new Date().toISOString() };
    cacheSet(key, m);
    return m;
  } catch { return null; }
}

/** Wikipedia page views for a topic over the last 30 days (interest proxy). */
export function wikimediaInterest(topic: string): Promise<RealMetric | null> {
  const title = encodeURIComponent(topic.trim().replace(/\s+/g, "_"));
  const end = new Date(); const start = new Date(Date.now() - 30 * 864e5);
  const fmt = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "") + "00";
  return fetchMetric(`wiki_${title}`, "Wikimedia Pageviews", topic, "views/30d",
    `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/all-agents/${title}/daily/${fmt(start)}/${fmt(end)}`,
    parseWikimediaViews);
}

/** GDELT global news articles mentioning the topic in the last 7 days. */
export function gdeltNewsVolume(topic: string): Promise<RealMetric | null> {
  const q = encodeURIComponent(`"${topic.trim()}"`);
  return fetchMetric(`gdelt_${q}`, "GDELT", topic, "articles/7d",
    `https://api.gdeltproject.org/api/v2/doc/doc?query=${q}&mode=artlist&maxrecords=250&timespan=7d&format=json`,
    parseGdeltCount);
}

/** Pixabay result count (competition proxy). Needs the user's free Pixabay key. */
export function pixabayCompetition(topic: string, apiKey: string): Promise<RealMetric | null> {
  if (!apiKey) return Promise.resolve(null);
  const q = encodeURIComponent(topic.trim());
  return fetchMetric(`pixabay_${q}`, "Pixabay", topic, "results",
    `https://pixabay.com/api/?key=${encodeURIComponent(apiKey)}&q=${q}&per_page=3`,
    parsePixabayTotal);
}
