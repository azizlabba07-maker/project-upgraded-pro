import { useState } from "react";
import {
  addUserGeminiApiKey,
  getUserGeminiApiKey,
  getUserGeminiApiKeys,
  removeUserGeminiApiKey,
  setUserGeminiApiKey,
  validateAllGeminiApiKeys,
  validateGeminiApiKey,
} from "@/lib/gemini";
import { getClaudeApiKey, setClaudeApiKey, validateClaudeKey, isClaudeProxyEnabled } from "@/lib/claude";
import { getOpenAIApiKeys, addUserOpenAIApiKey, removeUserOpenAIApiKey, setOpenAIApiKeys, validateOpenAIApiKey } from "@/lib/openai";
import { toast } from "sonner";
import { clearFreeLLMConfig, getFreeLLMConfig, setFreeLLMConfig, validateFreeLLMAPI, FREELLM_PRESETS, parseFreeLLMKeys, type FreeLLMConfig } from "@/lib/freellmapi";

export default function ApiKeySettings() {
  const [geminiKey, setGeminiKeyState] = useState(getUserGeminiApiKey());
  const [geminiKeys, setGeminiKeys] = useState<string[]>(getUserGeminiApiKeys());
  const [showGemini, setShowGemini] = useState(false);
  const [savingGemini, setSavingGemini] = useState(false);
  const [checkingGeminiKeys, setCheckingGeminiKeys] = useState(false);
  const [geminiResult, setGeminiResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [geminiHealth, setGeminiHealth] = useState<Record<string, { status: string; message: string }>>({});

  const [claudeKey, setClaudeKeyState] = useState(getClaudeApiKey());
  const [showClaude, setShowClaude] = useState(false);
  const [savingClaude, setSavingClaude] = useState(false);
  const [claudeResult, setClaudeResult] = useState<{ ok: boolean; message: string } | null>(null);
  const proxyEnabled = isClaudeProxyEnabled();

  const [openaiKey, setOpenAIKeyState] = useState("");
  const [openaiKeys, setOpenAIKeys] = useState<string[]>(getOpenAIApiKeys());
  const [showOpenAI, setShowOpenAI] = useState(false);
  const [savingOpenAI, setSavingOpenAI] = useState(false);
  const [openaiResult, setOpenAIResult] = useState<{ ok: boolean; message: string } | null>(null);

  const [freeLLM, setFreeLLMState] = useState<FreeLLMConfig>(getFreeLLMConfig());
  const [showFreeLLM, setShowFreeLLM] = useState(false);
  const [freeLLMKeyInput, setFreeLLMKeyInput] = useState("");
  const [savingFreeLLM, setSavingFreeLLM] = useState(false);
  const [freeLLMResult, setFreeLLMResult] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSaveFreeLLM = async () => {
    setSavingFreeLLM(true);
    try {
      const saved = setFreeLLMConfig(freeLLM);
      setFreeLLMState(saved);
      const v = await validateFreeLLMAPI(saved);
      setFreeLLMResult(v);
      if (v.ok) toast.success("✅ تم حفظ وفحص FreeLLMAPI");
      else toast.error(v.message);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Base URL غير صالح";
      setFreeLLMResult({ ok: false, message: `❌ ${message}` });
      toast.error(message);
    } finally { setSavingFreeLLM(false); }
  };

  const notifyKeyUpdated = (hasKey: boolean) => {
    window.dispatchEvent(new CustomEvent("gemini-key-updated", { detail: { hasKey } }));
  };

  const handleAddGeminiKey = async () => {
    const trimmed = geminiKey.trim();
    if (!trimmed) return;
    
    // Split by commas or newlines and remove duplicates/empty
    const keysToProcess = Array.from(new Set(trimmed.split(/[\n,]+/).map(k => k.trim()).filter(Boolean)));
    if (keysToProcess.length === 0) return;

    setSavingGemini(true);
    let addedCount = 0;

    try {
      if (keysToProcess.length === 1) {
        // Single key behavior
        const v = await validateGeminiApiKey(keysToProcess[0]);
        setGeminiResult(v);
        if (!v.ok && !v.message.includes("صالح")) { toast.error(v.message); return; }
        
        const added = addUserGeminiApiKey(keysToProcess[0]);
        if (!added.added) {
          if (added.reason === "exists") toast.error("هذا المفتاح مضاف بالفعل.");
          else if (added.reason === "limit") toast.error("الحد الأقصى 50 مفتاح Gemini.");
          else toast.error("تعذر إضافة المفتاح.");
          return;
        }
        addedCount = 1;
        toast.success("✅ تم إضافة API جديد لـ Gemini!");
      } else {
        // Multiple keys behavior
        setGeminiResult(null);
        let limitReached = false;
        toast.info(`⏳ جاري فحص ${keysToProcess.length} مفاتيح...`);
        
        const results = await Promise.all(keysToProcess.map(k => validateGeminiApiKey(k)));
        
        for (let i = 0; i < keysToProcess.length; i++) {
          // If valid (or quota exceeded but valid auth) add it
          if (results[i].ok || results[i].message.includes("صالح") || results[i].message.includes("مستنفدة")) {
            const added = addUserGeminiApiKey(keysToProcess[i]);
            if (added.added) {
              addedCount++;
            } else if (added.reason === "limit") {
              limitReached = true;
              break;
            }
          }
        }
        
        if (addedCount > 0) {
          toast.success(`✅ تم إضافة ${addedCount} مفاتيح صالحة بنجاح!`);
          if (limitReached) toast.warning("⚠️ تم الوصول للحد الأقصى (50 مفتاح).");
          if (addedCount < keysToProcess.length) toast.error(`❌ تم تجاهل ${keysToProcess.length - addedCount} مفاتيح غير صالحة.`);
        } else {
          toast.error("❌ لم يتم إضافة أي مفتاح. جميع المفاتيح غير صالحة أو مضافة مسبقاً.");
        }
      }

      if (addedCount > 0) {
        setGeminiKeys(getUserGeminiApiKeys());
        setGeminiKeyState("");
        notifyKeyUpdated(true);
      }
    } finally { 
      setSavingGemini(false); 
    }
  };

  const handleSaveClaude = async () => {
    const trimmed = claudeKey.trim();
    if (proxyEnabled && !trimmed) {
      setClaudeResult({ ok: true, message: "✅ Proxy mode مفعّل. لا يلزم مفتاح Claude داخل المتصفح." });
      toast.success("Proxy mode مفعّل لـ Claude.");
      return;
    }
    if (!trimmed) { setClaudeApiKey(""); setClaudeKeyState(""); setClaudeResult(null); toast.success("تم إزالة مفتاح Claude."); return; }
    setSavingClaude(true);
    try {
      const v = await validateClaudeKey(trimmed);
      setClaudeResult(v);
      if (!v.ok && !v.message.startsWith("NETWORK:")) { toast.error(v.message); return; }
      setClaudeApiKey(trimmed);
      if (v.ok) toast.success("✅ تم حفظ مفتاح Claude API!");
      else toast.warning("حُفظ المفتاح، لكن تعذر التحقق منه الآن.");
    } finally { setSavingClaude(false); }
  };

  const handleAddOpenAIKey = async () => {
    const trimmed = openaiKey.trim();
    if (!trimmed) return;
    
    const keysToProcess = Array.from(new Set(trimmed.split(/[\n,]+/).map(k => k.trim()).filter(Boolean)));
    if (keysToProcess.length === 0) return;

    setSavingOpenAI(true);
    let addedCount = 0;

    try {
      if (keysToProcess.length === 1) {
        const v = await validateOpenAIApiKey(keysToProcess[0]);
        setOpenAIResult(v);
        if (!v.ok && !v.message.includes("صالح")) { toast.error(v.message); return; }
        
        const added = addUserOpenAIApiKey(keysToProcess[0]);
        if (!added.added) {
          if (added.reason === "exists") toast.error("هذا المفتاح مضاف بالفعل.");
          else if (added.reason === "limit") toast.error("الحد الأقصى 20 مفتاح OpenAI.");
          else toast.error("تعذر إضافة المفتاح.");
          return;
        }
        addedCount = 1;
        toast.success("✅ تم إضافة API جديد لـ OpenAI!");
      } else {
        setOpenAIResult(null);
        toast.info(`⏳ جاري فحص ${keysToProcess.length} مفاتيح...`);
        
        const results = await Promise.all(keysToProcess.map(k => validateOpenAIApiKey(k)));
        
        for (let i = 0; i < keysToProcess.length; i++) {
          if (results[i].ok || results[i].message.includes("صالح") || results[i].message.includes("مستنفدة")) {
            const added = addUserOpenAIApiKey(keysToProcess[i]);
            if (added.added) addedCount++;
          }
        }
        
        if (addedCount > 0) {
          toast.success(`✅ تم إضافة ${addedCount} مفاتيح OpenAI صالحة!`);
        } else {
          toast.error("❌ لم يتم إضافة أي مفتاح صالح.");
        }
      }

      if (addedCount > 0) {
        setOpenAIKeys(getOpenAIApiKeys());
        setOpenAIKeyState("");
      }
    } finally { 
      setSavingOpenAI(false); 
    }
  };

  const inputClass = "bg-card border-2 border-primary text-primary p-2.5 rounded-md font-mono text-xs focus:outline-none focus:box-glow-strong w-full";

  const handleCheckAllGeminiKeys = async () => {
    if (geminiKeys.length === 0) {
      toast.error("لا توجد مفاتيح Gemini للفحص.");
      return;
    }
    setCheckingGeminiKeys(true);
    try {
      const results = await validateAllGeminiApiKeys();
      const next: Record<string, { status: string; message: string }> = {};
      for (const r of results) {
        next[r.key] = { status: r.status, message: r.message };
      }
      setGeminiHealth(next);
      toast.success("✅ تم فحص جميع مفاتيح Gemini");
    } finally {
      setCheckingGeminiKeys(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in max-w-2xl mx-auto">
      {/* Gemini Key */}
      <div className="bg-card border-2 border-primary rounded-lg p-5 box-glow space-y-4">
        <h3 className="text-base font-semibold text-primary text-glow font-mono">🔑 Gemini API Key</h3>
        <div className="bg-primary/5 border border-primary/30 rounded-md p-4 space-y-2">
          <p className="text-secondary font-mono text-xs">مطلوب لـ: تحليل السوق، تحديث التراندات، مولد البرومبتات الأساسي.</p>
          <ol className="text-secondary font-mono text-[11px] list-decimal list-inside space-y-1">
            <li>افتح <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google AI Studio</a></li>
            <li>سجل الدخول بحساب Google</li>
            <li>اضغط "Create API Key" وانسخه هنا</li>
          </ol>
          <div className="bg-destructive/10 border border-destructive/30 rounded p-2">
            <p className="text-destructive font-mono text-[10px]">⚡ إذا ظهر خطأ 403، أزل قيود HTTP referrer من Google Cloud Console</p>
          </div>
        </div>
        <div className="flex gap-2 items-start">
          <textarea 
            value={showGemini ? geminiKey : geminiKey.replace(/./g, '•')} 
            onChange={(e) => setGeminiKeyState(e.target.value)} 
            placeholder="لصق مفتاح واحد، أو عدة مفاتيح (لكل سطر مفتاح)..." 
            className={`${inputClass} resize-y min-h-[42px] max-h-32 py-3`} 
            dir="ltr" 
            rows={geminiKey.includes('\n') ? 3 : 1}
          />
          <button
            onClick={handleAddGeminiKey}
            disabled={savingGemini || !geminiKey.trim()}
            className="gradient-primary text-primary-foreground px-3 rounded-md text-sm font-mono font-semibold transition-all shrink-0 disabled:opacity-40"
            aria-label="إضافة API جديد لـ Gemini"
            title="إضافة API جديد"
          >
            +
          </button>
          <button onClick={() => setShowGemini(!showGemini)} className="bg-card border-2 border-primary text-primary px-3 rounded-md text-xs font-mono hover:bg-primary/10 transition-all shrink-0">{showGemini ? "🙈" : "👁️"}</button>
        </div>
        {geminiKeys.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] text-secondary font-mono">
              النظام يستخدم المفاتيح بالتناوب (Round-Robin) تلقائياً، وينتقل للمفتاح التالي عند أي مشكلة حصة/صلاحية.
            </p>
            <div className="flex flex-wrap gap-2">
            {geminiKeys.map((key, index) => (
              <button
                key={`${key}-${index}`}
                type="button"
                onClick={() => {
                  removeUserGeminiApiKey(key);
                  const next = getUserGeminiApiKeys();
                  setGeminiKeys(next);
                  if (next.length === 0) notifyKeyUpdated(false);
                  toast.success("تم حذف مفتاح Gemini.");
                }}
                className="text-[10px] font-mono px-2 py-1 rounded border border-primary/30 bg-primary/10 text-primary hover:bg-destructive/10 hover:text-destructive hover:border-destructive/40 transition-colors"
                title="حذف هذا المفتاح"
              >
                API {index + 1} • {key.slice(0, 8)}...{key.slice(-4)} ×
              </button>
            ))}
            </div>
          </div>
        )}
        {geminiResult && <div className={`rounded-md p-2.5 font-mono text-xs border ${geminiResult.ok ? "bg-primary/10 border-primary/30 text-primary" : "bg-destructive/10 border-destructive/30 text-destructive"}`}>{geminiResult.message}</div>}
        <div className="flex gap-3">
          <button onClick={handleAddGeminiKey} disabled={savingGemini || !geminiKey.trim()} className="flex-1 gradient-primary text-primary-foreground py-2.5 rounded-md font-mono text-xs font-semibold box-glow-strong hover:scale-[1.02] transition-all disabled:opacity-40">{savingGemini ? "⏳ جارِ الإضافة..." : "💾 إضافة Gemini API"}</button>
          <button onClick={handleCheckAllGeminiKeys} disabled={checkingGeminiKeys || geminiKeys.length === 0} className="bg-card border-2 border-primary text-primary px-4 py-2.5 rounded-md font-mono text-xs font-semibold hover:bg-primary/10 transition-all disabled:opacity-40">
            {checkingGeminiKeys ? "⏳" : "🧪 فحص الكل"}
          </button>
          {geminiKeys.length > 0 && <button onClick={() => { setGeminiKeyState(""); setUserGeminiApiKey(""); setGeminiKeys([]); setGeminiResult(null); notifyKeyUpdated(false); toast.success("تمت إزالة كل مفاتيح Gemini."); }} className="bg-card border-2 border-destructive text-destructive px-4 py-2.5 rounded-md font-mono text-xs font-semibold hover:bg-destructive/10 transition-all">🗑️</button>}
        </div>
        {Object.keys(geminiHealth).length > 0 && (
          <div className="space-y-1">
            {geminiKeys.map((key) => {
              const h = geminiHealth[key];
              if (!h) return null;
              const badge =
                h.status === "valid" ? "✅ صالح" :
                h.status === "quota" ? "⚠️ حصة منتهية" :
                h.status === "auth" ? "❌ مقيّد/غير صالح" :
                h.status === "network" ? "🌐 شبكة" : "❔ غير معروف";
              return (
                <div key={`health-${key}`} className="text-[10px] font-mono text-secondary bg-primary/5 border border-primary/20 rounded px-2 py-1">
                  {key.slice(0, 8)}...{key.slice(-4)} — {badge}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Claude Key */}
      <div className="bg-card border-2 border-accent rounded-lg p-5 box-glow-gold space-y-4">
        <h3 className="text-base font-semibold text-accent text-glow-gold font-mono">✦ Claude API Key</h3>
        <div className="bg-accent/5 border border-accent/30 rounded-md p-4 space-y-2">
          <p className="text-secondary font-mono text-xs">مطلوب لـ: مولد البرومبتات المتقدم، SEO Bundle، الكلمات المفتاحية المتقدمة.</p>
          {proxyEnabled && (
            <div className="bg-primary/10 border border-primary/30 rounded p-2">
              <p className="text-primary font-mono text-[10px]">
                ✅ Proxy mode مفعّل: الطلبات تمر عبر Backend آمن، لذلك لا تحتاج وضع مفتاح Claude هنا.
              </p>
            </div>
          )}
          <ol className="text-secondary font-mono text-[11px] list-decimal list-inside space-y-1">
            <li>افتح <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer" className="text-accent underline">Anthropic Console</a></li>
            <li>سجل الدخول أو أنشئ حساباً مجانياً</li>
            <li>اذهب إلى Settings → API Keys → Create Key</li>
          </ol>
        </div>
        <div className="flex gap-2">
          <input type={showClaude ? "text" : "password"} value={claudeKey} onChange={(e) => setClaudeKeyState(e.target.value)} placeholder="sk-ant-api03-..." className={inputClass} dir="ltr" />
          <button onClick={() => setShowClaude(!showClaude)} className="bg-card border-2 border-accent text-accent px-3 rounded-md text-xs font-mono hover:bg-accent/10 transition-all shrink-0">{showClaude ? "🙈" : "👁️"}</button>
        </div>
        {claudeResult && <div className={`rounded-md p-2.5 font-mono text-xs border ${claudeResult.ok ? "bg-accent/10 border-accent/30 text-accent" : "bg-destructive/10 border-destructive/30 text-destructive"}`}>{claudeResult.message}</div>}
        <div className="flex gap-3">
          <button onClick={handleSaveClaude} disabled={savingClaude || (!proxyEnabled && !claudeKey.trim())} className="flex-1 gradient-primary text-primary-foreground py-2.5 rounded-md font-mono text-xs font-semibold box-glow-strong hover:scale-[1.02] transition-all disabled:opacity-40">{savingClaude ? "⏳ جارِ الحفظ..." : proxyEnabled ? "🛡️ تفعيل Proxy Mode" : "💾 حفظ Claude Key"}</button>
          {getClaudeApiKey() && <button onClick={() => { setClaudeKeyState(""); setClaudeApiKey(""); setClaudeResult(null); toast.success("تم الإزالة."); }} className="bg-card border-2 border-destructive text-destructive px-4 py-2.5 rounded-md font-mono text-xs font-semibold hover:bg-destructive/10 transition-all">🗑️</button>}
        </div>
      </div>

      {/* OpenAI Key */}
      <div className="bg-card border-2 border-[#10a37f] rounded-lg p-5 box-glow space-y-4" style={{ boxShadow: '0 0 15px rgba(16, 163, 127, 0.2)' }}>
        <h3 className="text-base font-semibold text-[#10a37f] font-mono" style={{ textShadow: '0 0 10px rgba(16, 163, 127, 0.4)' }}>🧠 OpenAI API Key</h3>
        <div className="bg-[#10a37f]/5 border border-[#10a37f]/30 rounded-md p-4 space-y-2">
          <p className="text-secondary font-mono text-xs">مطلوب لـ: التحليل الاحتياطي (Fallback) في "معالج الدفعات" عند نفاذ حصة Gemini.</p>
          <div className="bg-primary/10 border border-primary/30 rounded p-2 mb-2">
            <p className="text-primary font-mono text-[10px]">✨ يدعم الآن تعدد المفاتيح والتحليل البصري (Vision) تلقائياً.</p>
          </div>
          <ol className="text-secondary font-mono text-[11px] list-decimal list-inside space-y-1">
            <li>افتح <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer" className="text-[#10a37f] underline">OpenAI Platform</a></li>
            <li>قم بتعبئة رصيد حسابك (مطلوب للـ API)</li>
            <li>قم بإنشاء "Secret Key" جديد والصقه هنا</li>
          </ol>
        </div>
        <div className="flex gap-2 items-start">
          <textarea 
            value={showOpenAI ? openaiKey : openaiKey.replace(/./g, '•')} 
            onChange={(e) => setOpenAIKeyState(e.target.value)} 
            placeholder="لصق مفتاح واحد، أو عدة مفاتيح (لكل سطر مفتاح)..." 
            className={`${inputClass.replace('border-primary', 'border-[#10a37f]').replace('text-primary', 'text-[#10a37f]')} resize-y min-h-[42px] max-h-32 py-3`} 
            dir="ltr" 
            rows={openaiKey.includes('\n') ? 3 : 1}
          />
          <button
            onClick={handleAddOpenAIKey}
            disabled={savingOpenAI || !openaiKey.trim()}
            className="bg-[#10a37f] text-white px-3 rounded-md text-sm font-mono font-semibold transition-all shrink-0 disabled:opacity-40"
            aria-label="إضافة API جديد لـ OpenAI"
          >
            +
          </button>
          <button onClick={() => setShowOpenAI(!showOpenAI)} className="bg-card border-2 border-[#10a37f] text-[#10a37f] px-3 rounded-md text-xs font-mono hover:bg-[#10a37f]/10 transition-all shrink-0">{showOpenAI ? "🙈" : "👁️"}</button>
        </div>
        {openaiKeys.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] text-secondary font-mono">
              سيتم استخدام هذه المفاتيح كبديل (Fallback) لـ Gemini عند الحاجة.
            </p>
            <div className="flex flex-wrap gap-2">
            {openaiKeys.map((key, index) => (
              <button
                key={`${key}-${index}`}
                type="button"
                onClick={() => {
                  removeUserOpenAIApiKey(key);
                  setOpenAIKeys(getOpenAIApiKeys());
                  toast.success("تم حذف مفتاح OpenAI.");
                }}
                className="text-[10px] font-mono px-2 py-1 rounded border border-[#10a37f]/30 bg-[#10a37f]/10 text-[#10a37f] hover:bg-destructive/10 hover:text-destructive hover:border-destructive/40 transition-colors"
                title="حذف هذا المفتاح"
              >
                API {index + 1} • {key.slice(0, 8)}...{key.slice(-4)} ×
              </button>
            ))}
            </div>
          </div>
        )}
        {openaiResult && <div className={`rounded-md p-2.5 font-mono text-xs border ${openaiResult.ok ? "bg-[#10a37f]/10 border-[#10a37f]/30 text-[#10a37f]" : "bg-destructive/10 border-destructive/30 text-destructive"}`}>{openaiResult.message}</div>}
        <div className="flex gap-3">
          <button onClick={handleAddOpenAIKey} disabled={savingOpenAI || !openaiKey.trim()} className="flex-1 bg-[#10a37f] text-white py-2.5 rounded-md font-mono text-xs font-semibold hover:opacity-90 transition-all disabled:opacity-40" style={{ boxShadow: '0 0 15px rgba(16, 163, 127, 0.4)' }}>{savingOpenAI ? "⏳ جارِ الإضافة..." : "💾 إضافة OpenAI API"}</button>
          {openaiKeys.length > 0 && <button onClick={() => { setOpenAIKeyState(""); setOpenAIApiKeys([]); setOpenAIKeys([]); setOpenAIResult(null); toast.success("تمت إزالة كل مفاتيح OpenAI."); }} className="bg-card border-2 border-destructive text-destructive px-4 py-2.5 rounded-md font-mono text-xs font-semibold hover:bg-destructive/10 transition-all">🗑️</button>}
        </div>
      </div>

      {/* FreeLLMAPI */}
      <div className="bg-card border-2 border-purple-500 rounded-lg p-5 space-y-4">
        <h3 className="text-base font-semibold text-purple-400 font-mono">🆓 FreeLLMAPI</h3>
        <p className="text-secondary font-mono text-xs">
          بروكسي OpenAI-compatible يجمع حصص مزودين مجانيين مع fallback وتوجيه Vision. شغّله محلياً أو على خادم HTTPS خاص بك، ولا تنشر المفتاح الموحد.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {FREELLM_PRESETS.map((preset) => (
            <div key={preset.id} className="border border-purple-500/30 rounded-md p-2 space-y-1">
              <button type="button"
                onClick={() => { setFreeLLMState({ ...freeLLM, baseUrl: preset.baseUrl, model: preset.model, apiKey: "", apiKeys: [], enabled: true }); setFreeLLMResult(null); }}
                className="w-full text-right font-mono text-xs text-purple-300 hover:text-purple-100">
                {preset.name}
              </button>
              <p className="text-secondary font-mono text-[10px]">{preset.note}</p>
              <a href={preset.keyUrl} target="_blank" rel="noopener noreferrer" className="text-purple-400 underline font-mono text-[10px]">الحصول على مفتاح</a>
            </div>
          ))}
        </div>
        <input value={freeLLM.baseUrl} onChange={(e) => setFreeLLMState({ ...freeLLM, baseUrl: e.target.value })}
          placeholder="http://localhost:3001/v1" className={inputClass} dir="ltr" />
        <div className="flex gap-2 items-start">
          <textarea value={showFreeLLM ? freeLLMKeyInput : freeLLMKeyInput.replace(/./g, "•")}
            onChange={(e) => setFreeLLMKeyInput(e.target.value)}
            placeholder="لصق مفتاح واحد، أو عدة مفاتيح (لكل سطر مفتاح)..."
            className={`${inputClass} resize-y min-h-[42px] max-h-32 py-3`} dir="ltr"
            rows={freeLLMKeyInput.includes("\n") ? 3 : 1} />
          <button type="button" aria-label="إضافة مفاتيح"
            onClick={() => { const keys = parseFreeLLMKeys([...freeLLM.apiKeys, freeLLMKeyInput].join("\n")); setFreeLLMState({ ...freeLLM, apiKeys: keys, apiKey: keys[0] || "" }); setFreeLLMKeyInput(""); }}
            disabled={!freeLLMKeyInput.trim()}
            className="bg-purple-600 text-white px-3 rounded-md text-sm font-mono font-semibold shrink-0 disabled:opacity-40">+</button>
          <button onClick={() => setShowFreeLLM(!showFreeLLM)} className="bg-card border-2 border-purple-500 text-purple-400 px-3 rounded-md text-xs font-mono shrink-0">{showFreeLLM ? "🙈" : "👁️"}</button>
        </div>
        {freeLLM.apiKeys.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] text-secondary font-mono">يُجرَّب كل مفتاح تلقائياً عند انتهاء حصة أو رفض مفتاح. اضغط مفتاحاً لحذفه.</p>
            <div className="flex flex-wrap gap-2">
              {freeLLM.apiKeys.map((key, index) => (
                <button key={`${key}-${index}`} type="button" title="حذف هذا المفتاح"
                  onClick={() => { const keys = freeLLM.apiKeys.filter((k) => k !== key); setFreeLLMState({ ...freeLLM, apiKeys: keys, apiKey: keys[0] || "" }); }}
                  className="text-[10px] font-mono px-2 py-1 rounded border border-purple-500/30 bg-purple-500/10 text-purple-300 hover:bg-destructive/10 hover:text-destructive">
                  API {index + 1} • {key.slice(0, 8)}...{key.slice(-4)} ×
                </button>
              ))}
            </div>
          </div>
        )}
        <input value={freeLLM.model} onChange={(e) => setFreeLLMState({ ...freeLLM, model: e.target.value })}
          placeholder="auto" className={inputClass} dir="ltr" />
        <label className="flex items-center gap-2 text-secondary font-mono text-xs">
          <input type="checkbox" checked={freeLLM.enabled} onChange={(e) => setFreeLLMState({ ...freeLLM, enabled: e.target.checked })} />
          تفعيل FreeLLMAPI لتحليل الصور
        </label>
        <label className="flex items-center gap-2 text-secondary font-mono text-xs">
          <input type="checkbox" checked={freeLLM.preferFirst} onChange={(e) => setFreeLLMState({ ...freeLLM, preferFirst: e.target.checked })} />
          استخدمه أولاً، ثم Gemini/OpenAI عند الفشل
        </label>
        {freeLLMResult && <div className={`rounded-md p-2.5 font-mono text-xs border ${freeLLMResult.ok ? "bg-purple-500/10 border-purple-500/30 text-purple-300" : "bg-destructive/10 border-destructive/30 text-destructive"}`}>{freeLLMResult.message}</div>}
        <div className="flex gap-3">
          <button onClick={handleSaveFreeLLM} disabled={savingFreeLLM || freeLLM.apiKeys.length === 0} className="flex-1 bg-purple-600 text-white py-2.5 rounded-md font-mono text-xs font-semibold hover:opacity-90 disabled:opacity-40">
            {savingFreeLLM ? "⏳ جارِ الفحص..." : "💾 حفظ وفحص FreeLLMAPI"}
          </button>
          {freeLLM.apiKeys.length > 0 && <button onClick={() => { clearFreeLLMConfig(); setFreeLLMKeyInput(""); setFreeLLMState(getFreeLLMConfig()); setFreeLLMResult(null); toast.success("تمت إزالة FreeLLMAPI."); }} className="bg-card border-2 border-destructive text-destructive px-4 py-2.5 rounded-md font-mono text-xs font-semibold">🗑️</button>}
        </div>
      </div>

      {/* Status */}
      <div className="bg-card border-2 border-primary rounded-lg p-4 box-glow">
        <h4 className="text-sm font-semibold text-primary font-mono mb-3">📊 حالة المفاتيح</h4>
        <div className="space-y-2 font-mono text-xs">
          <div className="flex items-center gap-2">
            <span className={geminiKeys.length > 0 ? "text-primary" : "text-destructive"}>{geminiKeys.length > 0 ? "✅" : "⚠️"}</span>
            <span className="text-secondary">Gemini: {geminiKeys.length > 0 ? `مفعّل — ${geminiKeys.length} API` : "غير مفعّل"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={(proxyEnabled || getClaudeApiKey()) ? "text-accent" : "text-destructive"}>{(proxyEnabled || getClaudeApiKey()) ? "✅" : "⚠️"}</span>
            <span className="text-secondary">Claude: {proxyEnabled ? "Proxy mode مفعّل — Backend آمن" : getClaudeApiKey() ? "مفعّل — المولد المتقدم، SEO Bundle" : "غير مفعّل"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={openaiKeys.length > 0 ? "text-accent" : "text-destructive"}>{openaiKeys.length > 0 ? "✅" : "⚠️"}</span>
            <span className="text-secondary">OpenAI: {openaiKeys.length > 0 ? `مفعّل — ${openaiKeys.length} API (Fallback/Vision)` : "غير مفعّل"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={freeLLM.enabled && freeLLM.apiKeys.length ? "text-purple-400" : "text-destructive"}>{freeLLM.enabled && freeLLM.apiKeys.length ? "✅" : "⚠️"}</span>
            <span className="text-secondary">FreeLLMAPI: {freeLLM.enabled && freeLLM.apiKeys.length ? `مفعّل — ${freeLLM.apiKeys.length} API — ${freeLLM.model}${freeLLM.preferFirst ? " (أولاً)" : ""}` : "غير مفعّل"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
