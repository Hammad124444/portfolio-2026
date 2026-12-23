import { profile } from '../data/profile';

export function Footer() {
  return (
    <footer className="container" style={{ marginTop: 'var(--section)', padding: 'var(--s-32) var(--side)', borderTop: '1px solid var(--color-line)', display: 'flex', flexWrap: 'wrap', gap: 'var(--s-24)', justifyContent: 'space-between' }}>
      <span className="label">© {new Date().getFullYear()} {profile.name}</span>
      <span style={{ display: 'flex', gap: 'var(--s-24)' }} className="label">
        <a href={`mailto:${profile.email}`}>Email</a>
        {profile.socials.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
        <a href={profile.cv} download>CV</a>
      </span>
    </footer>
  );
}
