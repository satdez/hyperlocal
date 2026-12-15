'use client';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

/*
 * The HYPER LOCAL wordmark, live, letter by letter.
 *
 * /poster/wordmark.svg (icon-assets/hyperlocal-poster: cut.py -> letters.py -> vectorize.py) has one group per letter:
 * #wordmark-H Y P E R L O C A L2 (O is the pin, L2 the last L). Each holds that letter's whole 3D build (face, zigzag,
 * gold rings, halftone, extrusion), so it can move on its own. The file is fetched once and put into the page (not
 * an <img>), which is what makes the letters animatable.
 *
 * Moves (Web Animations on the letter groups):
 *   intro()  letters drop in one by one, reading order
 *   mark()   collapse to the HL mark: H, L and the pin slide together; the rest fly off, staggered
 *   full()   back to HYPER LOCAL
 *   wave()   a ripple of little hops across the letters
 * Props: intro="view" plays the intro when it scrolls into view, "mount" on load, false never.
 *        loop={ms}: while the wordmark is on screen (and the tab visible), play one move every ms: wave, then mark,
 *        then full, round again. It starts one beat after the intro.
 * Reduced motion: no intro, and the moves jump straight to their end state.
 */

const ORDER = ['H', 'Y', 'P', 'E', 'R', 'L', 'O', 'C', 'A', 'L2'];
const MARK = ['H', 'L', 'O'];
const SPRING = 'cubic-bezier(.34, 1.56, .64, 1)'; // overshoot, settles
const OUT = 'cubic-bezier(.22, 1, .36, 1)';

let svgText; // fetched once per page
const loadSvg = () => (svgText ??= fetch(`${process.env.NEXT_PUBLIC_BASE_PATH}/poster/wordmark.svg`).then((r) => r.text()));

export const HlWordmark = forwardRef(function HlWordmark({ className, intro = 'view', label = 'Hyper Local', loop = 0 }, ref) {
  const host = useRef(null);
  const st = useRef({ letters: {}, boxes: {}, state: 'full', ready: null });

  const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // where H, L and the pin go for the HL mark: one row, bottoms aligned, a slight overlap like /logo/hl-mark.png
  const markTargets = () => {
    const { boxes } = st.current;
    const svg = host.current?.querySelector('svg');
    if (!svg) return {};
    const vb = svg.viewBox.baseVal;
    const overlap = 34;
    const widths = MARK.map((k) => boxes[k].width);
    const total = widths.reduce((a, b) => a + b, 0) - overlap * (MARK.length - 1);
    const bottom = vb.height / 2 + Math.max(...MARK.map((k) => boxes[k].height)) / 2;
    let x = (vb.width - total) / 2;
    const out = {};
    MARK.forEach((k, i) => {
      const b = boxes[k];
      out[k] = { dx: x - b.x, dy: bottom - (b.y + b.height) };
      x += widths[i] - overlap;
    });
    return out;
  };

  // frames: a keyframe list, or one end keyframe (then it animates from wherever the letter is now)
  const run = (el, frames, opts) => {
    const a = el.animate(frames, { fill: 'forwards', ...opts, duration: reduced() ? 0 : opts.duration });
    a.finished.then(() => { try { a.commitStyles(); a.cancel(); } catch {} }).catch(() => {});
    return a;
  };

  const api = {
    async intro() {
      await st.current.ready;
      const { letters } = st.current;
      st.current.state = 'full';
      ORDER.forEach((k, i) => {
        const tilt = (i % 2 ? 1 : -1) * 14;
        run(letters[k], [
          { transform: `translate(0px, -160px) rotate(${tilt}deg) scale(.6)`, opacity: 0 },
          { transform: 'translate(0px, 0px) rotate(0deg) scale(1)', opacity: 1 },
        ], { duration: 720, delay: 90 * i, easing: SPRING });
      });
    },
    async mark() {
      await st.current.ready;
      const { letters } = st.current;
      const t = markTargets();
      st.current.state = 'mark';
      let j = 0;
      ORDER.forEach((k, i) => {
        const el = letters[k];
        if (t[k]) {
          run(el, { transform: `translate(${t[k].dx}px, ${t[k].dy}px)`, opacity: 1 }, { duration: 760, delay: 260, easing: SPRING });
        } else {
          const side = i % 2 ? 1 : -1;
          run(el, { transform: `translate(${side * 60}px, 220px) rotate(${side * 40}deg) scale(.3)`, opacity: 0 },
            { duration: 420, delay: 45 * j++, easing: 'cubic-bezier(.55, 0, 1, .45)' });
        }
      });
    },
    async full() {
      await st.current.ready;
      const { letters } = st.current;
      st.current.state = 'full';
      let j = 0;
      ORDER.forEach((k) => {
        const el = letters[k];
        const back = MARK.includes(k) ? 0 : 280 + 60 * j++;
        run(el, { transform: 'translate(0px, 0px) rotate(0deg) scale(1)', opacity: 1 },
          { duration: 700, delay: back, easing: MARK.includes(k) ? OUT : SPRING });
      });
    },
    async wave() {
      await st.current.ready;
      const { letters } = st.current;
      if (st.current.state !== 'full') return;
      ORDER.forEach((k, i) => {
        letters[k].animate([
          { transform: 'translate(0px, 0px)' }, { transform: 'translate(0px, -46px) rotate(-4deg)' }, { transform: 'translate(0px, 0px)' },
        ], { duration: reduced() ? 0 : 520, delay: 55 * i, easing: 'ease-in-out', composite: 'add' });
      });
    },
    get state() { return st.current.state; },
  };
  useImperativeHandle(ref, () => api);

  useEffect(() => {
    let dead = false;
    let io;
    st.current.ready = loadSvg().then((text) => {
      if (dead || !host.current) return;
      host.current.innerHTML = text; // our own static asset
      const svg = host.current.querySelector('svg');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', label);
      svg.style.overflow = 'visible';
      const letters = {};
      const boxes = {};
      ORDER.forEach((k) => {
        const el = svg.querySelector(`#wordmark-${k}`);
        el.style.transformBox = 'fill-box';
        el.style.transformOrigin = 'center';
        letters[k] = el;
        boxes[k] = el.getBBox();
      });
      st.current.letters = letters;
      st.current.boxes = boxes;
      if (!intro || reduced()) return;
      ORDER.forEach((k) => { letters[k].style.opacity = '0'; });
      if (intro === 'mount') api.intro();
      else {
        io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); api.intro(); } }, { threshold: 0.4 });
        io.observe(host.current);
      }
    });
    // the idle loop: wave -> mark -> full, one move per beat, only while on screen and the tab is visible
    let timer;
    let seen;
    const moves = ['wave', 'mark', 'full'];
    let step = 0;
    let onScreen = false;
    if (loop && !reduced()) {
      seen = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: 0.3 });
      st.current.ready.then(() => {
        if (dead || !host.current) return;
        seen.observe(host.current);
        timer = setInterval(() => {
          if (!onScreen || document.hidden) return;
          // keep the cycle honest if a tap or the intro left it elsewhere: from the mark, always go back to full
          const m = st.current.state === 'mark' ? 'full' : moves[step % moves.length];
          step = moves.indexOf(m) + 1;
          api[m]();
        }, loop);
      });
    }
    return () => { dead = true; io?.disconnect(); seen?.disconnect(); clearInterval(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} className={className} />;
});
