import { Link, useParams } from 'react-router-dom';
import { doorIndex, projects } from '../site/content';
import { Intro, Kpis, ProjectCard, Room } from '../site/Room';
import NotFound from './NotFound';

export default function Project() {
  const { slug } = useParams();
  const i = projects.findIndex((p) => p.slug === slug);
  const p = projects[i];
  if (!p) return <Room title="Not found"><NotFound /></Room>;
  const next = projects[(i + 1) % projects.length];
  return (
    <Room title={p.title} active={doorIndex(p)}>
      <Intro label={`${p.type} · ${p.year}`} title={p.title}><p>{p.summary}</p></Intro>
      <Kpis items={[[p.role, 'Role'], [String(p.year), 'Year'], [p.client ?? p.type, p.client ? 'Client' : 'Type'], [String(p.tools.length), 'Tools used']]} />
      <section className="stack" aria-label="Case study">
        <ProjectCard p={p} i={0} full />
        {p.features && (
          <article className="card flip" style={{ ['--i' as string]: 1 }}>
            <div className="card__in">
              <div className="card__info">
                <p className="card__meta"><span>Key features</span></p>
                <h2>What it does</h2>
                <ul className="highlights">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
              </div>
              <div className="card__info">
                <p className="card__meta"><span>The result</span></p>
                <p className="desc rp-result">{p.result}</p>
              </div>
            </div>
          </article>
        )}
        {!p.features && (
          <article className="card flip" style={{ ['--i' as string]: 1 }}>
            <div className="card__in"><div className="card__info"><p className="card__meta"><span>The result</span></p><p className="desc rp-result">{p.result}</p></div></div>
          </article>
        )}
      </section>
      <p className="rp-next"><Link to={`/work/${next.slug}`}>Next: {next.title} →</Link></p>
    </Room>
  );
}
