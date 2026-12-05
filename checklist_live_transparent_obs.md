# Checklist: Transparent Live Countdown for OBS Local Video

## Goal
Make the white/light countdown theme (`light` / currently "Boutique Lin") in `/live` **transparent by default**, with **white text and strong drop-shadows**, so it can be layered directly over a local video in OBS Studio without hiding the video behind an opaque background.

---

## 1. Fix Root `<body>` Background Blocking OBS Transparency
- [x] Inspect `src/app/layout.tsx` (line 106), where `<body>` currently has `bg-white` (`bg-white text-charcoal antialiased`).
- [x] Ensure `document.documentElement` (`<html>`) and `document.body` (`<body>`) have `background: transparent` / `backgroundColor: 'transparent'` whenever `/live` is in transparent mode (and restore on unmount), so OBS Browser Source does not render an opaque white page underneath the fixed `/live` container.

## 2. Make the Light Theme (`light`) Transparent by Default
- [x] Update `isTransparentMode` in `src/app/live/page.tsx` so it is `true` whenever `settings?.theme === 'light'` **or** when URL parameters (`?transparent=true`, `?transparent=1`, `?bg=transparent`) are present.
- [x] Verify `backgroundStyle` returns `backgroundColor: 'transparent'` and `backgroundImage: 'none'` when `isTransparentMode` is `true`, both before live (`!isLive`) and when live (`isLive`).
- [x] Confirm the top ambient glow bar (`!isTransparentMode`) stays hidden in transparent mode.

## 3. Update Text & UI Contrast for Video Overlay Readability
- [x] Replace `text-charcoal` and light-mode dark borders with **white text + strong drop-shadows** (e.g., `text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]`) when transparent mode is active, so the title, subtitle, brand header, and countdown digits (`Jours`, `Heures`, `Minutes`, `Secondes`) remain crisp over any local video.
- [x] Keep the `EN DIRECT MAINTENANT` / `NOUS SOMMES EN DIRECT !` zero-state readable over video with strong drop-shadow and translucent badge styling.
- [x] Ensure footer quick controls and manager settings button (hidden when `?clean=true`) remain legible against a transparent background.

## 4. Update Manager Settings UI & OBS URL Helper
- [x] Rename the `light` theme button in the Manager Settings drawer (`src/app/live/page.tsx`, lines 973–983) from **"Boutique Lin"** to **"Transparent (OBS)"** (or similar clear label) so it is obvious that this option makes the background transparent.
- [x] Keep **"Obsidian Sombre"** (`dark`) as the opaque dark-background theme.
- [x] Verify `copyObsUrl` (`${window.location.origin}/live?clean=true`) works cleanly with the transparent theme (and hides controls/cursor prompts in OBS).

## 5. Hide Global `<Header />`, Store Map & `<Footer />` on `/live`
- [x] Add `'/live'` to `PORTAL_PREFIXES` in `src/components/common/ConditionalFooter.tsx` (`['/pos', '/inventory', '/reports', '/live']`) so `<StoreLocation />` (Google Map) and `<Footer />` are not rendered behind the transparent `/live` page.
- [x] Check `usePathname()` in `src/components/common/Header.tsx` and return `null` when `pathname === '/live' || pathname?.startsWith('/live/')` so the announcement bar and store navbar do not show behind the transparent `/live` page.
- [x] Fix `Header.tsx` `useEffect` cleanup hooks by ensuring the early `return null` only runs before the component JSX `return (` (resolving `TypeError: destroy is not a function`).

## 6. Verification & OBS Studio Setup Check
- [ ] Test `/live` with **Obsidian Sombre** (`dark`) selected: confirm the dark gradient background renders normally.
- [ ] Test `/live` with **Transparent (OBS)** (`light`) selected: confirm the page background (including `<html>` and `<body>`) is completely transparent and text is white with drop-shadow.
- [ ] Test `/live?clean=true` in OBS Studio:
  1. Add **Media Source** (local video) as the bottom layer.
  2. Add **Browser Source** above it pointing to `https://<your-domain>/live?clean=true` (or `http://localhost:3000/live?clean=true`).
  3. Confirm the local video plays visibly behind the live countdown timer.
