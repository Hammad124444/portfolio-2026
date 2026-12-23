import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Project } from '../types/project';
import { DOOR_PAINT, DOORS, doorIndex, profile } from './content';
import { setMode, getMode } from './engine';
import { useOverlays } from './Overlays';

/** Page shell for everything behind a door: sticky bar, a glow that fades in from the doorway, the footer. */
export function Room({ title, active = -1, children }: { title: string; active?: number; children: ReactNode }) {
  const { openHire } = useOverlays();
  useEffect(() => {
    document.title = `${title} · ${profile.name}`;
    window.scrollTo(0, 0);
    setMode(getMode(), false);
  }, [title]);
  return (
    <div className="rp">
      <div className="glow" aria-hidden="true" />
      <a href="#main" className="skip">Skip to content</a>
      <header className="rnav">
        <div className="rnav__in">
          <Link className="rnav__back" to="/#works">← Back to doors</Link>
          <ul className="rnav__links">
            {DOORS.slice(0, 4).map((d, i) => <li key={d.slug}><Link className={i === active ? 'on' : ''} to={`/door/${d.slug}`}>{d.label}</Link></li>)}
            <li><Link className={active === 4 ? 'on' : ''} to="/work">All work</Link></li>
            <li><Link to="/about">About</Link></li>
          </ul>
          <button className="rnav__cta" onClick={openHire}>Hire me</button>
        </div>
      </header>
      <main className="wrap" id="main">{children}</main>
      <RoomFooter />
    </div>
  );
}

function RoomFooter() {
  const { openHire } = useOverlays();
  const linkedIn = profile.socials.find((s) => /linkedin/i.test(s.label));
  return (
    <div className="sfw">
      <footer className="sf">
        <div className="sf__in">
          <p className="sf__eye"><i />{profile.replyTime}</p>
          <h2 className="sf__h">Have a product in mind?<span>Let's build it properly.</span></h2>
          <p className="sf__p">{profile.intro} Reach me at {profile.email}.</p>
          <div className="sf__cta">
            <button className="sf__btn" onClick={openHire}>Start a conversation →</button>
            {linkedIn && <a className="sf__ghost" href={linkedIn.href} target="_blank" rel="noopener noreferrer">LinkedIn profile</a>}
          </div>
          <div className="sf__cols">
            <div><h3>Work</h3><ul>{DOORS.map((d) => <li key={d.slug}><Link to={d.slug === 'all' ? '/work' : `/door/${d.slug}`}>{d.label}</Link></li>)}</ul></div>
            <div><h3>Navigate</h3><ul><li><Link to="/">Home</Link></li><li><Link to="/#about">My story</Link></li><li><Link to="/about">About</Link></li><li><Link to="/contact">Contact</Link></li></ul></div>
            <div>
              <h3>Contact</h3>
              <ul>
                <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
                {profile.socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
                <li>{profile.location}</li>
              </ul>
            </div>
          </div>
          <div className="sf__bot">
            <span>© {new Date().getFullYear()} {profile.name}. {profile.title}.</span>
            <a href={profile.cv} download>Download CV</a>
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function Intro({ label, title, children, count }: { label: string; title: string; children?: ReactNode; count?: string }) {
  return (
    <section className="intro">
      <span className="lbl">{label}</span>
      <h1>{title}</h1>
      {children}
      {count && <span className="count">{count}</span>}
    </section>
  );
}

export function Kpis({ items }: { items: [string, string][] }) {
  return (
    <section className="kpis" aria-label="Key facts">
      {items.map(([v, l]) => <div className="kpi" key={l}><strong>{v}</strong><span>{l}</span></div>)}
    </section>
  );
}

const panelStyle = (i: number) => ({ '--panel-a': DOOR_PAINT[i].panel[0], '--panel-b': DOOR_PAINT[i].panel[1] }) as CSSProperties;

/** One sticky, stacking case-study card. */
export function ProjectCard({ p, i, full = false }: { p: Project; i: number; full?: boolean }) {
  const paint = doorIndex(p);
  return (
    <article className={`card${i % 2 ? ' flip' : ''}`} style={{ '--i': i } as CSSProperties} aria-labelledby={`p-${p.slug}`}>
      <div className="card__in">
        <div className="card__info">
          <p className="card__meta"><span>{p.type} · {p.year}{p.client ? ` · ${p.client}` : ''}</span></p>
          <h2 id={`p-${p.slug}`}>{p.title}</h2>
          <p className="sub">{p.role}</p>
          <p className="desc">{full ? p.problem : p.summary}</p>
          <ul className="highlights">{p.process.map((x) => <li key={x}>{x}</li>)}</ul>
          <ul className="tags">{p.tools.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className="card__actions">
            {p.liveUrl && <a className="live-btn" href={p.liveUrl} target="_blank" rel="noopener noreferrer">Visit live site ↗</a>}
            {full ? <span className="note">{p.role}</span> : <Link className="note" to={`/work/${p.slug}`}>Read the case study →</Link>}
          </div>
        </div>
        <div className="stage" aria-hidden="true">
          <div className="panel" style={panelStyle(paint)}>
            <div className="panel__top">
              <span className="panel__dot" />
              <span className="panel__eyebrow">{p.liveUrl ? 'Live project' : 'Case study'}</span>
            </div>
            {p.preview
              ? <img className="panel__shot" src={p.preview} alt="" loading="lazy" width={1200} height={750} />
              : <div className="panel__metric"><b>{p.cover.label}</b><small>{p.oneLiner}</small></div>}
            {p.preview && <div className="panel__metric"><small>{p.oneLiner}</small></div>}
            <div className="panel__grid">
              <div><span>Role</span><strong>{p.role}</strong></div>
              <div><span>Year</span><strong>{p.year}</strong></div>
              <div><span>Type</span><strong>{p.type}</strong></div>
              <div><span>Stack</span><strong>{p.tools.slice(0, 2).join(' + ')}</strong></div>
            </div>
          </div>
        </div>
      </div>
      <div className="card__dim" />
    </article>
  );
}
