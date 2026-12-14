'use client';
import { useEffect, useRef, useState } from 'react';
import { HlWordmark } from '../../../components/hl-wordmark';

const MOVES = [
  { k: 'intro', label: 'Drop in' },
  { k: 'mark', label: 'Collapse to HL mark' },
  { k: 'full', label: 'Back to HYPER LOCAL' },
  { k: 'wave', label: 'Wave' },
];

/** Try the letter moves on the live wordmark (components/hl-wordmark.js). */
export function LettersLab() {
  const word = useRef(null);
  const [last, setLast] = useState('intro');
  // ?move=mark (or full / wave) plays that move once the intro has landed: handy for sharing a state
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get('move');
    if (!MOVES.some((x) => x.k === m)) return;
    const t = setTimeout(() => { setLast(m); word.current?.[m](); }, 1900);
    return () => clearTimeout(t);
  }, []);
  return (
    <main className="ll">
      <style>{`
        html, body { overflow: auto; height: auto; background: #0a0a0b; }
        .ll { min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 40px; padding: 48px 20px; color: #f5f5f3; }
        .ll-stage { width: min(420px, 86vw); aspect-ratio: 1341 / 1096; }
        .ll-stage svg { display: block; width: 100%; height: auto; overflow: visible; }
        .ll-row { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; max-width: 520px; }
        .ll-row button { border: 0; border-radius: 999px; padding: 10px 16px; font: 600 14px/1 inherit; background: #1f1f21; color: #f5f5f3; cursor: pointer; }
        .ll-row button[aria-pressed="true"] { background: #f5f5f3; color: #0a0a0b; }
        .ll-row button:active { transform: scale(.96); }
        .ll p { margin: 0; color: #a1a1a6; font-size: 13px; text-align: center; max-width: 420px; line-height: 1.5; }
        .ll code { color: #f5f5f3; }
      `}</style>
      <HlWordmark ref={word} className="ll-stage" intro="mount" />
      <div className="ll-row">
        {MOVES.map((m) => (
          <button key={m.k} type="button" aria-pressed={last === m.k} onClick={() => { setLast(m.k); word.current?.[m.k](); }}>
            {m.label}
          </button>
        ))}
      </div>
      <p>
        Each letter is its own group in <code>/poster/wordmark.svg</code>: <code>#wordmark-H Y P E R L O C A L2</code> (O is the pin).
      </p>
    </main>
  );
}
