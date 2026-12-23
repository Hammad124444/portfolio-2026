import { useState, type FormEvent } from 'react';
import { profile } from '../data/profile';

type Fields = { name: string; email: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

export function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Please enter a valid email address.';
  if (f.message.trim().length < 10) e.message = 'Please write a message of at least 10 characters.';
  return e;
}

/** Set VITE_FORM_ENDPOINT (e.g. a Formspree URL) to deliver messages; otherwise the visitor's email app opens. */
const endpoint = import.meta.env.VITE_FORM_ENDPOINT as string | undefined;

export function ContactForm() {
  const [fields, setFields] = useState<Fields>({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  const set = (k: keyof Fields) => (ev: { target: { value: string } }) => setFields({ ...fields, [k]: ev.target.value });

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate(fields);
    setErrors(e);
    if (Object.keys(e).length) return;
    if (!endpoint) {
      const body = encodeURIComponent(`${fields.message}\n\n${fields.name} (${fields.email})`);
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Portfolio enquiry from ' + fields.name)}&body=${body}`;
      setStatus('sent');
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(fields) });
      if (!res.ok) throw new Error();
      setStatus('sent');
      setFields({ name: '', email: '', message: '' });
    } catch {
      setStatus('failed');
    }
  }

  if (status === 'sent') return <p className={'cf__ok'} role="status">Thank you. Your message is on its way, and I will reply soon.</p>;

  const field = (k: keyof Fields, label: string, type = 'text') => (
    <div className={'cf__field'}>
      <label htmlFor={k}>{label}</label>
      {k === 'message'
        ? <textarea id={k} className={'cf__input'} value={fields[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined} />
        : <input id={k} type={type} className={'cf__input'} value={fields[k]} onChange={set(k)} autoComplete={k} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined} />}
      {errors[k] && <p id={`${k}-err`} className={'cf__error'}>{errors[k]}</p>}
    </div>
  );

  return (
    <form className={'cf'} onSubmit={onSubmit} noValidate>
      {field('name', 'Name')}
      {field('email', 'Email', 'email')}
      {field('message', 'Message')}
      {status === 'failed' && <p className={'cf__error'} role="alert">The message could not be sent. Please email me directly at {profile.email}.</p>}
      <button className="live-btn" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</button>
    </form>
  );
}
