// Everything the new design shows is derived from src/data. Edit the data files, not this one.
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import type { Project } from '../types/project';

/** Put a cut-out portrait (PNG/WebP with a transparent background) in /public and set its path here to show it in the hero. */
export const HERO_PHOTO: string | undefined = '/hero.webp';

const TYPE_LABEL: Record<Project['type'], string> = { AI: 'AI', Web: 'Web', Mobile: 'Mobile', Blockchain: 'Blockchain', Cloud: 'Cloud' };

// door paint, in the order the doors stand on the wall (the fifth door sits just past the end of the wall)
export const DOOR_PAINT = [
  { door: '#22304a', dk: '#1c2840', panel: ['#233144', '#3d5878'] },
  { door: '#4a3540', dk: '#3f2d37', panel: ['#3f2834', '#73455d'] },
  { door: '#7a8670', dk: '#66705d', panel: ['#3d4636', '#66705d'] },
  { door: '#a4552c', dk: '#8c4826', panel: ['#5c2e17', '#9e5530'] },
  { door: '#262523', dk: '#201f1d', panel: ['#262523', '#4a4744'] },
];

export interface Door {
  slug: string;
  label: string;
  projects: Project[];
  info: [string, string, string[]];
}

const years = (ps: Project[]) => {
  const ys = ps.map((p) => p.year);
  const lo = Math.min(...ys), hi = Math.max(...ys);
  return lo === hi ? String(lo) : `${lo}–${hi}`;
};
const count = (n: number) => `${n} project${n === 1 ? '' : 's'}`;

const byType = new Map<Project['type'], Project[]>();
for (const p of projects) byType.set(p.type, [...(byType.get(p.type) ?? []), p]);
const groups = [...byType.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 4);

export const DOORS: Door[] = [
  ...groups.map(([type, ps]) => ({
    slug: type.toLowerCase(),
    label: TYPE_LABEL[type],
    projects: ps,
    info: [TYPE_LABEL[type], `${count(ps.length)} · ${years(ps)}`, ps.slice(0, 5).map((p) => p.title)] as [string, string, string[]],
  })),
  {
    slug: 'all',
    label: 'All work',
    projects,
    info: ['All work', `${count(projects.length)} · ${years(projects)}`, projects.slice(0, 5).map((p) => p.title)],
  },
];

export const doorIndex = (p: Project) => Math.max(0, DOORS.findIndex((d) => d.projects.includes(p) && d.slug !== 'all'));

export const SKILL_WORDS = profile.skills.map((s) => s.group.replace(/^./, (c) => c.toUpperCase()));

/* "Let's go back in time": newest first, from today back to where it started. */
const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const startOf = (dates: string) => {
  const y = Number((dates.match(/\d{4}/) ?? ['0'])[0]);
  const m = MONTHS.indexOf(dates.slice(0, 3).toLowerCase());
  return y * 12 + Math.max(m, 0);
};
const NOW = new Date().getFullYear();
const [current, ...past] = profile.experience;
/* work to show in a given story year, on top of the projects dated that year */
const STORY_EXTRA: Record<number, string[]> = {
  2025: ['Dubai Coin ecosystem', 'ValueConn creator platform'],
};
const extraTitles = Object.values(STORY_EXTRA).flat();
const shipped = (y: number) => [
  ...projects.filter((p) => p.year === y && !extraTitles.includes(p.title)).map((p) => p.title),
  ...(STORY_EXTRA[y] ?? []),
];
const award = (y: number) => profile.awards.find((a) => a.year === String(y))?.name;
const yearEntries = [NOW, 2025, 2024].map((y) => ({
  year: String(y),
  when: y === NOW ? `${current.dates.replace(/\s*–\s*/, ' — ')}` : String(y),
  title: current.role,
  org: current.org,
  bullets: [y === NOW ? current.note : [award(y) && `${award(y)} award at ArhamSoft.`, shipped(y).length && `Shipped ${shipped(y).join(', ')}.`].filter(Boolean).join(' ')],
}));
const jobEntries = [...past, { ...current, dates: current.dates.replace(/–.*/, '').trim(), note: 'Joined as a full-stack engineer.' }]
  .sort((a, b) => startOf(b.dates) - startOf(a.dates))
  .map((e) => ({ year: (e.dates.match(/\d{4}/) ?? [''])[0], when: e.dates.replace(/\s*–\s*/, ' — '), title: e.role, org: e.org, bullets: [e.note] }));
export const STORY = [...yearEntries, ...jobEntries];

export const firstName = profile.name.split(' ')[0];

export const tools = (ps: Project[]) => [...new Set(ps.flatMap((p) => p.tools))];

export { profile, projects };
