# Hyperlocal logo: Gemini prompts

Run these in order in **one Gemini chat**, so each prompt builds on the last. Prompts 1–2 are text only (ideas). Prompts 3–6 generate images.

---

## 0. Context primer (paste first)

```
You are a senior brand designer. I'm designing the logo for "Hyperlocal", a product by Solo (WLDD), launching in Bengaluru.

WHAT IT IS: A QR-led creator programme for neighbourhood cafés and outlets. A customer scans a QR at the café counter, posts a story or reel about the place, the café approves it in under a minute, and the customer gets a reward (store credit, discount, payout). Anyone in the café can become a local creator. We start at one café (Friday by WLDD) and grow one area at a time: Indiranagar first, then the rest of Bengaluru.

FEELING: your street, your café, your people. Instant, playful, young (college creators), a bit cheeky, premium, not corporate. It should feel at home next to the best modern app icons (think recent.design/app-icons): one bold idea, simple shapes, instantly readable at 60px.

BRAND: dark mode. Electric lime #96FF43 (hero accent), graphite black #1A1A1A, warm off-white #F2F2F2. The parent brand "Solo" is a lime, rounded, chunky lowercase wordmark.

WHERE IT LIVES: app icon, QR standees and table tents at café counters, Instagram story stickers, creator merch.

Just confirm you understand. Don't design anything yet.
```

---

## 1. Divergent brainstorm (text only)

```
Give me 20 distinct logo concepts for Hyperlocal. Spread them across these territories, at least 3 each:
1. Place / radius (map pin, "you are here" dot, ripple rings, a block on a grid)
2. Scan / QR (QR corner markers, scan frame, a code that becomes something else)
3. Creator / camera (story ring, record dot, lens, flash)
4. Café / reward (cup, steam, coin, stamp card)
5. Letterform (an "H", "HL" or "h" monogram, or a play on the "o" in Solo)
6. Wildcard: an unexpected metaphor that's still obvious once you see it

For each: a name, a one-line description of the mark, why it fits, and how it reads at 60px. Then pick your top 5 and say why. Avoid clichés: no plain map pin, no generic speech bubble, no globe.
```

## 2. Push the best ones

```
Take concepts [#, #, #] and give me 3 variations of each that are simpler and more ownable. For each variation say what you removed. The best logos are one shape plus one twist. Also suggest how each would pair with the "Solo" wordmark as a sub-brand lockup ("solo hyperlocal" or a badge).
```

---

## 3. Visual exploration sheet (image)

```
Create one square image, 2048×2048: a 3×3 grid of 9 different logo marks for "Hyperlocal", a QR-led app that rewards café customers for posting about local places.

Marks, in reading order: [paste 9 one-line concepts from prompt 2]

STYLE: flat vector, bold geometric shapes, thick rounded strokes, no gradients, no fine detail. Each mark must read clearly at 60px.
COLOURS: electric lime #96FF43 and warm off-white #F2F2F2 on graphite #1A1A1A tiles. Nothing else.
LAYOUT: 9 equal rounded-square tiles with even gaps, one mark centred in each, filling about 60% of the tile.
No text, no letters except where the concept is a letterform, no mockups, no shadows.
```

## 4. App icon render, recent.design style (image)

```
Render the [chosen concept] mark as a premium iOS app icon, 1024×1024, in the style of today's best app icons: one bold object, soft 3D with gentle depth, glossy-matte material, soft top-left light, subtle inner glow, rounded squircle tile.
Tile: graphite #1A1A1A with a very subtle top highlight. Mark: electric lime #96FF43 with off-white #F2F2F2 details. The mark fills about 65% of the tile.
No text. Simple enough to recognise at 60px on a home screen.
Give me 4 variations: 1) flat, 2) soft 3D, 3) lime tile with a graphite mark, 4) playful, with a tiny character or face hidden in the shape.
```

## 5. Refine (image)

```
Take variation [#] and refine it: thicker, more confident shapes, fewer parts, perfect optical balance. Show it 4 ways on one sheet: large, at 120px, at 48px, and in single-colour black on white. If any detail is lost at 48px, remove it.
```

## 6. Real-world check (image)

```
Show the final Hyperlocal mark in 4 mockups on one sheet:
1) a matte black acrylic QR standee on a café counter, the mark above the QR code with the line "Post. Get rewarded."
2) an iPhone home screen among other app icons
3) an Instagram story sticker
4) a lime tote bag
Keep the mark exactly the same in all four.
```

---

## Tips

- If a result is close, reply "keep everything, only change X". Don't re-paste the whole prompt.
- Gemini garbles text. Generate the symbol without text, then set the "hyperlocal" wordmark yourself in Figma, matching the Solo wordmark.
- For a clean, scalable file, take the winning image to Figma (or a vectoriser) and redraw it. AI images are for exploring, not for the final file.
