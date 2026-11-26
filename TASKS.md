# Fiesta Booth: Enhancement Tracker

Status key: ✅ done & verified · 🔄 in progress · ⬜ to do · ⏸ waiting on a decision or someone else

Last updated: 2026-11-26

## 1. Stability & quality

| # | Item | Status | Notes |
|---|------|--------|-------|
| 1.1 | Keep photos if the page reloads (save session on the device) | ⬜ | IndexedDB, same device only |
| 1.2 | Run filters in a background worker (no freezing on low-end phones) | ⬜ | |
| 1.3 | Accessibility audit (axe) on every page | ⬜ | |
| 1.4 | Lighthouse audit (target 90+) | ⬜ | |

## 2. Business features

| # | Item | Status | Notes |
|---|------|--------|-------|
| 2.1 | Event (kiosk) mode: fullscreen, auto-reset, screen kept awake, clicker/space-bar start | ⬜ | |
| 2.2 | Event branding: event name, hashtag, logo; shareable setup link | ⬜ | |
| 2.3 | Christmas template "Paskong Pinoy" (parol, belen) | ⬜ | |
| 2.4 | QR code e-copy to guests' phones | ⏸ | Needs: client OK on optional cloud upload + Vercel Blob storage |

## 3. Feature enhancements

| # | Item | Status | Notes |
|---|------|--------|-------|
| 3.1 | Animated GIF export | ⬜ | |
| 3.2 | Stickers on the review step | ⬜ | |
| 3.3 | Selfie fill light (screen flash for front camera) | ⬜ | |
| 3.4 | Sharper Android captures (full-resolution photo API) | ⬜ | |
| 3.5 | Works offline / installable (PWA) | ⬜ | |
| 3.6 | Taglish / Filipino language toggle | ⬜ | |

## 4. Design polish

| # | Item | Status | Notes |
|---|------|--------|-------|
| 4.1 | Bunting under the header overlapping content on phones | ⬜ | |
| 4.2 | Filter chips show a sample photo when the camera is off | ⬜ | |
| 4.3 | Before/after slider for the filter demo | ⬜ | |
| 4.4 | Larger 2×6 strip previews on the template step (phones) | ⬜ | |
| 4.5 | Commissioned watercolor art to replace the code-drawn illustrations | ⏸ | Needs an illustrator; templates are ready to swap art in |
| 4.6 | Real guest photos on the home page | ⏸ | Needs client photos (with consent) |

## 5. Launch

| # | Item | Status | Notes |
|---|------|--------|-------|
| 5.1 | Vercel preview deploy (real https, shareable) | ⏸ | Needs your go-ahead: publishes the site |
| 5.2 | Test on a real iPhone and Android phone | ⏸ | You: open the preview link and run through the booth |
| 5.3 | Set `NEXT_PUBLIC_SITE_URL` to the final domain | ⏸ | Once the domain is known |

## Change log

- 2026-11-26: Tracker created.
