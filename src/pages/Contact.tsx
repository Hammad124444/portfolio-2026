import { ContactForm } from '../components/ContactForm';
import { profile } from '../site/content';
import { Intro, Room } from '../site/Room';

export default function Contact() {
  return (
    <Room title="Contact">
      <Intro label="Contact" title="Let's talk"><p>Tell me about your product, team or role. A few lines are enough to start.</p></Intro>
      <section className="stack" aria-label="Contact">
        <article className="card" style={{ ['--i' as string]: 0 }}>
          <div className="card__in">
            <div className="card__info"><ContactForm /></div>
            <div className="card__info">
              <p className="card__meta"><span>Email</span></p><p className="desc"><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
              <p className="card__meta"><span>Location</span></p><p className="desc">{profile.location}</p>
              <p className="card__meta"><span>Reply time</span></p><p className="desc">{profile.replyTime}</p>
              <p className="card__meta"><span>Elsewhere</span></p>
              <ul className="tags">{profile.socials.map((l) => <li key={l.label}><a href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>)}</ul>
            </div>
          </div>
        </article>
      </section>
    </Room>
  );
}
