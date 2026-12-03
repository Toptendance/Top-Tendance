# Checklist: Fix Cloudflare Worker 500 (`NextNodeServer.getMiddlewareConfig` Dynamic Require)

## Context & Root Cause
- **Production Error (`https://toptendance.net/`):**
  ```
  ⨯     at worker.js:8:9
      at NextNodeServer.getMiddlewareConfig (worker.js:100993:20)
      at NextNodeServer.getMiddleware (worker.js:100958:30)
  ```
- **Why It Still Happens:**
  - `node_modules/next/dist/server/next-server.js` (`NextNodeServer.getMiddlewareConfig()`) calls `require(path.join(this.distDir, 'server', 'functions-config-manifest.json'))`, which fails in Cloudflare Workers (`workerd`) with a dynamic `require()` error (`worker.js:8:9`).
  - The existing post-build script (`scripts/patch-opennext-manifest.mjs`) only runs when `npm run cf:build` is executed. If `opennextjs-cloudflare build` is invoked directly (by Cloudflare Workers Builds or locally), `.open-next/server-functions/default/handler.mjs` is left unpatched and the dynamic `require()` gets bundled into `worker.js`.

---

## Plan & Checklist

### Phase 1: Build-Command-Independent Patch (`postinstall`)
- [x] Create `scripts/patch-next-server.mjs` to idempotently stub `getMiddlewareConfig()` in `node_modules/next/dist/server/next-server.js` so it safely returns `undefined` instead of calling dynamic `require()` on `functions-config-manifest.json`.
- [x] Add `"postinstall": "node scripts/patch-next-server.mjs"` to `package.json` so `npm install` (locally and in Cloudflare Workers Builds) automatically applies the patch before any build tool runs.
- [x] Keep `scripts/patch-opennext-manifest.mjs` in `"cf:build"` as a secondary safety net, and update it to also recognize `getMiddlewareConfig(){}` (minified by `esbuild` from `getMiddlewareConfig() { return; }`).

### Phase 2: Local Build & Verification
- [x] Run `node scripts/patch-next-server.mjs` (or `npm install`) and verify `node_modules/next/dist/server/next-server.js` is patched cleanly and idempotently.
- [x] Run `npm run cf:build` and confirm `.open-next/server-functions/default/handler.mjs` contains `getMiddlewareConfig(){}` with no `FUNCTIONS_CONFIG_MANIFEST` dynamic `require()`.
- [x] Run `opennextjs-cloudflare build` (via `npm run cf:build`) and verify the `postinstall` patch prevents the dynamic `require()` from being bundled before `patch-opennext-manifest.mjs` runs.

### Phase 3: Cloudflare Settings & Production Verification
- [ ] Verify **Cloudflare Dashboard → Workers & Pages → `top-tendance` → Settings → Build**:
  - Build command: `npm run cf:build` (or `npx opennextjs-cloudflare build`, now safe via `postinstall`)
  - Deploy command: `npx wrangler deploy` (or `npx opennextjs-cloudflare deploy`)
- [ ] Commit and push changes to `main` (or deploy via Wrangler).
- [ ] Verify `https://toptendance.net/` returns `200 OK` and check Cloudflare Worker logs to confirm zero `getMiddlewareConfig` errors.
- [ ] Update `PROJECT_CONTEXT.md` with the final resolution.
