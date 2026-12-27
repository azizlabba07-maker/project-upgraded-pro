import { useState, useCallback, useRef, useEffect } from "react";
import { toast } from "sonner";
import { analyzeImageForStock } from "@/lib/analyze";
import { extractVideoFrame, downscaleImageFile } from "@/lib/videoUtils";
import { exportToCsv } from "@/lib/csvExport";
import { type AnalysisResult, type VideoFile } from "../types";
import { copyTextSafely } from "@/lib/shared";
import { hasAnyApiKey } from "@/lib/gemini";
import { MAX_QUEUE_ATTEMPTS, QUEUE_CONCURRENCY, isTransientQueueError, persistQueueJobs, queueRetryDelayMs, recoverPersistedJobs, sleepUnlessCancelled } from "@/lib/metadataQueue";
import { validateBatchDiversity } from "@/lib/adobeStockCompliance";
import { loadQueueJobs, saveQueueJobs } from "@/lib/queueDb";

// Modular Components
import DropZone from "./DropZone";
import StatsBar from "./StatsBar";
import ApiKeyModal from "./ApiKeyModal";
import ShinyText from "./animations/ShinyText";
import { KeywordOverlapChecker } from "./KeywordOverlapChecker";
import { findSimilar, measureFrame } from "@/lib/imageQuality";

/**
 * 🚀 Adobe Stock Batch Processor Pro
 * Optimized for high-concurrency and deep visual analysis.
 */
export default function BatchProcessor() {
  const [videos, setVideos] = useState<VideoFile[]>(() => {
    try {
      const saved = localStorage.getItem("batch_processor_results_v2");
      return saved ? recoverPersistedJobs(JSON.parse(saved)) : [];
    } catch { return []; }
  });
  
  const [processing, setProcessing] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [riskFilter, setRiskFilter] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const cancelRef = useRef(false);
  const videosRef = useRef(videos);

  useEffect(() => {
    videosRef.current = videos;
  }, [videos]);

  // Stats calculation
  const completedCount = videos.filter(v => v.status === "ready" || v.status === "review" || v.status === "rejected").length;
  const errorCount = videos.filter(v => v.status === "error").length;
  const pendingCount = videos.filter(v => v.frameBase64 && (v.status === "pending" || v.status === "error")).length;
  const totalCount = videos.length;
  
  const similarMap = findSimilar(videos);
  const qualityFlagged = videos.filter(v => v.qualityWarnings?.length).length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Restore from IndexedDB (frames included); localStorage was only the seed.
  useEffect(() => {
    loadQueueJobs()
      .then((saved) => { if (saved.length) setVideos(recoverPersistedJobs(saved)); })
      .catch(() => { /* keep localStorage seed */ });
  }, []);

  // Persist to IndexedDB; localStorage checkpoint as fallback.
  useEffect(() => {
    const id = window.setTimeout(() => {
      saveQueueJobs(videos).catch(() => persistQueueJobs("batch_processor_results_v2", videos));
    }, 300);
    return () => window.clearTimeout(id);
  }, [videos]);

  const handleFilesSelected = useCallback(async (files: File[]) => {
    const newEntries: VideoFile[] = files.map(file => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: file.size,
      status: "pending",
    }));

    setVideos(prev => [...prev, ...newEntries]);

    // Extract frames with limited concurrency to prevent CPU/GPU spikes (Fan noise)
    const extractionConcurrency = 2;
    const extractionQueue = [...newEntries];

    const extractionWorker = async () => {
      while (extractionQueue.length > 0) {
        const vid = extractionQueue.shift();
        if (!vid) break;

        try {
          if (vid.frameBase64) continue;

          let data: { base64: string; mimeType: string; thumbnailUrl: string };
          
          let isFallback = false;
          if (vid.file.type.startsWith("video/")) {
            try {
              data = await extractVideoFrame(vid.file);
            } catch (err) {
              // Fallback to a 1x1 transparent pixel if the browser cannot decode the video (e.g. H.265/HEVC)
              data = {
                base64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
                mimeType: "image/png",
                thumbnailUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
              };
              isFallback = true;
            }
          } else {
            data = await downscaleImageFile(vid.file);
          }

          const measured = isFallback ? null : await measureFrame(data.base64, data.mimeType);
          setVideos(prev => prev.map(v =>
            v.id === vid.id ? { ...v, frameBase64: data.base64, frameMimeType: data.mimeType, thumbnailUrl: data.thumbnailUrl, isFallbackImage: isFallback, phash: measured?.phash, sharpness: measured?.sharpness, qualityWarnings: measured?.warnings } : v
          ));
        } catch (err) {
          setVideos(prev => prev.map(v => 
            v.id === vid.id ? { ...v, status: "error", error: err instanceof Error ? err.message : "فشل استخراج الصورة" } : v
          ));
        }
      }
    };

    await Promise.all(Array(extractionConcurrency).fill(null).map(extractionWorker));
  }, []);

  const handleProcess = async () => {
    const toAnalyze = videos.filter(v => v.frameBase64 && (v.status === "pending" || v.status === "error"));
    
    if (toAnalyze.length === 0) {
      toast.info("لا توجد ملفات جاهزة للتحليل");
      return;
    }

    setProcessing(true);
    cancelRef.current = false;
    
    const concurrency = QUEUE_CONCURRENCY; // low concurrency avoids 429 storms across keys
    const queue = [...toAnalyze];
    
    const worker = async () => {
      while (queue.length > 0 && !cancelRef.current) {
        const vid = queue.shift();
        if (!vid) break;

        // Build batch context from already completed results in THIS batch
        const currentResults = videosRef.current.filter(v => v.result).map(v => v.result!);
        const batchContext = currentResults.length > 0 
          ? currentResults.slice(-10).map(r => `- Title: ${r.title}\n  Keywords: ${r.keywords.slice(0, 8).join(", ")}`).join("\n")
          : undefined;

        for (let attempt = 1; attempt <= MAX_QUEUE_ATTEMPTS && !cancelRef.current; attempt++) {
          setVideos(prev => prev.map(v => v.id === vid.id ? { ...v, status: "processing", attempts: attempt, error: undefined } : v));
          try {
            const result = await analyzeImageForStock(vid.file, vid.frameBase64!, batchContext, vid.isFallbackImage);
            setVideos(prev => prev.map(v =>
              v.id === vid.id ? { ...v, status: result.adobeReadinessStatus, result, error: undefined } : v
            ));
            break;
          } catch (err) {
            const message = err instanceof Error ? err.message : "فشل التحليل";
            const retry = attempt < MAX_QUEUE_ATTEMPTS && isTransientQueueError(err);
            setVideos(prev => prev.map(v =>
              v.id === vid.id ? { ...v, status: retry ? "processing" : "error", attempts: attempt, error: retry ? `إعادة محاولة ${attempt + 1}/${MAX_QUEUE_ATTEMPTS}: ${message}` : message } : v
            ));
            if (!retry) break;
            if (!(await sleepUnlessCancelled(queueRetryDelayMs(attempt), () => cancelRef.current))) {
              setVideos(prev => prev.map(v => v.id === vid.id ? { ...v, status: "pending" } : v));
              break;
            }
          }
        }
      }
    };

    await Promise.all(Array(concurrency).fill(null).map(worker));
    if (cancelRef.current) {
      setVideos(prev => prev.map(v => v.status === "processing" ? { ...v, status: "pending" } : v));
    }
    setProcessing(false);
    if (cancelRef.current) toast.info("تم إيقاف العملية");
    else toast.success("اكتمل التحليل بنجاح ✨");
  };

  const handleReanalyze = useCallback((id: string) => {
    setVideos(prev => prev.map(v => 
      v.id === id ? { ...v, status: "pending", result: undefined, error: undefined, attempts: 0 } : v
    ));
    toast.info("تمت إعادة تعيين الملف للتحليل");
  }, []);

  const removeVideo = (id: string) => {
    setVideos(prev => prev.filter(v => v.id !== id));
  };

  const handleExport = () => {
    const results = videos.filter(v => v.result).map(v => v.result!);
    if (results.length === 0) {
      toast.error("لا توجد نتائج للتصدير");
      return;
    }

    // فحص التنوع قبل التصدير
    const diversityAssets = results.map(r => ({
      name: r.name || r.title,
      keywords: r.keywords || [],
      title: r.title || "",
    }));

    import("@/lib/adobeStockCompliance").then(({ validateBatchDiversity }) => {
      const diversity = validateBatchDiversity(diversityAssets);
      
      if (!diversity.isAcceptable) {
        const proceed = confirm(
          `⚠️ تحذير تنوع الدفعة:\n\n` +
          `${diversity.recommendation}\n\n` +
          `عدد الأزواج المتشابهة: ${diversity.similarPairs.length}\n` +
          `متوسط التشابه: ${diversity.averageOverlap}%\n\n` +
          `هل تريد المتابعة مع التصدير رغم التحذير؟`
        );
        if (!proceed) {
          toast.info("تم إلغاء التصدير — أعد تحليل الملفات المتشابهة");
          return;
        }
      } else {
        toast.success(`✅ تنوع الدفعة ممتاز (${diversity.averageOverlap}% تشابه متوسط)`);
      }

      const csvIssues = exportToCsv(results);
      if (csvIssues.length) toast.warning(`صُدّر CSV رسمي مع ${csvIssues.length} تنبيه: ${csvIssues[0]}`);
      else toast.success("تم تصدير CSV Adobe الرسمي بنجاح 📥");
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header Area */}
      <div className="flex items-center justify-between bg-slate-900/40 p-4 rounded-2xl border border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center border border-blue-500/20 shadow-lg shadow-blue-500/10">
            <span className="text-xl">🛠️</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">معالج الدفعات الذكي</h2>
            <p className="text-[10px] text-slate-500 font-medium">التحليل المتزامن لضمان قبول Adobe Stock</p>
          </div>
        </div>
        
        <button 
          onClick={() => setInfoModalOpen(true)}
          className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 transition-all group"
        >
          <span className="text-lg group-hover:rotate-12 transition-transform block">⚙️</span>
        </button>
      </div>

      {/* Main Action Area */}
      <DropZone onFilesSelected={handleFilesSelected} processing={processing} />

      {/* Stats and Results Summary */}
      {totalCount > 0 && (
        <StatsBar 
          results={videos.filter(v => v.result).map(v => v.result!)}
          onExport={handleExport}
          onClear={() => {
            if (confirm("هل تريد مسح كافة النتائج؟")) setVideos([]);
          }}
          onFilterRisk={setRiskFilter}
          riskFilter={riskFilter}
          onAutoFilter={() => {
            const filtered = videos.filter(v => v.status === "ready" || v.status === "review");
            setVideos(filtered);
            toast.success("تمت التصفية التلقائية بنجاح");
          }}
        />
      )}

      {(similarMap.size > 0 || qualityFlagged > 0) && (
        <div className="bg-amber-500/5 p-4 rounded-2xl border border-amber-500/20 flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-amber-300">
            فاحص الرفض: {similarMap.size} ملفاً مشابهاً لغيره، {qualityFlagged} بتحذير جودة — راجعها قبل الإرسال
          </span>
          <button
            onClick={() => setVideos(prev => prev.filter(v => !similarMap.has(v.id) && !v.qualityWarnings?.length))}
            className="text-[11px] font-bold px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 shrink-0"
          >
            إزالة المُعلَّمة
          </button>
        </div>
      )}

      {/* Rejected Assets Cleanup — NEW FEATURE */}
      {videos.some(v => v.status === "rejected") && (
        <div className="bg-red-500/5 p-4 rounded-2xl border border-red-500/10 backdrop-blur-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-red-400">تنظيف الملفات المرفوضة</span>
              <span className="text-[10px] bg-red-500/10 text-red-500 px-2 py-0.5 rounded-full border border-red-500/10">Action Required</span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  const rejectedFiles = videos.filter(v => v.status === "rejected").map(v => `"${v.name}"`);
                  const command = `rm ${rejectedFiles.join(", ")}`;
                  copyTextSafely(command);
                  toast.success("تم نسخ أمر الحذف! الصقه في PowerShell.");
                }}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-[10px] font-bold border border-white/5 transition-all"
              >
                📋 نسخ أمر PowerShell
              </button>
              
              <button 
                onClick={() => {
                  const rejectedFiles = videos.filter(v => v.status === "rejected").map(v => `del "${v.name}"`);
                  const content = `@echo off\necho Cleaning up rejected Adobe Stock assets...\n${rejectedFiles.join("\n")}\necho Done!\npause`;
                  const blob = new Blob([content], { type: "text/plain" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "cleanup_rejected.bat";
                  a.click();
                  toast.success("تم تحميل ملف الحذف! ضعه في مجلد الفيديوهات وشغله.");
                }}
                className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-[10px] font-bold border border-red-500/20 transition-all flex items-center gap-1.5"
              >
                📥 تحميل ملف حذف فوري (.bat)
              </button>
            </div>
          </div>
          <p className="text-[10px] text-red-300/60 leading-relaxed mb-2">
            اكتشف النظام ملفات غير متوافقة مع معايير Adobe Stock. يمكنك نسخ الأمر أعلاه وتشغيله في مجلد الفيديوهات لحذفها فوراً.
          </p>
          <div className="flex flex-wrap gap-2 max-h-20 overflow-y-auto pr-2">
            {videos.filter(v => v.status === "rejected").map(v => (
              <span key={v.id} className="text-[9px] bg-red-500/10 text-red-400/80 px-2 py-1 rounded-md border border-red-500/5">
                {v.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Diversity Analytics */}
      {videos.filter(v => v.result).length > 1 && !processing && (
        <div className="bg-slate-900/40 p-4 rounded-2xl border border-white/5 backdrop-blur-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white">تحليل تنوع الدفعة</span>
              <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/10">Beta</span>
            </div>
            {(() => {
              const results = videos.filter(v => v.result).map(v => v.result!);
              const div = validateBatchDiversity(results);
              return (
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  div.isAcceptable ? "bg-green-500/10 text-green-400 border border-green-500/20" : 
                  div.similarPairs.length > 2 ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                  "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                }`}>
                  {div.isAcceptable ? "آمنة" : "خطر تشابه"}
                </span>
              );
            })()}
          </div>
          
          <div className="grid grid-cols-2 gap-3 mb-3">
            {(() => {
              const results = videos.filter(v => v.result).map(v => v.result!);
              const div = validateBatchDiversity(results);
              return (
                <>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider mb-1">متوسط التشابه</div>
                    <div className="text-lg font-mono font-bold text-white">{div.averageOverlap}%</div>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                    <div className="text-[9px] text-slate-500 uppercase font-bold tracking-wider mb-1">الأزواج المتشابهة</div>
                    <div className="text-lg font-mono font-bold text-white">{div.similarPairs.length}</div>
                  </div>
                </>
              );
            })()}
          </div>

          <div className="p-2.5 bg-blue-500/5 border border-blue-500/10 rounded-xl">
            <p className="text-[10px] text-blue-300/80 leading-relaxed italic">
              💡 {(() => {
                const results = videos.filter(v => v.result).map(v => v.result!);
                const div = validateBatchDiversity(results);
                return div.recommendation;
              })()}
            </p>
          </div>
        </div>
      )}

      {/* Keyword Overlap Checker */}
      {videos.filter(v => v.result).length > 1 && !processing && (
        <KeywordOverlapChecker 
          items={videos.filter(v => v.result).map(v => ({
            id: v.id,
            keywords: v.result!.keywords || [],
            title: v.result!.title || v.name
          }))} 
        />
      )}

      {/* Processing Status */}
      {processing && (
        <div className="bg-slate-900/60 border border-white/10 rounded-3xl p-6 animate-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-bold flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              جاري التحليل... {progressPct}%
            </span>
            <button onClick={() => { cancelRef.current = true; }} className="text-xs text-red-400 hover:underline">إيقاف مؤقت</button>
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      {/* Controls */}
      {pendingCount > 0 && !processing && (
        <button 
          onClick={handleProcess}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-sm shadow-xl shadow-blue-500/20 hover:scale-[1.01] transition-all"
        >
          🚀 ابدأ تحليل {pendingCount} ملف جاهز
        </button>
      )}

      {/* Results Detail List */}
      <details open={detailsOpen} onToggle={e => setDetailsOpen(e.currentTarget.open)} className="group">
        <summary className="flex items-center justify-between cursor-pointer p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.06] transition-all list-none">
          <span className="text-sm font-bold flex items-center gap-3">
             <span className={`transition-transform ${detailsOpen ? "rotate-90" : ""}`}>▶</span>
             📋 مراجعة تفاصيل الملفات ({totalCount})
          </span>
        </summary>
        
        <div className="pt-4 space-y-3">
          {videos.filter(vid => !riskFilter || (vid.result && vid.result.adobeReadinessScore < 55)).map((vid) => (
            <div key={vid.id} className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl flex items-start gap-4 hover:border-white/10 transition-all">
              <div className="w-24 h-16 bg-slate-800 rounded-xl overflow-hidden shrink-0 border border-white/5">
                {vid.thumbnailUrl ? (
                  <img src={vid.thumbnailUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">جاري المعالجة</div>
                )}
                {vid.isFallbackImage && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-[10px] text-white/80 font-bold px-2 text-center leading-tight">No Preview<br/>(H.265/HEVC)</span>
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-bold text-slate-300 truncate">{vid.name}</h4>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      vid.status === "ready" ? "bg-green-500/10 text-green-500" :
                      vid.status === "review" ? "bg-yellow-500/10 text-yellow-500" :
                      vid.status === "error" ? "bg-red-500/10 text-red-500" :
                      "bg-blue-500/10 text-blue-500"
                    }`}>
                      {vid.status}
                    </span>
                    <button onClick={() => removeVideo(vid.id)} className="text-slate-600 hover:text-red-400 text-sm">✕</button>
                  </div>
                </div>
                
                {(vid.qualityWarnings?.length || similarMap.has(vid.id)) ? (
                  <div className="flex flex-wrap gap-1 mb-1">
                    {similarMap.has(vid.id) && <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold">⚠️ مشابه لـ {similarMap.get(vid.id)!.length} ملف — خطر رفض تشابه</span>}
                    {vid.qualityWarnings?.map(w => <span key={w} className="text-[9px] px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 font-bold">⚠️ {w}</span>)}
                  </div>
                ) : null}
                {vid.result ? (
                  <div className="space-y-1">
                    <p className="text-[11px] text-white font-medium line-clamp-1">{vid.result.title}</p>
                    <div className="flex gap-2">
                       <span className="text-[9px] text-slate-500">Score: {vid.result.adobeReadinessScore}%</span>
                       <span className="text-[9px] text-blue-500">Acceptance: {vid.result.estimatedAcceptance}%</span>
                    </div>
                  </div>
                ) : vid.error ? (
                  <p className="text-[10px] text-red-400">{vid.error}</p>
                ) : (
                  <p className="text-[10px] text-slate-600">في انتظار التحليل...</p>
                )}
              </div>
              
              <div className="flex items-center gap-2 ml-auto">
                 {vid.result && (
                   <button 
                     onClick={() => handleReanalyze(vid.id)}
                     className="p-1.5 rounded-lg bg-white/5 text-slate-400 hover:text-white transition-all text-xs"
                     title="إعادة تحليل"
                   >
                     🔄
                   </button>
                 )}
              </div>
            </div>
          ))}
        </div>
      </details>
      
      <ApiKeyModal open={infoModalOpen} onOpenChange={setInfoModalOpen} />
    </div>
  );
}
