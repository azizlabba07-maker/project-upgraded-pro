# Security + metadata queue (phase 1)

## Before deploying
1. Rotate any OpenAI/Gemini/Claude key ever set as a `VITE_*` variable or entered into AGKeywords: browser bundles and Adobe-page localStorage are readable.
2. Set server secrets only: `supabase secrets set OPENAI_API_KEY=... CLAUDE_API_KEY=...`
3. Deploy proxies: `supabase functions deploy openai-proxy claude-proxy` (both require a signed-in Supabase JWT).
4. Local render endpoint is off unless started with `LOCAL_RENDER=1 npm run dev`; dev server binds to 127.0.0.1.
5. `batch_tokens*.json` is git-ignored and removed from the repo; deleting it from history is a separate, destructive rewrite.

## Queue behaviour
- Concurrency 2 (was up to 5), max 3 attempts for transient 429/5xx/network errors, backoff 5s/15s/45s.
- Auth/no-key/daily-quota errors fail immediately instead of looping.
- Results checkpoint to localStorage after every change; interrupted jobs recover as pending on reload. If frame storage exceeds quota, results are kept and unfinished files must be re-uploaded.
- Failed files with a retained frame can be retried from the same start button.

## Test first
Run 20 images, stop mid-batch, reload, resume, then export CSV and check titles/keywords before a large batch.


## Phase 0 (2026-12-28)
- Fixed claude-proxy crash (undefined requiredToken removed; JWT via verify_jwt=true).
- CORS restricted: set `ALLOWED_ORIGINS=https://your-domain` secret on all functions; default localhost dev only.
- In-memory rate limit per IP: 30/min proxies, 60/min market-pulse (best-effort per instance).
- CI: gitleaks + typecheck + tests on push/PR.
- Still manual: rotate exposed keys, deploy functions, set ALLOWED_ORIGINS to production domain.
