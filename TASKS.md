# Fiesta Booth: Enhancement Tracker

Status key: ✅ done & verified · 🔄 in progress · ⬜ to do · ⏸ waiting on a decision or someone else

Last updated: 2026-11-26

**Verification:** 92 unit tests, 50 browser tests (desktop Chrome, Android/Pixel 7, iPhone 14/WebKit), axe accessibility scans on every page, and Lighthouse. All passing. 4 browser tests are skipped by design: 3 need a camera, which WebKit can't simulate, and 1 needs the `npm run phone` https link.

## 1. Stability & quality

| # | Item | Status | Notes |
|---|------|--------|-------|
| 1.1 | Keep photos if the page reloads | ✅ | Saved on the device (IndexedDB) for 24 h, offered back as "Continue your strip?". Off in event mode. Stored data is validated before use. |
| 1.2 | Filters run in a background worker | ✅ | Web Worker, with an automatic in-page fallback. Exports are unchanged. |
| 1.3 | Accessibility audit (axe, WCAG 2.2 AA) | ✅ | Fixed: logo and template link names, low-contrast labels, an unlabeled logo input, decorative thumbnails, the event host button, and hidden site navigation still reachable in event mode. Lighthouse accessibility is now 100 on every page. |
| 1.4 | Lighthouse audit | ✅ / ⚠ | **Desktop 98–100** on all pages. Accessibility, best practices and SEO are **100** everywhere, and layout shift is **0**. **Mobile:** booth 90, FAQ 98, how-it-works 95, event 85, templates 82, home 71. Home and templates are limited by image load time on the simulated slow-4G phone. See "Performance work" below. |

## 2. Business features

| # | Item | Status | Notes |
|---|------|--------|-------|
| 2.1 | Event (kiosk) mode | ✅ | `/event` setup page and a shareable link. Full screen, screen kept awake, Space/clicker starts the countdown, 5 s countdown by default, idle reset with a 10 s warning, "Done · next guest" button, site navigation hidden. |
| 2.2 | Event branding | ✅ | Event name (caption), hashtag (with the date), and a logo in the strip header. The logo stays on the host device; everything else is in the link. |
| 2.3 | Christmas template "Paskong Pinoy" | ✅ | New parol, poinsettia and bell artwork, a "New · Pasko" badge, and it's in the hero. |
| 2.4 | QR code e-copy to guests' phones | ⏸ | Needs the client's OK on optional cloud upload (breaks "no uploads") and a Vercel Blob store |

## 3. Feature enhancements

| # | Item | Status | Notes |
|---|------|--------|-------|
| 3.1 | Animated GIF export | ✅ | Each shot with the caption, filtered, looping (~520 px) |
| 3.2 | Stickers on the review step | ✅ | 11 stickers; drag, arrow keys, resize, rotate, remove; baked into the PNG/JPG; kept on reload |
| 3.3 | Selfie fill light | ✅ | Screen flashes white just before front-camera shots; on by default in event mode |
| 3.4 | Sharper Android captures | ✅ | Uses the camera's full-resolution photo mode where available; falls back to the video frame. Needs a real Android phone to confirm the quality gain. |
| 3.5 | Works offline / installable | ✅ | Service worker (starts after the page is idle), 192/512 icons, manifest |
| 3.6 | Taglish toggle | ✅ | All guest-facing booth text; the choice is remembered. Marketing pages stay English. |

## 4. Design polish

| # | Item | Status | Notes |
|---|------|--------|-------|
| 4.1 | Bunting under the header overlapping content | ✅ | Solid backing |
| 4.2 | Filter chips when the camera is off | ✅ | Show a sample photo |
| 4.3 | Before/after slider for the filter demo | ✅ | Drag or arrow keys |
| 4.4 | Larger 2×6 previews on the template step | ✅ | 300 px tall box |
| 4.5 | Commissioned watercolor art | ⏸ | Needs an illustrator; the art files can be swapped without code changes |
| 4.6 | Real guest photos on the home page | ⏸ | Needs client photos (with consent) |

## 6. Client request: Bario Fiesta templates, green borders, event mode choice

| # | Item | Status | Notes |
|---|------|--------|-------|
| 6.1 | Four main templates from the client's references | ✅ | *Bario Fiesta* (speckled pink/orange bands, washi tape, banderitas, fans, red dancer, vertical year), *Maskara Fiesta* (fireworks, festival mask, fans), *Simpleng Pista* (white, dashed frame, fans, sun dancer, black sparkle), *Sayawan* (purple dancer, Philippine sun). Original artwork, typewriter lettering, white caption label. Listed first with a "Main" ribbon and shown in the home page hero. Work in all 6 layouts. |
| 6.2 | Border colour choices (8 greens + Olive Green + Sage Green) | ✅ | "Border colour" swatches on the review step (plus "Template default"). Baked into PNG/JPG/print; saved with the session; works on every template. |
| 6.3 | Event mode: no template/layout at setup; guests choose after Start | ✅ | Setup page fields removed; each guest goes Layout → Template → Camera; idle reset and "next guest" return to the layout step. Old links containing template/layout are ignored. |
| 6.4 | Optional top line (e.g. "BY: GETLAUNCH.PH") | ✅ | New event setup field; printed in typewriter lettering at the top of every strip. |
| 6.5 | Confirm whether the older 10 templates should stay | ⏸ | Kept, listed after the main four. Can be hidden or removed if the client prefers only the main set. |

## 7. Branding: Barrio Fiesta Booth × GetLaunch PH

| # | Item | Status | Notes |
|---|------|--------|-------|
| 7.1 | Rename to "Barrio Fiesta Booth" | ✅ | Logo wordmark, page titles, share text, social preview image, app manifest, download filenames (`barrio-fiesta-booth-…png`) |
| 7.2 | Loading screen with "Powered by GetLaunch PH" | ✅ | Shown once per visit; fades when the page is ready (min ~0.9 s); hides itself after 6 s even if scripts fail. Enhanced (2026-11-27): corner fan motifs (fanRed/Blue/Purple/Yellow) slide in from each corner; 11-flag denser bunting; confetti-burst dots radiate from the logo on pop-in; "Tara, picture tayo!" tagline fades up 0.7 s after load; shimmer-wave progress bar; floating colour particles drift upward; ✦ sparkle accents pulse in four quadrants. |
| 7.3 | "Powered by GetLaunch PH" at the bottom, linked to getlaunchph.com | ✅ | Footer of every page (opens in a new tab). In event mode it's plain text so guests can't leave the kiosk. |
| 7.4 | Template name spelling: "Bario Fiesta" vs "Barrio" | ⏸ | Template kept as "Bario Fiesta" to match the reference strips; can switch to "Barrio Fiesta" |

## 5. Launch

| # | Item | Status | Notes |
|---|------|--------|-------|
| 5.1 | Vercel preview deploy | ⏸ | Needs your go-ahead (publishes the site) |
| 5.2 | Test on a real iPhone and Android phone | ⏸ | You: event mode, selfie light, GIF and share on real devices |
| 5.3 | Set `NEXT_PUBLIC_SITE_URL` | ⏸ | Once the domain is known |
| 5.4 | Re-check mobile Lighthouse on Vercel | ⏸ | After 5.1: Vercel's CDN and image caching should lift home and templates; lab numbers on this PC are throttled and noisy |

## Performance work done during 1.4

- Marketing strips are now pre-rendered WebP files (`npm run showcase`) instead of being drawn live on every visit.
- Watercolor motifs and the paper grain are rasterized (`npm run art`); live SVG filters were the main mobile slowdown.
- Removed zod from the browser (replaced with small hand-written checks, still tested) and Framer Motion from marketing pages (CSS instead). Framer is now lazy-loaded in the booth only.
- The booth's first screen is fully server-rendered, which eliminated a big layout shift (CLS 0.5 → 0).
- The decorative script font is no longer preloaded; the paper-grain painter skips detail invisible at thumbnail sizes.

## Change log

- 2026-11-27: Renamed to Barrio Fiesta Booth; added loading screen and "Powered by GetLaunch PH" credit (section 7). Enhanced loading screen with corner fans, confetti burst, shimmer progress bar, sparkle accents, floating particles, and staggered fade-in animations.
- 2026-11-26: Added the 4 main Bario Fiesta templates, green border choices, and guest-chosen template/layout in event mode (section 6).
- 2026-11-26: Tracker created. All items in groups 1–4 done except those waiting on outside input (2.4, 4.5, 4.6). Launch items (5.x) wait on your go-ahead.
