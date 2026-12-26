import type { VideoFile } from "../types";

export const MAX_QUEUE_ATTEMPTS = 3;
export const QUEUE_CONCURRENCY = 2;

const NON_RETRYABLE = /auth_error|no_.*_key|api_error_40[013]|invalid.*key|daily|all_keys|quota.*exhausted/i;
const TRANSIENT = /429|500|502|503|504|rate_limit|overload|timeout|timed out|network|failed to fetch|temporar/i;

export function isTransientQueueError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error ?? "");
  return TRANSIENT.test(msg) && !NON_RETRYABLE.test(msg);
}

/** attempt is 1-based: 5s, 15s, 45s. */
export function queueRetryDelayMs(attempt: number): number {
  return [5_000, 15_000, 45_000][Math.min(Math.max(attempt, 1), 3) - 1];
}

export async function sleepUnlessCancelled(ms: number, isCancelled: () => boolean): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (isCancelled()) return false;
    await new Promise((r) => setTimeout(r, Math.min(500, end - Date.now())));
  }
  return !isCancelled();
}

/** Jobs interrupted by a reload become resumable; results are never discarded. */
export function recoverPersistedJobs(jobs: VideoFile[]): VideoFile[] {
  return jobs.map((job) => {
    if (job.result) return job;
    if (job.status === "processing" || job.status === "pending") {
      return job.frameBase64
        ? { ...job, status: "pending" as const, error: undefined }
        : { ...job, status: "error" as const, error: "أعد رفع هذا الملف لاستئناف تحليله" };
    }
    return job;
  });
}

function serialize(jobs: VideoFile[], keepFrames: boolean): string {
  return JSON.stringify(jobs.map(({ file: _file, frameBase64, thumbnailUrl, ...rest }) => {
    const resumable = !rest.result && (rest.status === "pending" || rest.status === "processing" || rest.status === "error");
    return keepFrames && resumable ? { ...rest, frameBase64, thumbnailUrl } : rest;
  }));
}

/** Checkpoint after every state change; fall back to results-only if frames exceed quota. */
export function persistQueueJobs(key: string, jobs: VideoFile[]): "full" | "results-only" | "failed" {
  try { localStorage.setItem(key, serialize(jobs, true)); return "full"; } catch { /* quota */ }
  try { localStorage.setItem(key, serialize(jobs, false)); return "results-only"; } catch { return "failed"; }
}
