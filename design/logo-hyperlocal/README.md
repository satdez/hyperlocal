# "HYPER LOCAL by solo" logo: variations

Built from the hand sketch: a speech bubble that leans back in perspective (short left edge, tall right edge, top rising to the right), a tail at the bottom-left, **HYPER / LOCAL** stacked inside, and **BY solo** underneath. The lettering is a custom rounded monoline alphabet drawn as vectors (no font needed). The bubble and the letters are drawn flat and then warped together, so the letters lean with the bubble and get thinner toward the far side. The **solo** in the sign-off is the app's existing wordmark.

![All variations](sheet.png)

| # | File (`out/`) | Idea | Best for |
|---|---|---|---|
| 1 | `1-lean-solid` | Lime bubble, ink letters, in perspective | Main logo |
| 2 | `2-lean-outline` | Outline bubble, closest to the sketch | Line art, merch |
| 3 | `3-flat-solid` | No perspective, slight tilt | Small sizes, headers |
| 4 | `4-light` | Ink on cream | Print, light backgrounds |
| 5 | `5-sticker` | Cream rim around the bubble | Instagram stickers, table tents |
| 6 | `6-app-icon` | "HL" in an ink bubble on a lime tile | App icon (see `icon-sizes.png`) |

Each comes as `.svg` and as a 2× `.png`.

**Rebuild after editing:** `node design/logo-hyperlocal/build.mjs`. The letters are in `G`, the bubble outline is `bubbleFlat`, the lean is set by `lean()`, and the variations are in `V`.
