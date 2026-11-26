# Barrio Fiesta Booth

An online photobooth with a Filipino fiesta theme. Visitors pick a photo layout and a hand-painted template, take photos with their webcam or phone camera, apply a filter, and download, share or print the finished strip.

Everything runs in the browser. There's no sign-up, no backend and no uploads. Photos never leave the visitor's device.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion (booth countdown, lazy-loaded) · Canvas 2D + Web Worker filters · Vitest · Playwright + axe

---

## Quick start

Requires **Node.js 20.9+** (developed on Node 24).

```bash
npm install
npm run dev          # http://localhost:3000
```

### Testing on your phone

Phones only allow the camera on `https://` pages, so opening `http://192.168.x.x:3000` loads the site but the camera can't start.

**Option A: HTTPS link from your computer (same Wi‑Fi, simplest)**
1. `npm run build && npx next start -p 3123`
2. In a second terminal: `npm run phone`. It prints a link such as `https://192.168.1.23:3444/booth`.
3. Open that link on your phone. At the "not private" warning, tap **Advanced → Proceed** (Android) or **Show Details → visit this website** (iPhone), then allow the camera.

**Option B: dev server over HTTPS (hot reload)**
1. Stop any running `npm run dev`. Only one dev server can run per project.
2. Run `npm run dev:phone`. The first run creates a self-signed certificate and may ask for permission to install it.
3. On your phone, open `https://<your-computer-ip>:3443/booth`. Find the IP with `ipconfig` and look for the IPv4 address.
4. The phone will warn that the certificate isn't trusted, because it was made for your computer. On Android Chrome tap **Advanced → Proceed**; on iPhone Safari tap **Show Details → visit this website**. Then allow the camera.
5. If the phone can't connect at all, allow Node.js through Windows Firewall on private networks.

**Option C: a Vercel preview (most reliable)**
Run `npx vercel` and open the preview URL on your phone. It has real HTTPS, so there are no warnings, and it's the same as production.

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Exports motif/sample SVGs, then builds for production |
| `npm start` | Serves the production build |
| `npm test` | Unit tests (layouts, filters, cover-crop, templates, booth state) |
| `npm run test:e2e` | Playwright end-to-end tests using Chromium's fake webcam (builds first) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run motifs` | Re-export `public/assets/motifs/*.svg` and `public/assets/samples/*.svg` |
| `npm run art` | Rasterize motifs to WebP and make the paper-grain tile, for fast marketing pages |
| `npm run showcase` | Re-render the pre-made template sample strips (needs `npm run dev` running; set `SHOWCASE_URL` if not on port 3000) |
| `npm run phone` | HTTPS link for testing the camera on a phone over Wi‑Fi (see above) |
| `node scripts/lighthouse.mjs` | Lighthouse audit (median of 3 runs) against `next start -p 3123` |

## Features at a glance

- **Booth:** 6 layouts and 14 templates. The 4 **main** templates (*Bario Fiesta*, *Maskara Fiesta*, *Simpleng Pista*, *Sayawan*) come first, followed by the seasonal *Paskong Pinoy* and the rest. Also: 4 filters baked into exports, retake-one-shot, caption and date stamp.
- **Border colours:** guests can recolour the strip border with 8 greens, Olive Green or Sage Green, or keep the template default.
- **E-copies:** 300 DPI PNG, phone JPG, animated GIF, ZIP of the shots, the phone's share sheet, and print (including two 2×6 strips on one 4×6 sheet).
- **Stickers:** drag them onto the strip (or move them with the arrow keys); they're baked in on export.
- **Keeps your strip if the page reloads:** saved on the device for 24 hours, and offered back as "Continue your strip?". Never used in event mode.
- **Event (kiosk) mode** at `/event`: the host sets the event name, hashtag, logo and an optional top-line credit (e.g. "BY: GETLAUNCH.PH"), then shares a link. Each guest picks their own layout and template. The booth then runs full screen, keeps the screen awake, starts with Space or a Bluetooth clicker, has an optional selfie light, and resets itself for the next guest after inactivity.
- **Taglish toggle** for all guest-facing booth text.
- **Works offline** after the first visit (service worker), and can be installed to the home screen.

---

## Deploy to Vercel

1. Push this folder to a GitHub, GitLab or Bitbucket repo.
2. In Vercel, choose **Add New → Project** and import the repo. The framework is detected as Next.js automatically.
3. Add an environment variable **`NEXT_PUBLIC_SITE_URL`** set to your production URL, e.g. `https://fiestabooth.ph`. It's used for canonical URLs, `sitemap.xml`, `robots.txt` and Open Graph tags.
4. Deploy. Every page is static, so there are no serverless functions to configure.

Or from the CLI: `npx vercel` (preview) and `npx vercel --prod`.

---

## How it works

```
app/                    Pages (/, /booth, /templates, /how-it-works, /faq, 404) + SEO files
components/
  booth/                The 4-step booth: Stepper, LayoutStep, TemplateStep, CameraStep, ReviewStep, EcopyPanel
  home/                 Home page sections
  strip/                StripPreview (renders via the real compositor), FilteredFrame (live CSS filter)
  site/, ui/, art/      Navbar, footer, buttons, motif images
lib/
  layouts/              layouts.json (slot geometry) + zod validation
  templates/            Template configs, procedural painters, SVG motifs, anchor resolution
  filters/              Pure pixel filters (getImageData) + CSS preview equivalents
  canvas/               composeStrip (the compositor), cover-crop, exporters, asset loading
  booth/                Reducer (step state machine), camera hook, capture sequence, sounds
  ecopy/                PNG / JPG / ZIP e-copies + Web Share
public/assets/          Generated motif and sample-photo SVGs (from `npm run motifs`)
tests/unit, tests/e2e   Vitest and Playwright
```

**One compositor for everything.** `lib/canvas/composeStrip.ts` draws a layout, template, photos, filter and caption onto a canvas. The same function makes the template thumbnails (scaled down), the review preview and the final 300 DPI export, so what you see is what you download.

**Filters run in two places.**
- **Live preview:** a CSS `filter` plus blended overlay layers (`FilteredFrame`).
- **Export:** pure functions in `lib/filters/` that change the pixels through `getImageData`. That's why Safari gets the same result (it ignores `ctx.filter`).

Photos are stored unfiltered, so changing the filter or template on the review step never needs a retake.

**Photos are never stretched.** `coverCrop()` center-crops each photo to its slot's aspect ratio, and the camera preview box uses that same aspect ratio, so the framing you see is what prints.

### E-copy options (review step)

| Option | Format | Best for |
| --- | --- | --- |
| Download PNG | Full 300 DPI (e.g. 1200×1800) | Printing, archiving |
| Share | Native share sheet (Web Share API) | Messenger, Viber, email, AirDrop. Shows on supported phones and browsers |
| Phone JPG | ~1600 px JPEG | Sending in chats where file size matters |
| Photos (ZIP) | Each filtered shot, uncropped | Posting single photos |
| Print | Print-ready `@page` size | 4×6, 6×4, 2×6, or two 2×6 strips on one 4×6 sheet |

All files are generated on the device. Nothing is uploaded.

---

## Add a new template

1. Open `lib/templates/index.ts`, copy an existing template object (for example `banderitas`) and give it a unique `slug`, `name`, `category` (`Elegant`, `Cute`, `Vintage` or `Fun`) and `recommendedFilter`.
2. Style it:
   - `background.color` and an optional `background.paint(p)` that uses painters from `lib/templates/painters.ts` (`paperTexture`, `stripes`, `buntingRow`, `laceBorder`, `woodGrain`, `awning`, `jeepneyBands`, `agedPaper`, …).
   - `slot`: corner `radius` (fraction of the slot's short side), optional `matte`, `frame`, `shadow`, and `paintFrame` / `paintOverlay` hooks for per-photo effects.
   - `decorations`: SVG motifs pinned to anchors (`header-center`, `footer-left`, `top-right`, `slot-tr`, …). `size`, `dx` and `dy` are fractions of the layout's short side, so they scale to every layout. Header and footer motifs automatically shrink to fit their zone.
   - `foreground(p)`: drawn over the photos (borders, film edges, `scatter()` doodles that avoid faces).
   - `caption`: font (`script`, `serif` or `sans`), color and default text.
3. Add it to the `TEMPLATES` array. It appears on the Templates page, in the booth and in the carousel automatically.
4. Check all six layouts at **`/dev/matrix`** (dev server only).
5. With `npm run dev` running, run `npm run showcase` to make its sample images for the home and Templates pages. If you added or changed a motif, run `npm run motifs && npm run art` first.
6. Run `npm test`. It verifies that every motif exists, that header and footer decorations fit in every layout, and that the template has its showcase images.

Seasonal templates can set `badge` (e.g. `"New · Pasko"`) to get a ribbon on their cards.

### Add or edit a motif (SVG art)

Motifs are original watercolor-style SVGs written in code in `lib/templates/motifs.ts`. A shared "wash" filter adds the hand-painted edges. Add an entry to `MOTIFS` with its `w`, `h` and `body`, add the id to the `MotifId` union, then run `npm run motifs` to refresh the static copies used by the marketing pages.

## Add a new layout

1. Add an entry to `lib/layouts/layouts.json`: `id`, `cuts`, `orientation`, `width` and `height` in pixels at 300 DPI (e.g. 4×6 in = 1200×1800), `header` and `footer` zones, and a `slots` array of `{x, y, w, h}` rectangles. Set `printTwoUp: true` only for 2×6 strips.
2. If you add a new `cuts` value, extend the `cuts` union in `lib/layouts/index.ts` and `CUT_OPTIONS`.
3. Add a short description to `describeLayout()`.
4. Run `npm test`. The layout tests check that slots stay inside the canvas, don't overlap, and leave room for the header and footer. Then look at `/dev/matrix`.

---

## Privacy & security

- No backend, no analytics, no cookies. Camera frames, captures and exports exist only in memory and blob URLs in the visitor's tab.
- The `Permissions-Policy` header allows the camera for this site only and blocks the microphone and location (see `next.config.ts`).
- `?template=` is validated against the known slugs before use. Uploads are checked for type and size (25 MB maximum).

## Accessibility

- Keyboard reachable throughout: radio groups for choices, a WAI-ARIA tab set for the filter demo, and an accordion FAQ.
- Visible focus rings, a skip link, aria-live announcements for the shot count and countdown, and labelled controls.
- `prefers-reduced-motion` turns off scroll reveals and countdown zooms.

## Testing notes

- Unit tests (`tests/unit`) cover the pure logic: layout geometry, cover-crop maths, every filter, template and anchor fitting, and the booth state machine.
- End-to-end tests (`tests/e2e`) run Chromium with `--use-fake-device-for-media-stream`. They take a full 4-shot strip, retake one shot, check that exported PNGs are exactly 600×1800 and 1800×1200, check the JPG and ZIP e-copies, the template deep link, the camera-denied → upload fallback, rejected uploads, the FAQ keyboard behaviour, the mobile menu, the 404 page and the SEO files.
- `tests/e2e/mobile.spec.ts` runs on an emulated Pixel 7 (Chrome) and iPhone 14 (WebKit): tap targets, no sideways scrolling, the camera flow, the camera-unavailable state, and the upload fallback.
- `tests/e2e/enhancements.spec.ts` covers session resume, event mode (setup → camera → branded export → next guest), the idle reset (with a fake clock), stickers, the GIF, the Taglish toggle, the selfie light, offline mode, and the before/after slider.
- `tests/e2e/a11y.spec.ts` runs axe (WCAG 2.2 AA) on every page and the main booth states; serious or critical issues fail the build.
- `scripts/qa-*.mjs` take visual QA screenshots; `scripts/lighthouse.mjs` and `scripts/lighthouse-diagnose.mjs` measure performance.
