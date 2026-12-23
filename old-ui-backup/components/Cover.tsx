import type { Project } from '../types/project';

/** Generated 16:10 cover art until real screenshots are added. */
export function Cover({ project, eager = false }: { project: Project; eager?: boolean }) {
  const { hue, label, alt } = project.cover;
  const id = `g-${project.slug}`;
  if (project.preview) {
    return (
      <div style={{ background: '#0B0D14', padding: '10px 10px 0', aspectRatio: '16 / 10', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', gap: 5, padding: '0 4px 8px', alignItems: 'center' }}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} style={{ width: 8, height: 8, borderRadius: '50%', background: c }} />)}
          <span style={{ marginLeft: 8, font: '500 11px/1 var(--font-mono)', color: '#9BA1B4', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{project.liveUrl?.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span>
        </div>
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden', borderRadius: '6px 6px 0 0' }}>
          <img src={project.preview} alt={`Homepage of ${project.title}`} fetchPriority={eager ? 'high' : 'auto'}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
        </div>
      </div>
    );
  }
  return (
    <svg viewBox="0 0 160 100" role="img" aria-label={alt} style={{ display: 'block', width: '100%', aspectRatio: '16 / 10', background: '#0B0D14' }}>
      <defs>
        <radialGradient id={`${id}-a`} cx=".25" cy=".2" r=".8"><stop offset="0" stopColor={`hsl(${hue} 90% 65%)`} stopOpacity=".9" /><stop offset="1" stopColor={`hsl(${hue} 90% 65%)`} stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}-b`} cx=".85" cy=".9" r=".7"><stop offset="0" stopColor={`hsl(${(hue + 70) % 360} 90% 60%)`} stopOpacity=".8" /><stop offset="1" stopColor={`hsl(${(hue + 70) % 360} 90% 60%)`} stopOpacity="0" /></radialGradient>
        <pattern id={`${id}-p`} width="8" height="8" patternUnits="userSpaceOnUse"><path d="M8 0H0V8" fill="none" stroke="white" strokeOpacity=".06" strokeWidth=".4" /></pattern>
      </defs>
      <rect width="160" height="100" fill={`url(#${id}-a)`} />
      <rect width="160" height="100" fill={`url(#${id}-b)`} />
      <rect width="160" height="100" fill={`url(#${id}-p)`} />
      <g transform="translate(28 22)">
        <rect width="104" height="60" rx="5" fill="#0B0D14" fillOpacity=".7" stroke="white" strokeOpacity=".15" strokeWidth=".5" />
        <circle cx="6" cy="5" r="1.2" fill="#FF5F57" /><circle cx="10" cy="5" r="1.2" fill="#FEBC2E" /><circle cx="14" cy="5" r="1.2" fill="#28C840" />
        <rect x="8" y="14" width="36" height="3" rx="1.5" fill={`hsl(${hue} 90% 75%)`} />
        <rect x="8" y="22" width="70" height="2" rx="1" fill="white" opacity=".3" />
        <rect x="8" y="27" width="58" height="2" rx="1" fill="white" opacity=".3" />
        <rect x="8" y="32" width="64" height="2" rx="1" fill="white" opacity=".2" />
        <text x="8" y="52" fill="white" fontFamily="Space Grotesk, sans-serif" fontWeight="700" fontSize="10">{label}</text>
      </g>
    </svg>
  );
}
