import { z } from "zod";

/** One strict schema for every AI provider's Adobe Stock output. */
export const AdobeOutputSchema = z.object({
  title: z.string().min(10).max(70).refine((t) => !t.includes(","), "title must not contain commas"),
  keywords: z.array(z.string().min(2)).min(5).max(50),
  category: z.number().int().min(1).max(21),
});
export type AdobeOutput = z.infer<typeof AdobeOutputSchema>;

/** Validate + repair common AI mistakes; returns null if unusable. */
export function parseAdobeOutput(raw: unknown): AdobeOutput | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const title = typeof r.title === "string"
    ? r.title.replace(/,/g, " ").replace(/\s+/g, " ").trim().slice(0, 70).replace(/\s+\S*$/, "")
    : "";
  const kwRaw = Array.isArray(r.keywords) ? r.keywords
    : typeof r.keywords === "string" ? r.keywords.split(",") : [];
  const seen = new Set<string>(); const keywords: string[] = [];
  for (const k of kwRaw) {
    const v = String(k).trim().toLowerCase();
    if (v.length >= 2 && !seen.has(v)) { seen.add(v); keywords.push(v); }
    if (keywords.length === 50) break;
  }
  const category = typeof r.category === "number" ? Math.round(r.category) : 8;
  const parsed = AdobeOutputSchema.safeParse({ title, keywords, category });
  return parsed.success ? parsed.data : null;
}
