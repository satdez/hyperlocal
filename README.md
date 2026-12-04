# Solo Hyperlocal: clickable prototype

A mobile-first prototype of the flows for creators, brands (outlets) and the WLDD admin desk. It's dark, image-led and kept deliberately simple.

The outlets are real Bengaluru places (Friday by WLDD, Glen's Bakehouse, Smoor, Bodycraft and Loco Bear), shown with their own logos and photos. The app uses no stock images: creators appear as monogram avatars. Rewards and stats are made up.

```bash
npm install
npm run dev        # http://localhost:3000
```

**Deploy:** push the repo to GitHub, then import it in Vercel. No extra settings are needed.

## How it's built

| Area | Where |
|------|-------|
| Screens: creator / brand / admin | `components/creator.js`, `components/brand.js`, `components/admin.js` |
| Screen registry (Flows panel order) | `components/screens.js` |
| UI kit (press, blur-up images, counters, tab bar, swipe cards, confetti, toast) | `components/ui.js` |
| Design tokens and all styles | `app/globals.css` (`--lime`, `--s1`… at the top) |
| Real Bengaluru outlets, approval queue, default scenarios | `lib/data.js` |
| Outlet logos and photos, from each outlet's official site | `public/brands/<outlet>/` (sources in `public/brands/SOURCES.md`) |
| Device frame (desktop only) | `public/bezel-iphone17.png`, with a 402 × 874 screen at (24, 23) |
| Logo | `public/solo-lime.svg` |
| Status bar (time, signal, Wi-Fi, battery) | `public/statusbar/*.svg` (white copies of the originals in `design/statusbar/`) |
| Original design files (bezel, logo, status bar) | `design/` |
| GTM plan | `docs/gtm-plan.md` |
| Raw Gemini icon sheets | `icons/source/` |

**Libraries:**
- **Icons:** `lucide-react`.
- **Animation:** `motion` (spring physics, shared-layout pills, drag).
- **Accessibility:** the app respects the operating system's "reduce motion" setting.

**Layout:** on desktop the app renders inside the iPhone 17 bezel, with the ⚙ Flows panel beside it. On a phone it goes full screen and the Flows button floats at the bottom right.

**Using it:** the Flows panel lets you switch role, jump to any screen and flip scenarios: signed in, eligible, campaign full, story or reel, approved or rejected, new brand, and self-serve or managed. The browser's Back button works as in-app back, and `/#tasks` links to a screen directly.

## Icon styles

You can switch the app's icons in the Flows panel, under **Icons**. The choice is saved in the browser.

| Style | Where it comes from |
|---|---|
| **Line** | Solo's own SVG set, in `components/glyphs.js`. This is the default. |
| **3D** | `public/icons/3d/` |
| **Flat** | `public/icons/flat/`, cut from `icons/source/flat-sheet-*.png` |
| **Playful** (once generated) | `public/icons/playful/`, from the prompts in [`icons/GEMINI-PROMPTS-PLAYFUL.md`](icons/GEMINI-PROMPTS-PLAYFUL.md) |

Each generated set lives in `public/icons/<set>/<name>.png`, and `lib/icon-sets.json` lists the sets. If a set is missing an icon, the app shows the line version of it.

**Adding a new style:**
1. Generate the icon sheets with the prompts in [`icons/GEMINI-PROMPTS.md`](icons/GEMINI-PROMPTS.md).
2. Cut them into a new set:
   ```bash
   npm run icons -- icons/sheet-1.png --set neon --label Neon --grid 4x2 --names cafe,salon,gamezone,spark,qr,gift,coin,wallet --preview
   ```
3. Reload the app. The new style appears in the panel.

The `--preview` option shows every icon on white and on black, so you can check contrast before using a set.

## Map

The map uses OpenStreetMap tiles, darkened with a CSS filter, by default. To use Google Maps, set `NEXT_PUBLIC_GOOGLE_MAPS_KEY`.
