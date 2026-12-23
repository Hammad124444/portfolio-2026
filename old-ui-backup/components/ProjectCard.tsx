import { Link } from 'react-router-dom';
import type { Project } from '../types/project';
import { Cover } from './Cover';
import s from './ProjectCard.module.css';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link to={`/work/${project.slug}`} className={`${s.card} glass glow-border`}>
      <div className={s.media}><Cover project={project} /></div>
      <div className={s.body}>
        <div className={s.meta}><span className={s.tag}>{project.type}</span><span className="label">{project.liveUrl ? '● Live · ' : ''}{project.year}</span></div>
        <h3>{project.title}</h3>
        <p style={{ color: 'var(--color-muted)' }}>{project.oneLiner}</p>
        <ul className="chips" style={{ marginTop: 'auto', paddingTop: 'var(--s-16)' }}>{project.tools.slice(0, 4).map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    </Link>
  );
}

export function ProjectGrid({ items }: { items: Project[] }) {
  return <div className={s.grid}>{items.map((p) => <ProjectCard key={p.slug} project={p} />)}</div>;
}
