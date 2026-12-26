import type { PromptLibraryItem } from "@/data/promptLibraryData";

export function extractPromptVariables(prompt: string): string[] {
  const found = new Set<string>();
  for (const match of prompt.matchAll(/\{\{\s*([^{}]+?)\s*\}\}|\[([a-z][a-z0-9 _-]{1,40})\]/gi)) {
    const name = (match[1] || match[2] || "").trim();
    if (name) found.add(name);
  }
  return [...found];
}

export function fillPromptVariables(prompt: string, values: Record<string, string>): string {
  let out = prompt;
  for (const [name, value] of Object.entries(values)) {
    if (!value.trim()) continue;
    out = out.split(`{{${name}}}`).join(value.trim());
    out = out.replace(new RegExp(`\\[${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\]`, "gi"), value.trim());
  }
  return out;
}

export function toAdobeStockPrompt(prompt: string): string {
  return `${prompt.trim()}

Adobe Stock adaptation:
- Commercial stock use; clear subject and useful copy space.
- Avoid people, faces, hands, embedded text, logos, brands, artist names, and protected characters.
- Also return: title (55-70 characters, no commas), 49 keywords ordered by buyer intent (strongest first, no duplicates), Adobe Stock category, and IP/quality risks.`;
}

export function filterPromptLibrary(
  items: PromptLibraryItem[],
  query: string,
  category: string,
  source: string,
  favoritesOnly: boolean,
  favorites: Set<string>,
): PromptLibraryItem[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) =>
    (category === "all" || item.category === category) &&
    (source === "all" || item.source === source) &&
    (!favoritesOnly || favorites.has(item.id)) &&
    (!q || `${item.title} ${item.prompt} ${item.category} ${item.tags.join(" ")}`.toLowerCase().includes(q)),
  );
}
