# Checklist: Fix `Dynamic require of "/.next/server/functions-config-manifest.json" is not supported`

## Root Cause
- **Error:** `Error: Dynamic require of "/.next/server/functions-config-manifest.json" is not supported` at `NextNodeServer.getMiddlewareConfig` (`handler.mjs`).
- **Why:** During `opennextjs-cloudflare build` on **Windows**, OpenNext's code-patching step (`Applying code patches`) misses Next.js's dynamic `require()` for `functions-config-manifest.json` due to Windows path separator differences (`\` vs `/`). On Linux (WSL or Cloudflare Workers Builds), OpenNext patches this properly.
- **Note:** Your Next.js 16 app itself works on `http://localhost:3000`.

---

## 1. Option A — Run `npm run preview` inside WSL (Linux on Windows)
- [ ] Check if WSL is installed on Windows (`wsl --status` in PowerShell).
- [ ] If WSL is available, open the project in WSL (`/mnt/c/Users/dell/Top Tendance` or a Linux clone) and run:
  - `rm -rf .open-next`
  - `npm run preview`
- [ ] Verify `GET /` returns `200 OK` at `http://127.0.0.1:8787`.

## 2. Option B — Deploy via Cloudflare Workers Builds (Linux CI)
- [ ] Ensure `.dev.vars` / Cloudflare environment variables & secrets (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) are configured in the Cloudflare Dashboard.
- [ ] Commit and push changes to `main` so Cloudflare Workers Builds runs `opennextjs-cloudflare build` on Linux (avoiding the Windows OpenNext bug).
- [ ] Verify the deployed `*.workers.dev` URL returns `200 OK` on `/`, `/product/[slug]`, `/live`, `/pos`, and `/api/manager/cashiers`.

## 3. Optional Cleanup & Compatibility Checks
- [ ] Update `compatibility_date` in `wrangler.jsonc` from `"2025-11-17"` to a recent date (e.g. `"2026-06-01"`) to clear the `workerd compatibility_date` warning.
- [ ] If the error still reproduces on Linux/WSL, check `@opennextjs/cloudflare` / `next` versions or test migrating `src/middleware.ts` → `src/proxy.ts` (`npx @next/codemod@canary middleware-to-proxy .`).
