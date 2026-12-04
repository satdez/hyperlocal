# Solo "horns" logo: variations

The mark is an original, simplified 🤘 ("rock on") hand, built from rounded shapes so it matches the weight of the chunky **solo** wordmark. It's drawn from scratch, not traced from any emoji set, so it can be owned and trademarked.

![All variations](sheet.png)

| # | File (`out/`) | Idea | Best for |
|---|---|---|---|
| 1 | `1-solid-lockup.svg` | Solid lime hand next to the wordmark | Main logo, app header |
| 2 | `2-monoline.svg` | Outline-only hand | Lighter, techy feel; merch line art |
| 3 | `3-app-icon.svg` | Black hand on a lime rounded square | App icon (see `icon-sizes.png`: it reads at 29px) |
| 4 | `4-sticker.svg` | Tilted lime disc with a cream rim, like a sticker | Instagram stickers, table tents, merch |
| 5 | `5-stacked.svg` | Hand above the wordmark | Square spaces: profile picture, splash screen |
| 6 | `6-light.svg` | Ink-on-cream version | Print, light backgrounds |
| 7 | `7-story-ring.svg` | Hand inside an Instagram-style story ring | Ties the mark to the product (creators posting stories) |
| 8 | `8-bolt-palm.svg` | Solo's lightning bolt cut into the palm | Ties the mark to the bolt in the wordmark's "o" |

**Rebuild after editing:** run `node design/logo-horns/build.mjs`. The hand's shapes are in the `parts` list at the top of the script, and the variations are in `V`.

---

## Gemini prompt: 3D rendered hand (for stickers and marketing)
Use this for a glossy, emoji-like 3D version of the same mark. For the app icon and small sizes, keep using the flat vector.
```
A single 3D rendered "rock on" hand gesture (🤘): index finger and pinky raised, middle and ring fingers folded down, thumb folded across them. Chunky, rounded, friendly proportions, like a premium vinyl toy. Soft matte-satin finish.
Colour: the whole hand in electric lime #96FF43, with deeper lime-green shading (#5FCC1E) in the folds. Optionally add a small graphite-black lightning bolt (#1A1A1A) embossed in the palm.
Lighting: soft studio key light from the top-left, a gentle rim light, rich colour in the shadows (never grey).
View: front-facing with a slight 10° tilt to the left, centred, filling 75% of a 1024×1024 square.
Background: perfectly flat, solid pure white #FFFFFF. No shadow, no floor, no text, no outline, no other objects.
It must read clearly at 40 px on both black and white backgrounds.
```
Cut it out with: `npm run icons -- icons/horns.png --set brand --preview`
