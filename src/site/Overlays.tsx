import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { validate } from '../components/ContactForm';
import { DOORS, profile } from './content';
import { scrollToId, startScroll, stopScroll } from './engine';
import { Arrow, Close, MenuIcon, Star } from './icons';

/* ---------- layer: hidden → open → closing → hidden, with scroll lock and a focus trap ---------- */
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

function useLayer(onClose: () => void) {
  const [state, setState] = useState<'hidden' | 'open' | 'closing'>('hidden');
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const after = useRef<(() => void) | null>(null);
  const open = useCallback(() => {
    stopScroll();
    setState('open');
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
  }, []);
  const close = useCallback((then?: () => void) => {
    after.current = then ?? null;
    setShown(false);
    setState((s) => (s === 'hidden' ? s : 'closing'));
  }, []);
  useEffect(() => {
    if (state !== 'closing') return;
    const t = setTimeout(() => { setState('hidden'); startScroll(); onClose(); const f = after.current; after.current = null; f?.(); }, 460);
    return () => clearTimeout(t);
  }, [state, onClose]);
  useEffect(() => {
    if (state !== 'open') return;
    const key = (e: KeyboardEvent) => {
      const el = ref.current; if (!el) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      const f = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.offsetWidth || n.offsetHeight || n.getClientRects().length);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (!el.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [state, close]);
  const cls = shown ? 'open' : state === 'closing' ? 'closing' : '';
  return { ref, hidden: state === 'hidden', cls, open, close, isOpen: state === 'open' };
}

/* ---------- context ---------- */
interface Ctx { openHire: () => void; openMenu: () => void }
const OverlayCtx = createContext<Ctx>({ openHire: () => {}, openMenu: () => {} });
export const useOverlays = () => useContext(OverlayCtx);

export function OverlayProvider({ children }: { children: ReactNode }) {
  const hire = useRef<() => void>(() => {});
  const menu = useRef<() => void>(() => {});
  const value = useRef<Ctx>({ openHire: () => hire.current(), openMenu: () => menu.current() }).current;
  return (
    <OverlayCtx.Provider value={value}>
      {children}
      <div className="hp">
        <NavMenu bind={(f) => { menu.current = f; }} onHire={() => hire.current()} />
        <HireModal bind={(f) => { hire.current = f; }} />
      </div>
    </OverlayCtx.Provider>
  );
}

/* ---------- full-screen menu ---------- */
function NavMenu({ bind, onHire }: { bind: (f: () => void) => void; onHire: () => void }) {
  const back = useRef<HTMLElement | null>(null);
  const L = useLayer(useCallback(() => {}, []));
  useEffect(() => bind(() => { back.current = document.activeElement as HTMLElement; L.open(); setTimeout(() => document.getElementById('navClose')?.focus(), 60); }), [bind, L.open]);
  const items: [string, () => void][] = [
    ['Home', () => scrollToId('home')],
    ...DOORS.map((d, i) => [d.label, () => (window as any).openDoor?.(i)] as [string, () => void]),
    ['My story', () => scrollToId('about')],
    ['Contact', onHire],
  ];
  return (
    <div ref={L.ref} className={`navm ${L.cls}`} role="dialog" aria-modal="true" aria-label="Menu" hidden={L.hidden}>
      <div className="shell navm__top">
        <span className="brand"><Star />{profile.name.split(' ')[0]}</span>
        <button className="close-btn" id="navClose" onClick={() => L.close(() => back.current?.focus())}><Close />Close</button>
      </div>
      <nav className="shell navm__nav" aria-label="Menu">
        <ul>
          {items.map(([label, go], i) => (
            <li key={label}>
              <button className="navm__item" style={{ ['--d' as string]: `${i * 45 + 80}ms` }} onClick={() => L.close(go)}>
                <small>{String(i + 1).padStart(2, '0')}</small><span>{label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="shell navm__bot">
        <span>Local time<span data-navtime /></span>
        <button style={{ minHeight: 44 }} onClick={() => L.close(onHire)}>Hire me →</button>
      </div>
    </div>
  );
}

/* ---------- hire me: one question at a time, then the email opens ready to send ---------- */
const SERVICES = [...DOORS.slice(0, 4).map((d) => d.label), 'AI features for an existing product', 'Something else'];
const TIMELINES = ['Within a month', 'In 1 to 3 months', "I'm flexible", 'Just exploring for now'];
const CLIENTS = ['An established business', 'A startup', 'An agency, for one of its clients', 'A personal project'];
const STEPS = 4;
type Answers = { service: string; timeline: string; client: string; name: string; email: string; message: string };
const EMPTY: Answers = { service: '', timeline: '', client: '', name: '', email: '', message: '' };

function HireModal({ bind }: { bind: (f: () => void) => void }) {
  const [step, setStep] = useState(1);
  const [a, setA] = useState<Answers>(EMPTY);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null);
  const reset = useCallback(() => { setTimeout(() => { setStep(1); setA(EMPTY); setErr(''); setDone(false); }, 300); back.current?.focus?.({ preventScroll: true }); }, []);
  const L = useLayer(reset);
  useEffect(() => bind(() => { back.current = document.activeElement as HTMLElement; L.open(); }), [bind, L.open]);
  useEffect(() => {
    if (!L.isOpen) return;
    const t = setTimeout(() => {
      const s = panel.current?.querySelector(`[data-step="${step}"]`);
      (s?.querySelector<HTMLInputElement>('input:checked') ?? s?.querySelector<HTMLInputElement>('input,textarea'))?.focus({ preventScroll: true });
    }, 120);
    return () => clearTimeout(t);
  }, [L.isOpen, step, done]);

  const check = (n: number, v: Answers = a) => {
    if (n === 1 && !v.service) return setErr('Pick the option closest to what you need.'), false;
    if (n === 2 && !v.timeline) return setErr('Choose when you’d like to start.'), false;
    if (n === 3 && !v.client) return setErr('Choose who the project is for.'), false;
    if (n === 4) {
      const e = validate({ name: v.name, email: v.email, message: v.message });
      const first = Object.values(e)[0];
      if (first) return setErr(first), false;
    }
    return true;
  };
  const pick = (k: 'service' | 'timeline' | 'client', val: string) => {
    const v = { ...a, [k]: val }; setA(v); setErr('');
    setTimeout(() => { if (check(step, v)) setStep((s) => Math.min(STEPS, s + 1)); }, 180);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!check(step)) return;
    if (step < STEPS) { setStep(step + 1); return; }
    const subject = `${a.service} · ${a.name}`;
    const body = `Hi ${profile.name.split(' ')[0]},\n\n${a.message}\n\nNeed: ${a.service}\nStart: ${a.timeline}\nFor: ${a.client}\n\n— ${a.name}\n${a.email}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setDone(true);
  };
  const choice = (k: 'service' | 'timeline' | 'client', opts: string[]) =>
    opts.map((o) => (
      <label className="qc" key={o}>
        <input type="radio" name={k} value={o} checked={a[k] === o} onChange={() => pick(k, o)} /><span>{o}</span>
      </label>
    ));
  const field = (k: 'name' | 'email' | 'message', label: string, props: Record<string, unknown>) => (
    <label htmlFor={`f-${k}`}>
      <span>{label}</span>
      {k === 'message'
        ? <textarea id={`f-${k}`} rows={4} value={a[k]} onChange={(e) => { setA({ ...a, [k]: e.target.value }); setErr(''); }} {...props} />
        : <input id={`f-${k}`} value={a[k]} onChange={(e) => { setA({ ...a, [k]: e.target.value }); setErr(''); }} {...props} />}
    </label>
  );

  return (
    <div ref={L.ref} className={`modal ${L.cls}`} role="dialog" aria-modal="true" aria-labelledby="mTitle" hidden={L.hidden} onClick={() => L.close()}>
      <div className="modal__panel" ref={panel} onClick={(e) => e.stopPropagation()}>
        <button className="x-btn" aria-label="Close" onClick={() => L.close()}><Close /></button>
        {!done ? (
          <div>
            <div className="mhead"><p>Hire me</p><h2 id="mTitle">Tell me what you need built.</h2><small className="qz__min">{STEPS} quick questions, then your email opens ready to send.</small></div>
            <form className="mform" onSubmit={submit} noValidate>
              <div className="qz__top" aria-hidden="true"><span>{step} of {STEPS}</span><span className="qz__bar"><i style={{ width: `${(step / STEPS) * 100}%` }} /></span></div>
              <fieldset className="qz" data-step="1" hidden={step !== 1}><legend>What do you need?</legend>{choice('service', SERVICES)}</fieldset>
              <fieldset className="qz" data-step="2" hidden={step !== 2}><legend>When do you want to start?</legend>{choice('timeline', TIMELINES)}</fieldset>
              <fieldset className="qz" data-step="3" hidden={step !== 3}><legend>Who is this for?</legend>{choice('client', CLIENTS)}</fieldset>
              <fieldset className="qz" data-step="4" hidden={step !== 4}>
                <legend>Last step: how do I reach you?</legend>
                {field('name', 'Name', { type: 'text', maxLength: 80, placeholder: 'Your name', autoComplete: 'name' })}
                {field('email', 'Email', { type: 'email', maxLength: 120, placeholder: 'you@company.com', autoComplete: 'email' })}
                {field('message', 'About the project', { maxLength: 1500, placeholder: 'What are you building, and what should it achieve? Links help.' })}
              </fieldset>
              <p className="qz__err" role="alert">{err}</p>
              <div className="mform__bot">
                {step > 1 && <button type="button" className="qz__back" onClick={() => { setErr(''); setStep(step - 1); }}>Back</button>}
                <small>{profile.replyTime}.</small>
                <button type="submit" className="pill pill--dark pill--arrow">
                  <span className="pill__in">{step === STEPS ? 'Write the email' : 'Next'}<span className="pill__badge"><Arrow d="M7 17 17 7M8 7h9v9" /></span></span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="msuccess" role="status" aria-live="polite">
            <div className="msuccess__badge"><Star /></div>
            <h2>Almost there</h2>
            <p>Your email app has opened with your message ready to go. Press send there and I'll get back to you.</p>
            <p className="msuccess__alt">Email app didn't open? Write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.</p>
            <button className="pill pill--dark" onClick={() => L.close()}><span className="pill__in">Close</span></button>
          </div>
        )}
      </div>
    </div>
  );
}

export { MenuIcon };
