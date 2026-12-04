# Solo icons: Gemini prompts (playful 3D style)

These prompts make the same 16 icons as the flat set, in the style of [`style-reference-playful.png`](style-reference-playful.png). They look like chunky, toy-like 3D objects with a soft matte finish, bright primary colours and simple friendly shapes. The result becomes a new **Playful** style in the Flows panel under **Icons**.

**Contrast:** the reference has a few icons that would vanish in our app. The white dice, white cloud and white clapperboard disappear on white, and the black chip and dark grey camera disappear on black. The prompts forbid white, grey and black bodies. Every object keeps the playful look, but its outer shape is a bright mid-tone.

## How to use
1. Open Gemini and attach **`icons/style-reference-playful.png`**.
2. Paste **Sheet 1** and save the result as `icons/playful-1.png`.
3. Start a **new chat**, attach the reference again, then paste **Sheet 2**. Save the result as `icons/playful-2.png`.
4. Cut both sheets into the new style:
   ```
   npm run icons -- icons/playful-1.png --set playful --label Playful --grid 4x2 --names cafe,salon,gamezone,spark,qr,gift,coin,wallet --preview
   npm run icons -- icons/playful-2.png --set playful --grid 4x2 --names story,reel,verified,trophy,megaphone,hourglass,success,fire --preview
   ```
5. Open `icons/_preview.png`. Every icon must be easy to read on both the white strip and the black strip. If one isn't, redo just that icon with the **single icon** prompt.
6. Reload the app, then choose **Playful** in the Flows panel under **Icons**.

---

## Sheet 1
```
Create ONE image, 2048×1024 pixels, landscape: a grid of 8 app icons, 4 columns × 2 rows, on a plain white background. Match the attached reference image's 3D icon style exactly. Ignore the website buttons in the reference ("Visit site", expand and search buttons): they are not part of the style.

STYLE (follow precisely, identical for all 8 icons)
- Playful 3D icons like the reference: chunky, rounded, toy-like objects with a soft matte, slightly satin finish, like premium vinyl toys or clay. Simple, friendly, bold forms with generous rounded edges and no thin or fiddly parts.
- Each object has 2–4 clear details that make it instantly recognisable (stripes, buttons, a tag, a sticker, a handle), sculpted as raised or inset 3D shapes.
- Lighting: a soft studio key light from the top-left with gentle shading. Colour stays rich and saturated in the shadows, never grey or muddy. Small soft highlights on the top-left surfaces only.
- Camera: a gentle three-quarter view from slightly above. Many objects are tilted 10–25° for a lively, playful feel, as in the reference. Same camera height and lens feel on every icon.
- NO outlines, NO text, letters, numbers or logos, NO background tile, circle or badge behind any object, NO floor, NO cast shadow or contact shadow under the objects, NO reflections, NO glow.

PALETTE (bright, primary and cohesive, as in the reference)
tangerine #FF8A1F, sunflower #FFC22E, tomato red #FF3D2E, coral #FF6B6B, cobalt #2F6BFF, sky #4FB6FF, grass green #2DBE4E, lime #96FF43, lavender #9B8AFB, caramel #C9792F.
Light accent, for small parts only: cream #FFE9D6. Dark accent, for tiny details only: ink #1E2A4A.

CONTRAST RULES (most important: each icon must work on BOTH a pure white and a pure black app background)
1. The main body and the whole outer silhouette of every icon are bright SATURATED MID-TONE colours from the palette. Unlike the dice, cloud, clapperboard, chip and camera in the reference, no object may have a white, grey, silver, black or dark-grey body.
2. Never use pure white, light grey or near-white for any large surface. White-ish materials (paper, ceramic, screens, labels) use cream #FFE9D6 or pale sky, only as small inner parts sitting on a coloured body.
3. Never use black, charcoal or dark grey surfaces. The darkest colour allowed is ink #1E2A4A, only for tiny details (no more than 10% of an icon), never on the outer edge.
4. Highlights stay inside the object. The outer edge never fades to white or dark, and every icon has a clean, solid, fully coloured silhouette.
5. Self-check: imagine each icon at 32 px on pure white AND on pure black. If any part would vanish, recolour that part with a bright mid-tone.

LAYOUT
- Exactly 4 columns × 2 rows, evenly spaced. Each object sits inside an invisible square that fills about 78% of its cell, optically centred.
- All 8 icons have the SAME visual size and weight.
- Leave clear empty white gaps between icons. No icon touches another icon or the image edge.
- Background: perfectly flat, solid pure white #FFFFFF everywhere. No gradient, vignette, floor, shadows, grid lines or labels.

THE 8 ICONS, in reading order (left to right, top row first)
1. Café: a chunky cobalt coffee mug on a tangerine saucer, tilted slightly. Caramel coffee with a raised cream latte-art heart, and two puffy sky-blue steam swirls as solid rounded 3D shapes.
2. Salon: big toy-like hair scissors, open and tilted 25°. Sky-blue rounded blades, chunky tomato-red finger loops, a sunflower pivot button, and a lavender comb behind them.
3. Game zone: a chubby lavender game controller, tilted 15°. A raised cobalt d-pad, four round glossy buttons in tomato, sunflower, grass green and sky, and two cobalt thumbsticks.
4. All / discover: three puffy 3D four-point sparkle stars of different sizes, in sunflower (large), coral (medium) and cobalt (small), overlapping playfully.
5. QR tag: a thick cobalt price tag tilted 30°, with a round hole and a coral string loop. A cream panel on it carries a chunky raised QR pattern in ink, with three lime corner squares.
6. Gift: a chubby coral gift box in three-quarter view, with a sunflower ribbon, a big puffy sunflower bow and a small tangerine tag.
7. Coins: a playful stack of three thick sunflower coins with caramel edges, a fourth coin rolling upright in front with a raised star, and a small sparkle on top.
8. Wallet: a chunky tangerine wallet with a caramel strap and a sunflower snap, a cobalt card and a grass-green banknote peeking out of the top.
```

## Sheet 2
```
Create ONE image, 2048×1024 pixels, landscape: a grid of 8 app icons, 4 columns × 2 rows, on a plain white background. Match the attached reference image's 3D icon style exactly. Ignore the website buttons in the reference ("Visit site", expand and search buttons): they are not part of the style. These icons belong to the SAME set as an earlier sheet, so keep the style, camera, proportions, palette and level of detail identical.

STYLE (follow precisely, identical for all 8 icons)
- Playful 3D icons like the reference: chunky, rounded, toy-like objects with a soft matte, slightly satin finish, like premium vinyl toys or clay. Simple, friendly, bold forms with generous rounded edges and no thin or fiddly parts.
- Each object has 2–4 clear details that make it instantly recognisable (stripes, buttons, a tag, a sticker, a handle), sculpted as raised or inset 3D shapes.
- Lighting: a soft studio key light from the top-left with gentle shading. Colour stays rich and saturated in the shadows, never grey or muddy. Small soft highlights on the top-left surfaces only.
- Camera: a gentle three-quarter view from slightly above. Many objects are tilted 10–25° for a lively, playful feel, as in the reference. Same camera height and lens feel on every icon.
- NO outlines, NO text, letters, numbers or logos, NO background tile, circle or badge behind any object, NO floor, NO cast shadow or contact shadow under the objects, NO reflections, NO glow.

PALETTE (bright, primary and cohesive, as in the reference)
tangerine #FF8A1F, sunflower #FFC22E, tomato red #FF3D2E, coral #FF6B6B, cobalt #2F6BFF, sky #4FB6FF, grass green #2DBE4E, lime #96FF43, lavender #9B8AFB, caramel #C9792F.
Light accent, for small parts only: cream #FFE9D6. Dark accent, for tiny details only: ink #1E2A4A.

CONTRAST RULES (most important: each icon must work on BOTH a pure white and a pure black app background)
1. The main body and the whole outer silhouette of every icon are bright SATURATED MID-TONE colours from the palette. Unlike the dice, cloud, clapperboard, chip and camera in the reference, no object may have a white, grey, silver, black or dark-grey body.
2. Never use pure white, light grey or near-white for any large surface. White-ish materials (paper, ceramic, screens, labels) use cream #FFE9D6 or pale sky, only as small inner parts sitting on a coloured body.
3. Never use black, charcoal or dark grey surfaces. The darkest colour allowed is ink #1E2A4A, only for tiny details (no more than 10% of an icon), never on the outer edge.
4. Highlights stay inside the object. The outer edge never fades to white or dark, and every icon has a clean, solid, fully coloured silhouette.
5. Self-check: imagine each icon at 32 px on pure white AND on pure black. If any part would vanish, recolour that part with a bright mid-tone.

LAYOUT
- Exactly 4 columns × 2 rows, evenly spaced. Each object sits inside an invisible square that fills about 78% of its cell, optically centred.
- All 8 icons have the SAME visual size and weight.
- Leave clear empty white gaps between icons. No icon touches another icon or the image edge.
- Background: perfectly flat, solid pure white #FFFFFF everywhere. No gradient, vignette, floor, shadows, grid lines or labels.

THE 8 ICONS, in reading order (left to right, top row first)
1. Story: a chunky cobalt smartphone tilted 15°, with a pale sky screen showing a thick puffy ring in coral and sunflower around a round grass-green avatar, and a tangerine plus-button popping off the ring.
2. Reel: a toy-like clapperboard tilted 15°. A cobalt board (not white), a hinged top arm with chunky diagonal stripes in sunflower, tomato and grass green (like the reference's rainbow clapper), and a raised cream play triangle on the board.
3. Verified: a puffy scalloped rosette badge with eight rounded bumps in cobalt, a raised sky centre disc with a chunky cream check mark, and two short tomato ribbon tails.
4. Trophy: a chunky sunflower trophy cup with round tangerine handles, a raised coral star on the front, a short stem and a cobalt two-step base.
5. Megaphone: a chubby tomato-red megaphone tilted up 20°, with a cream inner mouth ringed by tangerine, a sunflower grip, and two puffy sky-blue sound-wave arcs.
6. Hourglass: a playful hourglass tilted 10°, with chunky caramel caps and posts, pale sky glass bulbs, and sunflower sand piled at the bottom.
7. Success / celebrate: a party popper tilted 30°, like the reference's firework rocket. A cobalt cone with coral stripes, bursting chunky confetti (sunflower, tomato, grass green, sky, lavender) and two curly 3D streamers.
8. Trending: a chunky playful flame like the reference's fire icon. A tomato-red outer flame, a tangerine middle and a sunflower core, all softly sculpted in 3D, with a small separate ember drop.
```

---

## Single icon (to redo one that failed)
Attach `icons/style-reference-playful.png`. Replace `<ICON DESCRIPTION>` with that icon's line from the sheet above.
```
Create ONE image, 1024×1024: a single playful 3D app icon on a perfectly flat, solid pure white #FFFFFF background, centred, filling about 75% of the image. Match the attached reference's style exactly: a chunky, rounded, toy-like object with a soft matte satin finish, soft top-left studio light and a gentle three-quarter view, tilted for a playful feel. Ignore the website buttons in the reference.
Palette: tangerine #FF8A1F, sunflower #FFC22E, tomato #FF3D2E, coral #FF6B6B, cobalt #2F6BFF, sky #4FB6FF, grass green #2DBE4E, lime #96FF43, lavender #9B8AFB, caramel #C9792F. Cream #FFE9D6 only for small inner parts. Ink #1E2A4A only for tiny details.
Contrast: the body and outer silhouette are bright saturated mid-tones. No white, grey, silver, black or dark-grey surfaces, and highlights never reach the outer edge. It must read clearly at 32 px on both pure white and pure black.
No outlines, no text, no tile behind it, no floor, no cast or contact shadow, no glow.
Icon: <ICON DESCRIPTION>
```

Save it as `icons/<name>.png`, then run:
```
npm run icons -- icons/fire.png --set playful --preview
```

---

## If Gemini drifts: send one of these as a follow-up in the same chat
| Problem | Send this |
|---|---|
| A body came out white or grey | `Recolour every white, grey or silver body in a bright mid-tone from the palette. Cream is only for small inner parts.` |
| A body came out black or dark | `Replace every black or dark-grey surface with a bright mid-tone. Ink #1E2A4A is only for tiny details.` |
| There are shadows under the objects | `Remove all cast shadows and contact shadows. The objects float on a perfectly flat white background.` |
| It looks too realistic or glossy | `Make it more toy-like and playful, like the reference: chunkier rounded forms and a soft matte satin finish.` |
| It looks flat or 2D | `Render it in soft 3D like the reference, with rounded volume, gentle shading and a three-quarter view.` |
| Icons are different sizes | `Make all icons the same visual size and weight, each filling about 78% of its cell.` |
| The website buttons were copied | `Remove the "Visit site", expand and search buttons. They are not part of the icons.` |
| Text or letters appeared | `Remove all text, letters and numbers.` |
