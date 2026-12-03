# Checklist: Fix Cloudflare 500 (`NextNodeServer.getMiddlewareConfig` Dynamic Require)

## Root Cause
- **Error:** `Error: Dynamic require of "/.next/server/functions-config-manifest.json" is not supported` at `NextNodeServer.getMiddlewareConfig` (`node_modules/next/dist/server/next-server.js:1107-1117`).
- **Why:** OpenNext strips middleware from the server function's `middleware-manifest.json` (running middleware in its own worker layer). In `next@16.5.0`, when `manifest.middleware["/"]` is empty, `getMiddleware()` falls back to `getMiddlewareConfig()`, which calls `require(path.join(this.distDir, 'server', 'functions-config-manifest.json'))`. `esbuild` turns this into a dynamic `require()` that throws in Cloudflare Workers (`workerd`), and Next.js re-throws it.

---

## Fix Steps
- [x] Create `scripts/patch-opennext-manifest.mjs` to patch `.open-next/server-functions/default/handler.mjs` so `getMiddlewareConfig()` safely returns `undefined` instead of calling dynamic `require()` on `functions-config-manifest.json`.
- [x] Add `"cf:build": "opennextjs-cloudflare build && node scripts/patch-opennext-manifest.mjs"` to `package.json`, and update `"preview"` and `"deploy"` to use `npm run cf:build`.
- [x] Update **Cloudflare Dashboard → Worker Settings → Build command** from `npx opennextjs-cloudflare build` to `npm run cf:build`.
- [ ] Commit, push to `main`, and verify `https://toptendance.net/` returns `200 OK` along with `/product/[slug]`, `/login`, `/account`, `/pos`, `/live`, and `/api/manager/cashiers`...
