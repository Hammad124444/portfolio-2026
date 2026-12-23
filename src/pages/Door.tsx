import { useParams } from 'react-router-dom';
import { DOORS, tools } from '../site/content';
import { Intro, Kpis, ProjectCard, Room } from '../site/Room';
import NotFound from './NotFound';

const span = (ys: number[]) => { const lo = Math.min(...ys), hi = Math.max(...ys); return lo === hi ? String(lo) : `${lo}–${hi}`; };

/** What stands behind one door: every project of one kind, as stacking cards. */
export function DoorView({ index }: { index: number }) {
  const d = DOORS[index];
  const ps = d.projects;
  const t = tools(ps);
  return (
    <Room title={d.label} active={index}>
      <Intro label={`Door ${String(index + 1).padStart(2, '0')} · ${d.info[1]}`} title={d.slug === 'all' ? "Things I've built" : `${d.label} projects`}
        count={`${ps.length} featured project${ps.length === 1 ? '' : 's'}`}>
        <p>{d.slug === 'all' ? 'AI features, full-stack platforms, mobile apps and smart contracts, from the last five years.' : `Built with ${t.slice(0, 6).join(', ')}.`}</p>
      </Intro>
      <Kpis items={[
        [String(ps.length), ps.length === 1 ? 'Project' : 'Projects'],
        [span(ps.map((p) => p.year)), 'Years'],
        [String(ps.filter((p) => p.liveUrl).length), 'Live sites'],
        [String(t.length), 'Tools used'],
      ]} />
      <section className="stack" aria-label="Projects">
        {ps.map((p, i) => <ProjectCard key={p.slug} p={p} i={i} />)}
      </section>
    </Room>
  );
}

export default function Door() {
  const { type } = useParams();
  const i = DOORS.findIndex((d) => d.slug === type && d.slug !== 'all');
  return i < 0 ? <Room title="Not found"><NotFound /></Room> : <DoorView index={i} />;
}
