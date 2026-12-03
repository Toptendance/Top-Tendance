# Checklist: Upgrade Next.js 14 to Next.js 16

## Summary
- **Files requiring manual changes:** **3 files** (`package.json`, `src/app/product/[slug]/page.tsx`, and `src/middleware.ts` → `src/proxy.ts`)
- **Files auto-updated by tools (`npm` / `next`):** `package-lock.json`, `next-env.d.ts`, and `tsconfig.json` (if Next.js updates `jsx` to `react-jsx`)
- **Current stack:** `next@^14.2.24`, `react@^18.3.1`, `react-dom@^18.3.1`, `typescript@5.9.3`

---

## 1. Dependencies & Scripts (`package.json`)
- [x] Upgrade `next` from `^14.2.24` to `^16.0.0` (or latest `16.x`).
- [x] Upgrade `react` and `react-dom` from `^18.3.1` to `^19.0.0` (or latest `19.x` required by Next.js 16).
- [x] Upgrade `@types/react` and `@types/react-dom` from `^18.3.x` to `^19.x`.
- [x] Update the `"lint"` script (`"lint": "next lint"`): `next lint` was removed in Next.js 16 — replace with `eslint .` (and install `eslint` / `eslint-config-next` if needed) or remove it.
- [x] Run `npm install` (or use `npx @next/codemod@latest upgrade`) and verify no peer-dependency conflicts with `lucide-react`, `@supabase/ssr`, or `html5-qrcode`.

## 2. Async `params` in Dynamic Route (`src/app/product/[slug]/page.tsx`)
- [x] Update `PageProps` interface so `params` is a `Promise`:
  - `params: { slug: string }` → `params: Promise<{ slug: string }>`
- [x] In `generateMetadata({ params }: PageProps)`, `await params` before reading `slug`:
  - `const { slug } = await params;`
- [x] Make `ProductPage` `async` and `await params` before reading `slug`:
  - `export default async function ProductPage({ params }: PageProps)`
  - `const { slug } = await params;`

## 3. Middleware → Proxy Migration (`src/middleware.ts` → `src/proxy.ts`)
- [ ] Rename `src/middleware.ts` to `src/proxy.ts` (Next.js 16 deprecates `middleware.ts` in favor of `proxy.ts` on the Node.js runtime).
- [ ] Rename the exported function `export async function middleware(request: NextRequest)` to `export async function proxy(request: NextRequest)`.
- [ ] Keep `export const config = { matcher: [...] }` unchanged.

## 4. Already Verified (No Changes Needed)
- [x] `next.config.mjs`: Already uses `images.remotePatterns` (no `images.domains` or removed experimental flags).
- [x] `cookies()` / `headers()` / `draftMode()` from `next/headers`: Not used anywhere in `src/`.
- [x] `src/app/api/manager/cashiers/route.ts` & `src/app/auth/callback/route.ts`: Use `request.cookies` and `new URL(request.url)`, which remain unchanged.
- [x] `useRef` calls across `src/`: All already pass an initial value (React 19 TypeScript compatible).
- [x] `next/image` & `next/link`: No `legacyBehavior`, `onLoadingComplete`, or custom `quality` props found.

## 5. Post-Upgrade Verification
- [ ] Run `npx tsc --noEmit` to confirm zero TypeScript errors with React 19 + Next.js 16 types.
- [ ] Run `npm run build` (note: Turbopack is the default bundler in Next.js 16) and confirm all routes—including `/product/[slug]`, `/live`, `/pos`, `/login`, `/search`, `/kids`—build cleanly.
- [ ] Run `npm run dev` and smoke-test auth redirects (`/account`, `/pos`, `/inventory`, `/reports`), `/product/[slug]`, `/live`, and `/api/manager/cashiers`.
