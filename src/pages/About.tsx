import { profile } from '../site/content';
import { Intro, Kpis, Room } from '../site/Room';

export default function About() {
  return (
    <Room title="About">
      <Intro label="About" title={profile.name}>
        {profile.bio.map((b) => <p key={b}>{b}</p>)}
        <a className="live-btn" href={profile.cv} download>Download CV ↓</a>
      </Intro>
      <Kpis items={profile.awards.map((a) => [a.year, a.name] as [string, string])} />
      <section className="stack" aria-label="Background">
        <article className="card" style={{ ['--i' as string]: 0 }}>
          <div className="card__in">
            <div className="card__info">
              <p className="card__meta"><span>Skills</span></p>
              <h2>What I work with</h2>
              <ul className="highlights">{profile.skills.map((s) => <li key={s.group}><b>{s.group}:</b> {s.items}</li>)}</ul>
            </div>
            <div className="card__info">
              <p className="card__meta"><span>Education</span></p>
              <ul className="highlights">{profile.education.map((e) => <li key={e.name}><b>{e.name}</b>, {e.org} · {e.dates}</li>)}</ul>
            </div>
          </div>
        </article>
        <article className="card flip" style={{ ['--i' as string]: 1 }}>
          <div className="card__in">
            <div className="card__info">
              <p className="card__meta"><span>Experience</span></p>
              <h2>Where I've worked</h2>
              <ul className="highlights">{profile.experience.map((e) => <li key={e.org}><b>{e.role}</b>, {e.org} · {e.dates}. {e.note}</li>)}</ul>
            </div>
          </div>
        </article>
      </section>
    </Room>
  );
}
