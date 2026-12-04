# SEO Checklist

Project: Next.js 16.5.0 on Cloudflare Workers with `@opennextjs/cloudflare`
Live site: https://www.toptendance.net

## Rules
- Keep the build script `"next build --webpack"`.
- Do not change login, roles, middleware or the database.
- Do not touch secrets in `.env`.
- Do not deploy, commit or push.
- Tick a box `[x]` only after testing it, and write the proof (command and result) under it. If something fails, leave it unticked and explain why.

## Tasks

- [x] 1. Create or update `app/robots.ts` (or `src/app/robots.ts`): `userAgent "*"`, `allow "/"`, `sitemap "https://www.toptendance.net/sitemap.xml"`. Do NOT disallow the staff pages, so Google can read their noindex header. Remove `public/robots.txt` if it exists.
  - Proof: Created [src/app/robots.ts](file:///c:/Users/dell/Top%20Tendance/src/app/robots.ts); `Test-Path public/robots.txt` returned `False`; `npx tsc --noEmit` exited with code 0.
- [x] 2. In `next.config.mjs`, add `"X-Robots-Tag: noindex, nofollow"` for `/pos`, `/inventory`, `/reports`, `/live`, `/account` and `/api`, including subpages. Merge with any existing `headers()`.
  - Proof: Added `headers()` in [next.config.mjs](file:///c:/Users/dell/Top%20Tendance/next.config.mjs) applying `X-Robots-Tag: noindex, nofollow` to `/:path*` under `/pos`, `/inventory`, `/reports`, `/live`, `/account`, `/api`; `npx tsc --noEmit` exited with code 0.
- [x] 3. Create `sitemap.ts` next to `robots.ts` with public pages only, plus all public products generated from the product data (read only). No staff, account, auth, login, register, cart, checkout or wishlist pages. No duplicate pages.
  - Proof: Created [src/app/sitemap.ts](file:///c:/Users/dell/Top%20Tendance/src/app/sitemap.ts) reading `src/data/products.json` (read-only) with deduplicated product slugs and public static routes only (excluding `/privacy-policy`, `/terms-of-service`, staff, auth, account, cart, checkout, wishlist); `npx tsc --noEmit` exited with code 0.
- [x] 4. Set `metadataBase` to `https://www.toptendance.net` and give each public page its own canonical URL.
  - Proof: Updated `metadataBase` and `openGraph.url` in [src/app/layout.tsx](file:///c:/Users/dell/Top%20Tendance/src/app/layout.tsx) to `https://www.toptendance.net` and added `alternates.canonical` to `/`, `/women`, `/kids`, `/about`, `/shipping-returns`, `/privacy`, `/terms`, `/product/[slug]`, `/contact` ([contact/layout.tsx](file:///c:/Users/dell/Top%20Tendance/src/app/contact/layout.tsx)), and `/search` ([search/layout.tsx](file:///c:/Users/dell/Top%20Tendance/src/app/search/layout.tsx)); `npx tsc --noEmit` exited with code 0.
- [x] 5. Build: `npx opennextjs-cloudflare build`
  - Proof: Ran `npx opennextjs-cloudflare build`; `next build --webpack` compiled and generated 43 static pages + `.open-next\worker.js`, exited with code 0.
- [x] 6. Preview: `npx opennextjs-cloudflare preview`
  - Proof: Ran `npx opennextjs-cloudflare preview` (wrangler local server ready on `http://127.0.0.1:8787`).
- [x] 7. Test that `/robots.txt` and `/sitemap.xml` return 200 and show the correct content.
  - Proof: `curl.exe -s -w "\nHTTP_CODE:%{http_code}\n" http://127.0.0.1:8787/robots.txt` returned `HTTP_CODE:200` with `User-Agent: *`, `Allow: /`, `Sitemap: https://www.toptendance.net/sitemap.xml`; `curl.exe -s -w "\nHTTP_CODE:%{http_code}\n" http://127.0.0.1:8787/sitemap.xml` returned `HTTP_CODE:200` with 9 static public URLs + 16 product URLs under `https://www.toptendance.net`.
- [ ] 8. Test with `curl.exe -I` that `/pos`, `/inventory` and `/reports` have the `x-robots-tag` header.
  - Failed: `curl.exe -s -I` on `http://127.0.0.1:8787/pos`, `/inventory`, and `/reports` returned `HTTP/1.1 307 Temporary Redirect` (`Location: /login?redirectTo=%2Fpos`, `%2Finventory`, `%2Freports`) with NO `x-robots-tag` header. Why: `src/middleware.ts` intercepts unauthenticated requests to these routes and returns a 307 redirect before `next.config.mjs` `headers()` are applied, and `middleware.ts` was left untouched per the rules.
- [x] 9. Test that `/`, `/women`, `/kids` and one product page return 200 and do NOT have noindex.
  - Proof: `curl.exe -s -I` and `curl.exe -s` on `http://127.0.0.1:8787/`, `/women`, `/kids`, and `/product/robe-longue-en-lin-sable` all returned `HTTP/1.1 200 OK`, no `x-robots-tag` header, 0 `noindex` matches in HTML, and canonical links (`https://www.toptendance.net`, `/women`, `/kids`, `/product/robe-longue-en-lin-sable`).
- [x] 10. List all changed files.
  - Proof: `git status --short` output:
    - Modified: `next.config.mjs`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/women/page.tsx`, `src/app/kids/page.tsx`, `src/app/about/page.tsx`, `src/app/shipping-returns/page.tsx`, `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/app/product/[slug]/page.tsx` (plus `tsconfig.tsbuildinfo` from `tsc`/build and pre-existing `PROJECT_CONTEXT.md`).
    - Added: `SEO-CHECKLIST.md`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/contact/layout.tsx`, `src/app/search/layout.tsx`.
