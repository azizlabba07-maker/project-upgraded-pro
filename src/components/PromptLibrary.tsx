import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PROMPT_LIBRARY, type PromptLibraryItem } from "@/data/promptLibraryData";
import { extractPromptVariables, fillPromptVariables, filterPromptLibrary, toAdobeStockPrompt } from "@/lib/promptLibrary";
import { copyTextSafely } from "@/lib/shared";

const FAVORITES_KEY = "prompt_library_favorites";
const IMPORTED_KEY = "prompt_library_imported";

function load<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(key) || "") as T; } catch { return fallback; }
}

export default function PromptLibrary() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [source, setSource] = useState("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => load(FAVORITES_KEY, []));
  const [imported, setImported] = useState<PromptLibraryItem[]>(() => load(IMPORTED_KEY, []));
  const [selected, setSelected] = useState<PromptLibraryItem | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [adobeMode, setAdobeMode] = useState(true);
  const [draft, setDraft] = useState({ title: "", prompt: "", sourceUrl: "" });

  useEffect(() => { localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem(IMPORTED_KEY, JSON.stringify(imported)); }, [imported]);

  const items = useMemo(() => [...imported, ...PROMPT_LIBRARY], [imported]);
  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);
  const sources = useMemo(() => [...new Set(items.map((i) => i.source))], [items]);
  const visible = useMemo(
    () => filterPromptLibrary(items, query, category, source, favoritesOnly, new Set(favorites)),
    [items, query, category, source, favoritesOnly, favorites],
  );
  const variables = selected ? extractPromptVariables(selected.prompt) : [];
  const finalPrompt = selected
    ? (adobeMode ? toAdobeStockPrompt(fillPromptVariables(selected.prompt, values)) : fillPromptVariables(selected.prompt, values))
    : "";

  const toggleFavorite = (id: string) =>
    setFavorites((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const importPrompt = () => {
    if (!draft.title.trim() || !draft.prompt.trim()) { toast.error("أدخل العنوان والبرومبت"); return; }
    setImported((prev) => [{
      id: `imported-${Date.now()}`, title: draft.title.trim(), prompt: draft.prompt.trim(),
      category: "مستورد يدوياً", source: "استيراد يدوي", sourceUrl: draft.sourceUrl.trim(),
      license: "حسب مصدره", tags: ["manual"],
    }, ...prev]);
    setDraft({ title: "", prompt: "", sourceUrl: "" });
    toast.success("تمت إضافة البرومبت");
  };

  const selectClass = "rounded-xl bg-slate-900 border border-white/10 px-3 py-2 text-sm text-white";

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20" dir="rtl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">مكتبة البرومبتات</h1>
          <p className="text-sm text-slate-400">{items.length} برومبتاً مختاراً لصور وفيديو وتسويق Adobe Stock</p>
        </div>
        <div className="flex gap-2 text-sm">
          <a className="rounded-xl bg-white/5 px-3 py-2 text-blue-300" href="https://prompts.chat" target="_blank" rel="noreferrer">prompts.chat ↗</a>
          <a className="rounded-xl bg-white/5 px-3 py-2 text-blue-300" href="https://godofprompt.ai/prompt-library" target="_blank" rel="noreferrer">God of Prompt ↗</a>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث…" className={`${selectClass} flex-1 min-w-52`} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass}>
          <option value="all">كل التصنيفات</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={source} onChange={(e) => setSource(e.target.value)} className={selectClass}>
          <option value="all">كل المصادر</option>
          {sources.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={() => setFavoritesOnly(!favoritesOnly)} className={`${selectClass} ${favoritesOnly ? "text-amber-300" : ""}`}>★ المفضلة</button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <div className="grid gap-3 sm:grid-cols-2">
          {visible.map((item) => (
            <article key={item.id} className="rounded-2xl border border-white/10 bg-slate-900/50 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-white" dir="auto">{item.title}</h2>
                <button onClick={() => toggleFavorite(item.id)} className={favorites.includes(item.id) ? "text-amber-300" : "text-slate-500"}>★</button>
              </div>
              <p className="line-clamp-4 text-sm text-slate-400" dir="auto">{item.prompt}</p>
              <div className="flex flex-wrap gap-1 text-[11px] text-slate-400">
                <span className="rounded-full bg-white/5 px-2 py-1">{item.category}</span>
                <span className="rounded-full bg-white/5 px-2 py-1">{item.source} · {item.license}</span>
              </div>
              <button onClick={() => { setSelected(item); setValues({}); }} className="rounded-xl bg-blue-600 px-3 py-2 text-sm font-medium text-white">استخدم وخصّص</button>
            </article>
          ))}
          {visible.length === 0 && <p className="text-slate-400">لا نتائج.</p>}
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-white/10 bg-slate-900/50 p-4 space-y-3">
            <h2 className="font-semibold text-white">{selected ? selected.title : "اختر برومبتاً"}</h2>
            {variables.map((name) => (
              <label key={name} className="block text-sm text-slate-300">
                {name}
                <input value={values[name] || ""} onChange={(e) => setValues({ ...values, [name]: e.target.value })}
                  className={`${selectClass} mt-1 w-full`} dir="auto" />
              </label>
            ))}
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={adobeMode} onChange={(e) => setAdobeMode(e.target.checked)} />
              تحويل إلى Adobe Stock
            </label>
            <textarea readOnly value={finalPrompt} rows={12} dir="auto" className={`${selectClass} w-full text-left`} />
            <button disabled={!selected} onClick={async () => toast.success(await copyTextSafely(finalPrompt) ? "تم النسخ" : "تعذر النسخ")}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40">نسخ البرومبت النهائي</button>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-900/50 p-4 space-y-3">
            <h2 className="font-semibold text-white">استيراد يدوي</h2>
            <p className="text-xs text-slate-400">لبرومبت اخترته بنفسك من God of Prompt أو غيره؛ لا تُنسخ المكتبة كاملة.</p>
            <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="العنوان" className={`${selectClass} w-full`} />
            <textarea value={draft.prompt} onChange={(e) => setDraft({ ...draft, prompt: e.target.value })} placeholder="البرومبت" rows={5} dir="auto" className={`${selectClass} w-full`} />
            <input value={draft.sourceUrl} onChange={(e) => setDraft({ ...draft, sourceUrl: e.target.value })} placeholder="رابط المصدر (اختياري)" dir="ltr" className={`${selectClass} w-full`} />
            <button onClick={importPrompt} className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-medium text-white">إضافة لمكتبتي</button>
          </section>
        </aside>
      </div>
    </div>
  );
}
