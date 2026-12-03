# Checklist: Deploy Next.js 16 App to Cloudflare (`@opennextjs/cloudflare`)

## 1. Install Dependencies
- [x] Install `@opennextjs/cloudflare` and `wrangler` as devDependencies:
  - `npm install -D @opennextjs/cloudflare wrangler`

## 2. Create Cloudflare Configuration Files
- [x] Create `open-next.config.ts` at the project root using `defineCloudflareConfig()`.
- [x] Create `wrangler.jsonc` at the project root:
  - Set `name`, `main` (`.open-next/worker.js`), `compatibility_date`, and `compatibility_flags: ["nodejs_compat"]`.
  - Configure `assets` (`directory: ".open-next/assets"`, `binding: "ASSETS"`).
- [x] Update `.gitignore` to ignore `.open-next/`, `.wrangler/`, and `.dev.vars`.

## 3. Update `package.json` Scripts
- [x] Add `"preview": "opennextjs-cloudflare build && opennextjs-cloudflare preview"`
- [x] Add `"deploy": "opennextjs-cloudflare build && opennextjs-cloudflare deploy"`

## 4. Configure `next/image` for Cloudflare (`next.config.mjs`)
- [x] Add `unoptimized: true` under `images` in `next.config.mjs` (or configure Cloudflare Images loader) so `<Image>` assets load without `/_next/image` Node server errors.

## 5. Disable Large Countdown Video Asset (25 MiB Worker Asset Limit)
- [x] Remove `public/videos/countdown-bg.mp4` (61.81 MiB) from `public/` so `.open-next/assets` stays under Cloudflare's 25 MiB per-file limit.
- [x] Comment out the `<video src="/videos/countdown-bg.mp4" ... />` block in `src/app/live/page.tsx` (lines 589–598) to prevent 404 requests on `/live`.

## 6. Environment Variables & Supabase Redirect URLs
- [ ] For local `npm run preview`, create `.dev.vars` (gitignored) with:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
- [ ] In Cloudflare Dashboard (or via `wrangler secret put`):
  - Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
  - Set `SUPABASE_SERVICE_ROLE_KEY` as an encrypted **Secret** (used by `src/app/api/manager/cashiers/route.ts`).
- [ ] In **Supabase Dashboard → Authentication → URL Configuration**, add your Cloudflare production URL (`https://<your-domain>/auth/callback`) to **Redirect URLs**.

## 7. Local Cloudflare Preview & Verification
- [ ] Run `npm run preview` and confirm `opennextjs-cloudflare build` succeeds.
- [ ] Check the generated Worker bundle size (note: Cloudflare Free plan limit is 3 MiB compressed; Paid plan is 10 MiB).
- [ ] Smoke-test in the local Cloudflare preview:
  - [ ] Home page (`/`) and `<Image>` rendering
  - [ ] Dynamic product page (`/product/[slug]`)
  - [ ] Auth middleware redirects (`/account`, `/pos`, `/inventory`, `/reports`) and `/login`
  - [ ] Manager cashiers API (`/api/manager/cashiers`)
  - [ ] POS barcode printing & camera scanner (`/pos`) and `/live`

## 8. Deploy to Cloudflare
- [ ] Commit all changes (`package.json`, `package-lock.json`, `open-next.config.ts`, `wrangler.jsonc`, `next.config.mjs`, `.gitignore`, `src/app/product/[slug]/page.tsx`, `src/app/live/page.tsx`, `AGENTS.md`, `next-env.d.ts`, `tsconfig.json`).
- [ ] Run `npm run deploy` (or connect repo to Cloudflare Workers Builds).
- [ ] Smoke-test the live Cloudflare URL over HTTPS.
