import { useEffect, useState } from 'react';

const lines = [
  { p: '$', t: 'audit model.ifc --rules cobie,uniclass' },
  { p: '→', t: '{ "checked": 4821, "pass": 4710, "fail": 111 }' },
  { p: '$', t: 'stripe connect --split creator:85 platform:15' },
  { p: '→', t: 'checkout ok · payout scheduled' },
  { p: '$', t: 'anchor deploy --cluster mainnet' },
  { p: '→', t: 'staking program live ✓' },
];

/** Typing animation; shows the full text at once for reduced-motion users. */
export function AiTerminal() {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const total = lines.reduce((n, l) => n + l.t.length, 0);
  const [chars, setChars] = useState(reduce ? total : 0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setChars((c) => (c >= total + 60 ? 0 : c + 1)), 35);
    return () => clearInterval(id);
  }, [reduce, total]);

  let left = chars;
  return (
    <div className="glass" aria-label="Example of Hammad's work as terminal commands" role="img" style={{ fontFamily: 'var(--font-mono)', fontSize: 14, overflow: 'hidden', boxShadow: '0 30px 80px -20px var(--glow-1)' }}>
      <div style={{ display: 'flex', gap: 6, padding: '12px 16px', borderBottom: '1px solid var(--color-line)', alignItems: 'center' }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
        <span className="label" style={{ marginLeft: 8, fontFamily: 'var(--font-mono)', fontSize: 12 }}>hammad@ai-stack ~</span>
      </div>
      <div style={{ padding: 'var(--s-24)', minHeight: 230, lineHeight: 1.9 }}>
        {lines.map((l, i) => {
          if (left <= 0) return null;
          const shown = l.t.slice(0, left);
          const done = left >= l.t.length;
          left -= l.t.length;
          return (
            <div key={i} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
              <span style={{ color: l.p === '$' ? 'var(--color-accent)' : '#22D3EE' }}>{l.p} </span>
              <span style={{ color: l.p === '$' ? 'var(--color-text)' : 'var(--color-muted)' }}>{shown}</span>
              {!done && <span className="cursor" />}
            </div>
          );
        })}
        {chars >= total && <span className="cursor" />}
      </div>
    </div>
  );
}
