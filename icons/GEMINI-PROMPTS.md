# Solo icons: Gemini prompts (flat gradient style)

> Looking for the playful 3D style? See [GEMINI-PROMPTS-PLAYFUL.md](GEMINI-PROMPTS-PLAYFUL.md).

These prompts make 16 icons in the style of [`style-reference.png`](style-reference.png). They are bold, flat, colourful objects built from a few simple shapes with soft gradients, and each one has small details.

**Main rule:** every icon must read clearly on a white background and on a black background. The previous 3D set failed this. The **contrast rules** in the prompt are there to prevent it, and each sheet prompt repeats them on purpose.

## How to use
1. Open Gemini and attach **`icons/style-reference.png`**. The reference image matters more than any wording.
2. Paste **Sheet 1** and save the result as `icons/sheet-1.png`.
3. Start a **new chat**, attach the reference again, then paste **Sheet 2**. Save the result as `icons/sheet-2.png`.
4. Cut both sheets and check them on white and black:
   ```
   npm run icons -- icons/sheet-1.png --set flat --grid 4x2 --names cafe,salon,gamezone,spark,qr,gift,coin,wallet --preview
   npm run icons -- icons/sheet-2.png --set flat --grid 4x2 --names story,reel,verified,trophy,megaphone,hourglass,success,fire --preview
   ```
   Each run writes `icons/_preview.png`, which shows every icon on a white strip and a black strip at 96 px and 32 px. Before you accept a sheet, every icon must be easy to read on both strips at both sizes.
5. If one icon fails, regenerate only that icon with the **single icon** prompt.

**Why 8 icons per sheet:** fewer icons per image means more detail in each icon and more consistent shapes.

**Why a white background:** this style is native to white. The cut script removes only background that is connected to pure white, so pale highlights inside an icon are kept, and holes like the middle of a pretzel are still cleared.

---

## Sheet 1
```
Create ONE image, 2048×1024 pixels, landscape: a grid of 8 app icons, 4 columns × 2 rows, on a plain white background. Match the attached reference image's icon style exactly.

STYLE (follow precisely, identical for all 8 icons)
- Flat vector illustration icons like the reference: bold, playful, premium quick-commerce category icons.
- Each object is built from 5–9 simple, bold, rounded geometric shapes. Corners are softly rounded and there are no thin parts. Include 2–4 small detail shapes per icon (stripes, seeds, a label, a button, a highlight sliver), so each icon feels rich and specific but still simple.
- Every shape is filled with a smooth linear gradient between two shades of the SAME hue. The lighter shade is at the top-left and the deeper shade at the bottom-right, with a lightness change of no more than about 25%.
- Where two shapes overlap, show the overlap as a deeper shade of the front colour, as if the layers were tinted glass (like the tomatoes and ice cream in the reference).
- View: flat front or a gentle three-quarter view. Most objects are tilted 10–25° for energy, as in the reference. Use the same light direction (top-left) on every icon.
- NO outlines or strokes, NO 3D render, NO clay or plastic look, NO texture, grain or noise, NO drop shadows, NO glow, NO ground or contact shadow, NO background tile, circle or badge behind any object, NO text, letters, numbers or logos.

PALETTE (use only these, and keep it vivid and cohesive)
cobalt #2F6BFF, sky #5DB8FF, tomato #FF3D2E, coral #FF6B6B, warm rose #FF7AA2 (never magenta or purple-pink), sunflower #FFC22E, tangerine #FF8A1F, leaf green #2DBE4E, lime #96FF43, mint #6FD99A, caramel #C9792F, chocolate #7A3B1E, lavender #9B8AFB.
Pale tints, for INSIDE shapes only: ice #DCE6FF, cream #FFE9D6.
Ink, for SMALL interior details only: #1E2A4A.

CONTRAST RULES (most important: each icon must work on BOTH a pure white and a pure black app background)
1. The outer silhouette of every icon is made of saturated MID-TONE colours (cobalt, tomato, tangerine, green, sunflower, coral, caramel, lavender). No part of the outer edge may be white, near-white, pale tint, black or near-black.
2. Never use pure white #FFFFFF anywhere. Light materials (paper, milk, ceramic, cream, sugar, screens) use ice #DCE6FF or cream #FFE9D6, and each one must be fully enclosed by, or sit on, a mid-tone shape.
3. Never use black. The darkest colour allowed is ink #1E2A4A, only for small interior details (no more than 10% of an icon), never on the outer edge.
4. At least half of every icon's area is a saturated mid-tone colour, so its silhouette is strong.
5. Self-check: imagine each icon at 32 px on pure white AND on pure black. If any part would disappear, or the silhouette would break apart, recolour that part with a mid-tone.

LAYOUT
- Exactly 4 columns × 2 rows, evenly spaced. Each object sits inside an invisible square that fills about 78% of its cell, optically centred.
- All 8 icons have the SAME visual weight and size: tall objects are scaled to the square's height, wide objects to its width.
- Leave clear empty white gaps between icons. No icon touches another icon or the image edge.
- Background: perfectly flat, solid pure white #FFFFFF everywhere. No gradient, vignette, floor, shadows, grid lines or labels.

THE 8 ICONS, in reading order (left to right, top row first)
1. Café: a chunky ceramic coffee cup on a saucer, tilted slightly. Cobalt cup with sky highlights, a caramel latte surface with a cream latte-art heart, a tangerine saucer, and two soft steam curls drawn as filled tapered shapes in sky.
2. Salon: an open pair of hair scissors, tilted 25°. Sky-to-cobalt blades with an ice highlight sliver on each, chunky tomato finger rings, a small sunflower pivot screw, and a small lavender comb peeking out behind the blades.
3. Game zone: a rounded game controller, tilted 15°. Lavender body, an ink d-pad, four round buttons in tomato, sunflower, leaf green and sky, and two cobalt thumbsticks.
4. All / discover: a cluster of three four-point sparkle stars of different sizes. A large sunflower star, a medium coral star and a small cobalt star, overlapping.
5. QR tag: a price-tag-shaped card tilted 30° like the reference's discount tag. Cobalt tag with a round hole, an ice panel on it holding a chunky simplified QR pattern in ink, and three lime corner squares.
6. Gift: a gift box in three-quarter view. Coral box and lid, a sunflower ribbon crossing it, a big two-loop sunflower bow, and a small tangerine gift tag.
7. Coins: a stack of two thick coins with a third coin standing upright in front. Sunflower faces with caramel edges, an embossed star on the front coin (no letters), and a small ice shine sliver.
8. Wallet: a chunky folded wallet in tangerine and caramel, with a cobalt card and a leaf-green banknote peeking out of the top, and a small sunflower snap button.
```

## Sheet 2
```
Create ONE image, 2048×1024 pixels, landscape: a grid of 8 app icons, 4 columns × 2 rows, on a plain white background. Match the attached reference image's icon style exactly. These icons belong to the SAME set as an earlier sheet, so keep the style, proportions, palette and level of detail identical.

STYLE (follow precisely, identical for all 8 icons)
- Flat vector illustration icons like the reference: bold, playful, premium quick-commerce category icons.
- Each object is built from 5–9 simple, bold, rounded geometric shapes. Corners are softly rounded and there are no thin parts. Include 2–4 small detail shapes per icon (stripes, seeds, a label, a button, a highlight sliver), so each icon feels rich and specific but still simple.
- Every shape is filled with a smooth linear gradient between two shades of the SAME hue. The lighter shade is at the top-left and the deeper shade at the bottom-right, with a lightness change of no more than about 25%.
- Where two shapes overlap, show the overlap as a deeper shade of the front colour, as if the layers were tinted glass (like the tomatoes and ice cream in the reference).
- View: flat front or a gentle three-quarter view. Most objects are tilted 10–25° for energy, as in the reference. Use the same light direction (top-left) on every icon.
- NO outlines or strokes, NO 3D render, NO clay or plastic look, NO texture, grain or noise, NO drop shadows, NO glow, NO ground or contact shadow, NO background tile, circle or badge behind any object, NO text, letters, numbers or logos.

PALETTE (use only these, and keep it vivid and cohesive)
cobalt #2F6BFF, sky #5DB8FF, tomato #FF3D2E, coral #FF6B6B, warm rose #FF7AA2 (never magenta or purple-pink), sunflower #FFC22E, tangerine #FF8A1F, leaf green #2DBE4E, lime #96FF43, mint #6FD99A, caramel #C9792F, chocolate #7A3B1E, lavender #9B8AFB.
Pale tints, for INSIDE shapes only: ice #DCE6FF, cream #FFE9D6.
Ink, for SMALL interior details only: #1E2A4A.

CONTRAST RULES (most important: each icon must work on BOTH a pure white and a pure black app background)
1. The outer silhouette of every icon is made of saturated MID-TONE colours (cobalt, tomato, tangerine, green, sunflower, coral, caramel, lavender). No part of the outer edge may be white, near-white, pale tint, black or near-black.
2. Never use pure white #FFFFFF anywhere. Light materials (paper, milk, ceramic, cream, sugar, screens) use ice #DCE6FF or cream #FFE9D6, and each one must be fully enclosed by, or sit on, a mid-tone shape.
3. Never use black. The darkest colour allowed is ink #1E2A4A, only for small interior details (no more than 10% of an icon), never on the outer edge.
4. At least half of every icon's area is a saturated mid-tone colour, so its silhouette is strong.
5. Self-check: imagine each icon at 32 px on pure white AND on pure black. If any part would disappear, or the silhouette would break apart, recolour that part with a mid-tone.

LAYOUT
- Exactly 4 columns × 2 rows, evenly spaced. Each object sits inside an invisible square that fills about 78% of its cell, optically centred.
- All 8 icons have the SAME visual weight and size: tall objects are scaled to the square's height, wide objects to its width.
- Leave clear empty white gaps between icons. No icon touches another icon or the image edge.
- Background: perfectly flat, solid pure white #FFFFFF everywhere. No gradient, vignette, floor, shadows, grid lines or labels.

THE 8 ICONS, in reading order (left to right, top row first)
1. Story: a smartphone tilted 15°. Cobalt body, a sky-tinted screen (not white) showing a thick circular ring with a coral→sunflower gradient around a round mint avatar, and a small tangerine plus-badge on the ring.
2. Reel: a film clapperboard tilted 15°. Cobalt board, a hinged top arm with diagonal stripes alternating sunflower and ink, and a big rounded ice play-triangle on the board.
3. Verified: a scalloped rosette seal with eight rounded bumps, cobalt with a sky inner disc, a chunky ice check mark in the centre, and two short tomato ribbon tails below.
4. Trophy: a trophy cup in sunflower with tangerine side handles and an ice shine sliver, on a short stem and a cobalt stepped base, with a small coral star on the cup.
5. Megaphone: a megaphone tilted up 20°. Tomato cone, a cream inner mouth enclosed by a tangerine rim, a sunflower handle, and two curved sound-wave bars in sky in front of the mouth.
6. Hourglass: an hourglass tilted 10°. A caramel/chocolate wooden frame with rounded caps, sky glass bulbs, and sunflower sand piled at the bottom with a thin stream in the middle.
7. Success / celebrate: a party popper cone tilted 30°. Cobalt cone with coral diagonal stripes, bursting confetti pieces (sunflower, tomato, leaf green, sky, lavender) and two curly streamers drawn as thick filled shapes.
8. Trending: a lively flame made of three nested layers: a tomato outer flame, a tangerine middle and a sunflower core, with a small separate ember drop in tangerine.
```

---

## Single icon (to redo one that failed)
Attach `icons/style-reference.png`. Replace `<ICON DESCRIPTION>` with that icon's line from the sheet above.
```
Create ONE image, 1024×1024: a single app icon on a perfectly flat, solid pure white #FFFFFF background, centred, filling about 75% of the image. Match the attached reference image's icon style exactly: flat vector, built from 5–9 bold rounded shapes, each with a soft same-hue gradient (lighter top-left), overlaps shown as a deeper shade, 2–4 small detail shapes. No outlines, no 3D, no texture, no shadows, no glow, no tile behind it, no text.
Palette: cobalt #2F6BFF, sky #5DB8FF, tomato #FF3D2E, coral #FF6B6B, warm rose #FF7AA2, sunflower #FFC22E, tangerine #FF8A1F, leaf green #2DBE4E, lime #96FF43, mint #6FD99A, caramel #C9792F, chocolate #7A3B1E, lavender #9B8AFB. Ice #DCE6FF and cream #FFE9D6 inside shapes only. Ink #1E2A4A for tiny details only.
Contrast: the outer silhouette is all saturated mid-tones. No white, pale tint or dark colour on the outer edge, and never pure white or black anywhere. It must read clearly at 32 px on both pure white and pure black.
Icon: <ICON DESCRIPTION>
```

Save it as `icons/<name>.png` (for example `icons/fire.png`), then run:
```
npm run icons -- icons/fire.png --set flat --preview
```

---

## If Gemini drifts: send one of these as a follow-up in the same chat
| Problem | Send this |
|---|---|
| It came out 3D or glossy | `Make it completely flat vector like the reference: no 3D shading, no specular highlights, only soft same-hue linear gradients per shape.` |
| It has outlines | `Remove every outline and stroke. Shapes are defined only by fill colour, like the reference.` |
| Some parts vanish on white | `Recolour any white or pale part on the outer edge with a saturated mid-tone. Pale tints may only sit inside a coloured shape.` |
| Some parts vanish on black | `Replace any dark or black part on the outer edge with a saturated mid-tone. Ink #1E2A4A is only allowed for tiny interior details.` |
| It has shadows or a floor | `Remove all shadows, glow and floor. Flat pure white background only.` |
| Icons are different sizes | `Make all icons the same visual size and weight, each filling about 78% of its cell.` |
| Too plain | `Add 2–4 small detail shapes to each icon (stripes, seeds, a label, a highlight sliver) like the reference, keeping the shapes bold and simple.` |
| Text or letters appeared | `Remove all text, letters and numbers.` |

---

## Cut script reference
| Option | What it does |
|--------|--------------|
| `--set flat` | Sets the icon set (style) to write into: `public/icons/<set>/`. A new name adds a new style to the app. |
| `--label "Flat"` | Sets the style's name in the Flows panel. |
| `--grid 4x2` | Cuts by grid cell, so multi-part icons (steam, confetti, sparkles) stay in one piece. |
| `--names a,b,c` | Names the icons in reading order. Always pass it for these 8-icon sheets. |
| `--bg ffffff` | Sets the background colour. By default the script detects it from the image corners. |
| `--tol 60` | Sets how close to the background a pixel can be and still be removed. Lower it if pale edges get eaten. |
| `--size 256` | Sets the output size in pixels. 256 is enough for 3× retina at the largest size the app shows. |
| `--preview` | Writes `icons/_preview.png`, with every icon on white and on black at 96 px and 32 px. |

The script writes `public/icons/<set>/<name>.png` and updates `lib/icon-sets.json`. The style then shows up in the Flows panel under **Icons**.
