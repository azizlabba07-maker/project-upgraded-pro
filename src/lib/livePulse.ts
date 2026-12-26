import type { MarketTrend } from "@/data/marketData";
import { StatsService } from "./StatsService";

export interface SourcePulse {
  name: string;
  url: string;
  status: "live" | "delayed" | "manual";
  impact: number;
  delta: number;
  detectedTopic: string;
  lastChecked: string;
  trend: "up" | "down" | "stable";
  confidence: number;
}

// Reference links only. Nothing here is fetched, so nothing is labelled live
// and no impact/delta/confidence is invented.
export const TRACKED_SOURCES = [
  { name: "Adobe Stock Contributor", url: "https://stock.adobe.com/contributor" },
  { name: "Google Trends", url: "https://trends.google.com" },
  { name: "Pinterest Trends", url: "https://www.pinterest.com/trends/" },
  { name: "Behance", url: "https://www.behance.net" },
];

export function createSourcePulse(trends: MarketTrend[]): SourcePulse[] {
  const top = [...trends].sort((a, b) => StatsService.getTrendScore(b) - StatsService.getTrendScore(a))[0];
  return TRACKED_SOURCES.map((source) => ({
    name: source.name,
    url: source.url,
    status: "manual" as const,
    impact: 0,
    delta: 0,
    detectedTopic: top?.topic || "—",
    lastChecked: "غير مفحوص تلقائياً",
    trend: "stable" as const,
    confidence: 0,
  }));
}

/** No fake jitter: local estimates stay exactly as labelled. */
export function pulseLocalTrends(trends: MarketTrend[]): MarketTrend[] {
  return trends;
}

const CACHE_KEY = "market_pulse_cache_v1";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

export function parseMarketPulse(data: any): MarketTrend[] | null {
  if (!data?.success || data.source !== "google_trends_rss" || !Array.isArray(data.trends)) return null;
  const trends = data.trends
    .filter((t: any) => t?.topic && Number.isFinite(t.searches))
    .map((t: any) => ({
      topic: String(t.topic),
      demand: ["high", "medium", "low"].includes(t.demand) ? t.demand : "low",
      competition: "medium" as const, // unknown from RSS; never invented per-topic
      profitability: 0, // unknown from RSS
      category: "Google Trends",
      searches: Number(t.searches),
    }));
  return trends.length ? trends : null;
}

/**
 * Real trends only: Google Trends RSS via the market-pulse Edge Function.
 * Returns null when not deployed/unreachable so UI keeps labelled estimates.
 */
export async function fetchMarketPulseFromBackend(): Promise<MarketTrend[] | null> {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.trends;
  } catch { /* ignore */ }

  const explicit = (import.meta as any).env?.VITE_MARKET_PULSE_URL as string | undefined;
  const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined;
  const url = explicit?.trim() || (supabaseUrl?.includes("supabase.co")
    ? `${supabaseUrl.replace(/\/$/, "")}/functions/v1/market-pulse`
    : "");
  if (!url) return null;

  try {
    const anonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined;
    const res = await fetch(url, { headers: anonKey ? { apikey: anonKey } : {} });
    if (!res.ok) return null;
    const trends = parseMarketPulse(await res.json());
    if (trends) {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), trends })); } catch { /* ignore */ }
    }
    return trends;
  } catch {
    return null;
  }
}
