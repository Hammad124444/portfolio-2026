import { Link } from 'react-router-dom';
import { DOORS, profile } from './content';
import { scrollToId } from './engine';
import { Arrow } from './icons';
import { useOverlays } from './Overlays';

const year = new Date().getFullYear();
const pitch = `${profile.intro} Email ${profile.email}.`;

/** The home page footer: dark rounded slab that rises out of the section above it. */
export function SiteFooter({ onDoor }: { onDoor: (i: number) => void }) {
  const { openHire } = useOverlays();
  const plain = (e: React.MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button;
  return (
    <div className="sfw">
      <footer className="sf" id="contact-footer" aria-labelledby="sfTitle">
        <div className="sf__in">
          <p className="sf__eye"><i />{profile.replyTime}</p>
          <h2 className="sf__h" id="sfTitle">Have a product in mind?<span>Let's build it properly.</span></h2>
          <p className="sf__p">{pitch}</p>
          <div className="sf__cta">
            <button className="sf__btn" onClick={openHire}>Hire me <b><Arrow /></b></button>
            <button className="sf__ghost" onClick={() => scrollToId('works')}>See my work</button>
          </div>
          <div className="sf__cols">
            <div>
              <h3>Work</h3>
              <ul className="work">
                {DOORS.map((d, i) => (
                  <li key={d.slug}><a href={d.slug === 'all' ? '/work' : `/door/${d.slug}`} onClick={(e) => { if (plain(e)) return; e.preventDefault(); onDoor(i); }}>{d.label}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Navigate</h3>
              <ul>
                <li><button onClick={() => scrollToId('home')}>Home</button></li>
                <li><button onClick={() => scrollToId('about')}>My story</button></li>
                <li><Link to="/about">About</Link></li>
                <li><button onClick={openHire}>Contact</button></li>
              </ul>
            </div>
            <div>
              <h3>Contact</h3>
              <ul>
                <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
                {profile.socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}
                <li className="st">{profile.location}</li>
                <li className="st">Local time <span data-ftime>—</span></li>
              </ul>
            </div>
          </div>
          <div className="sf__bot">
            <span>© {year} {profile.name}. {profile.title}.</span>
            <span className="sf__legal"><a href={profile.cv} download>Download CV</a></span>
            <button onClick={() => scrollToId('home')}>Back to top ↑</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
