const base = { 'aria-hidden': true, focusable: false, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const Arrow = ({ d = 'M5 12h14M13 6l6 6-6 6', ...rest }: { d?: string; 'data-h'?: string; 'data-hs'?: string; 'data-ht'?: string }) => (
  <svg {...base} {...rest}><path d={d} /></svg>
);
export const Close = () => <svg {...base}><path d="M4 4l16 16M20 4 4 20" /></svg>;
export const MenuIcon = () => <svg {...base}><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
export const Star = () => (
  <svg aria-hidden focusable={false} viewBox="0 0 48 48" fill="currentColor"><path d="M24 2c2.2 13.8 7.9 19.6 22 22-14.1 2.4-19.8 8.2-22 22-2.2-13.8-7.9-19.6-22-22 14.1-2.4 19.8-8.2 22-22Z" /></svg>
);
export const Rewind = () => (
  <svg aria-hidden focusable={false} className="story__rw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 7v5l3 2" /></svg>
);
