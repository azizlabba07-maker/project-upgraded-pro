import type { AnalysisResult } from "../types";

// Official Adobe Stock CSV: Filename,Title,Keywords,Category,Releases
// Category is numeric; title <=70 chars without commas; <=50 keywords.
export const ADOBE_CATEGORY_IDS: Record<string, number> = {
  "Animals": 1, "Buildings and Architecture": 2, "Business": 3, "Drinks": 4,
  "Environment": 5, "States of Mind": 6, "Food": 7, "Graphic Resources": 8,
  "Hobbies and Leisure": 9, "Industry": 10, "Landscapes": 11, "Lifestyle": 12,
  "People": 13, "Plants and Flowers": 14, "Culture and Religion": 15,
  "Science": 16, "Social Issues": 17, "Sports": 18, "Technology": 19,
  "Transport and Infrastructure": 20, "Travel": 21,
};

const cell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

export function cleanAdobeTitle(title: string): string {
  const clean = title.replace(/[,;:"“”'’()[\]{}<>|\\/@#$%^&*_+=~`!?]/g, " ")
    .replace(/\s+/g, " ").trim();
  if (clean.length <= 70) return clean;
  return clean.slice(0, 70).replace(/\s+\S*$/, "").trim();
}

export function buildAdobeCsv(results: AnalysisResult[]): { csv: string; issues: string[] } {
  const issues: string[] = [];
  const seenTitles = new Set<string>();
  const rows = results.map((r) => {
    const filename = r.filename || r.name;
    if (filename.length > 30) issues.push(`${filename}: اسم الملف أطول من حد Adobe (30 حرفاً)`);
    const title = cleanAdobeTitle(r.title);
    if (!title) issues.push(`${filename}: عنوان فارغ`);
    if (seenTitles.has(title.toLowerCase())) issues.push(`${filename}: عنوان مكرر`);
    seenTitles.add(title.toLowerCase());
    const keywords = [...new Set(r.keywords.map(k => k.trim().toLowerCase()).filter(Boolean))].slice(0, 50);
    if (keywords.length < 5) issues.push(`${filename}: كلمات مفتاحية قليلة (${keywords.length})`);
    const category = ADOBE_CATEGORY_IDS[r.category];
    if (!category) issues.push(`${filename}: فئة غير معروفة "${r.category}" — استُخدمت Graphic Resources`);
    return [cell(filename), cell(title), cell(keywords.join(",")), category || 8, cell("")].join(",");
  });
  return { csv: ["Filename,Title,Keywords,Category,Releases", ...rows].join("\n"), issues };
}

export function exportToCsv(results: AnalysisResult[]): string[] {
  const { csv, issues } = buildAdobeCsv(results);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `adobe_stock_${new Date().toISOString().slice(0, 10)}_${results.length}files.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 100);
  return issues;
}
