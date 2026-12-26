import Dexie, { type Table } from "dexie";
import type { VideoFile } from "../types";

// IndexedDB queue: frames/results survive reload and browser close,
// unlike localStorage which drops frames when its small quota fills.
type StoredJob = Omit<VideoFile, "file"> & { savedAt: number };

class QueueDb extends Dexie {
  jobs!: Table<StoredJob, string>;
  constructor() {
    super("adobe-stock-queue");
    this.version(1).stores({ jobs: "id, savedAt" });
  }
}

const db = new QueueDb();

export async function saveQueueJobs(jobs: VideoFile[]): Promise<void> {
  const rows: StoredJob[] = jobs.map(({ file: _file, ...rest }) => ({ ...rest, savedAt: Date.now() }));
  await db.transaction("rw", db.jobs, async () => {
    await db.jobs.clear();
    if (rows.length) await db.jobs.bulkPut(rows);
  });
}

export async function loadQueueJobs(): Promise<VideoFile[]> {
  const rows = await db.jobs.orderBy("savedAt").toArray();
  return rows.map(({ savedAt: _savedAt, ...job }) => job as VideoFile);
}

export async function clearQueueJobs(): Promise<void> {
  await db.jobs.clear();
}
