'use client';
import { useEffect, useState } from 'react';

/**
 * The average colour of an image's bottom edge, as "rgb(r g b)", for blending a photo into the card under it
 * (vivid.css .v-media). Read once per image from a 24×24 downscale and cached. Undefined until the image loads
 * (the card falls back to its plain surface). Same reading as Solo's components/media-tint.ts.
 */
const cache = new Map();

export function useMediaTint(src) {
  const [tint, setTint] = useState(() => (src ? cache.get(src) : undefined));
  useEffect(() => {
    if (!src) return;
    if (cache.has(src)) { setTint(cache.get(src)); return; }
    let live = true;
    const img = new Image();
    img.decoding = 'async';
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const N = 24, rows = Math.ceil(N / 5); // the bottom fifth: the edge that meets the card
        const cv = document.createElement('canvas');
        cv.width = cv.height = N;
        const cx = cv.getContext('2d', { willReadFrequently: true });
        if (!cx) return;
        cx.drawImage(img, 0, 0, N, N);
        const d = cx.getImageData(0, N - rows, N, rows).data;
        const sum = [0, 0, 0];
        for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += d[i + k];
        const v = `rgb(${sum.map((s) => Math.round(s / (d.length / 4))).join(' ')})`;
        cache.set(src, v);
        if (live) setTint(v);
      } catch { /* a cross-origin image without CORS: keep the plain surface */ }
    };
    img.src = src;
    return () => { live = false; };
  }, [src]);
  return tint;
}
