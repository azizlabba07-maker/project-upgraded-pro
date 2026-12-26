// Per-key health with cooldown. Keys are stored only as a short hash.
const STORE = "key_health_v1";
interface Health { cooldownUntil: number; failures: number; lastOk?: number }

function hash(key: string): string {
  let h = 5381;
  for (let i = 0; i < key.length; i++) h = ((h << 5) + h + key.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
function load(): Record<string, Health> {
  try { return JSON.parse(localStorage.getItem(STORE) || "{}"); } catch { return {}; }
}
function save(all: Record<string, Health>) {
  try { localStorage.setItem(STORE, JSON.stringify(all)); } catch { /* ignore */ }
}

export function cooldownMsFor(error: unknown): number {
  const msg = (error instanceof Error ? error.message : String(error ?? "")).toLowerCase();
  if (/daily|quota.*exhausted|all_keys/.test(msg)) return 6 * 60 * 60 * 1000;
  if (/401|403|auth|api key not valid|invalid.*key/.test(msg)) return 24 * 60 * 60 * 1000;
  if (/429|rate_limit|rate limit/.test(msg)) return 60 * 1000;
  if (/500|502|503|504|overload/.test(msg)) return 30 * 1000;
  return 0;
}

export function recordKeySuccess(provider: string, key: string): void {
  const all = load();
  all[`${provider}:${hash(key)}`] = { cooldownUntil: 0, failures: 0, lastOk: Date.now() };
  save(all);
}

export function recordKeyFailure(provider: string, key: string, error: unknown): void {
  const cooldown = cooldownMsFor(error);
  if (!cooldown) return;
  const all = load();
  const id = `${provider}:${hash(key)}`;
  const failures = (all[id]?.failures || 0) + 1;
  // Exponential backoff on repeated failures, capped at 8x.
  const scaled = cooldown * Math.min(8, 2 ** (failures - 1));
  all[id] = { cooldownUntil: Date.now() + scaled, failures };
  save(all);
}

/** Healthy keys first; cooling keys last (earliest recovery first) so work never hard-stops. */
export function orderKeysByHealth(provider: string, keys: string[], now = Date.now()): string[] {
  const all = load();
  return [...keys].sort((a, b) => {
    const ca = all[`${provider}:${hash(a)}`]?.cooldownUntil || 0;
    const cb = all[`${provider}:${hash(b)}`]?.cooldownUntil || 0;
    const aCooling = ca > now, bCooling = cb > now;
    if (aCooling !== bCooling) return aCooling ? 1 : -1;
    return ca - cb;
  });
}
