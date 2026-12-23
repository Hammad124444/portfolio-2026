import { useEffect, useRef, type CSSProperties } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { DOOR_PAINT, DOORS, HERO_PHOTO, SKILL_WORDS, STORY, firstName, profile } from '../site/content';
import { initCalendar, initChrome, initClock, initCord, initDoors, initHovers, initLoader, initStory, scrollToId } from '../site/engine';
import { Arrow, MenuIcon } from '../site/icons';
import { useOverlays } from '../site/Overlays';
import { SiteFooter } from '../site/SiteFooter';

const css = (o: Record<string, string | number>) => o as CSSProperties;
const HOVER = { 'data-h': 'y 0 -2|o .8 1', 'data-hs': '320 22', 'data-ht': 'button' };
const PILL = { 'data-h': 's 1 1.04', 'data-hs': '320 18', 'data-ht': '.pill' };
const PILLS = [
  { c: '#1F1C1C', t: '#E8E4E0' }, { c: '#22304a', t: '#E8E4E0' }, { c: '#4a3540', t: '#E8E4E0' },
  { c: '#7a8670', t: '#F3EEEC' }, { c: '#a4552c', t: '#F3EEEC' }, { c: '#C4B0B0', t: '#1A1818' },
];
const DIGITS = '0123456789'.split('');

export default function Home() {
  const page = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { hash } = useLocation();
  const { openHire, openMenu } = useOverlays();

  useEffect(() => {
    document.title = `${profile.name} · ${profile.title}`;
    const el = page.current!;
    const q = <T extends Element>(s: string) => el.querySelector<T>(s);
    const deep = ['#works', '#about', '#contact'].includes(hash);
    const stops = [
      initLoader(q('#loader'), deep),
      initClock(),
      initChrome(),
      initHovers(el),
      initCalendar(q('#cal'), SKILL_WORDS),
      initCord(q('#cord')),
      initDoors(q('#works'), DOORS.map((d) => d.info), (i: number) => {
        const d = DOORS[i];
        setTimeout(() => navigate(d.slug === 'all' ? '/work' : `/door/${d.slug}`), 60);
      }),
      initStory(q('#about')),
    ];
    if (deep) {
      requestAnimationFrame(() => {
        const target = q<HTMLElement>(hash === '#about' ? '#about' : '#works');
        if (target) window.scrollTo(0, target.getBoundingClientRect().top + window.pageYOffset);
        if (hash === '#contact') setTimeout(openHire, 400);
      });
    } else window.scrollTo(0, 0);
    return () => stops.forEach((s) => s());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const door = (i: number) => () => (window as any).openDoor?.(i);
  const n = STORY.length;

  return (
    <div className="hp" ref={page}>
      <a className="skip" href="#main">Skip to content</a>

      <div className="loader" id="loader" aria-hidden="true">
        <div className="ld__bg" />
        <div className="ld__stack">
          {[profile.name, ...DOORS.map((d) => d.label)].slice(0, 6).map((label, k) => (
            <div key={label} className="ld__pill" style={css({ '--k': k, '--c': PILLS[k].c, '--t': PILLS[k].t, '--dir': k % 2 ? -1 : 1 })}><span>{label}</span></div>
          ))}
        </div>
        <div className="ld__hud">
          <div className="ld__top"><span><b>{profile.name}</b> · Portfolio</span><span>{DOORS.slice(0, 4).map((d) => d.label).join(' · ')}</span></div>
          <div className="ld__bot">
            <p className="ld__num"><small>Opening up the work</small><span id="ldCount">000</span></p>
            <div className="ld__bar"><i /></div>
          </div>
        </div>
      </div>

      <header className="hdr rv">
        <div className="shell hdr__in">
          <nav aria-label="Primary">
            <ul className="nav">
              <li><button onClick={() => scrollToId('home')} aria-current="page"><span {...HOVER}>Home</span></button></li>
              {DOORS.slice(0, 4).map((d, i) => <li key={d.slug}><button onClick={door(i)}><span {...HOVER}>{d.label}</span></button></li>)}
              <li><button onClick={() => scrollToId('about')}><span {...HOVER}>My story</span></button></li>
              <li><button onClick={openHire}><span {...HOVER}>Contact</span></button></li>
            </ul>
          </nav>
          <div className="hdr__right">
            <div className="chip clock" aria-label="Local time">
              <span className="clock__lbl">Local time</span>
              <span className="clock__time tnum" data-time />
              <span className="clock__sep" aria-hidden="true">•</span>
              <span className="clock__date" data-date /><span className="clock__ds" data-dshort />
            </div>
            <button className="chip menu-btn" id="menuBtn" style={{ minHeight: 44, minWidth: 44 }} aria-haspopup="dialog" aria-label="Menu" onClick={openMenu}>
              <span data-h="s 1 1.05" data-hs="320 18" data-ht=".menu-btn"><MenuIcon /><span className="word">Menu</span></span>
            </button>
          </div>
        </div>
      </header>

      <div className="cord" id="cord">
        <canvas className="cord__cv" aria-hidden="true" />
        <button className="cord__hit" id="cordHit" role="switch" aria-checked="false" aria-label="Switch to dark mode (pull the cord)" />
      </div>

      <main id="main">
        <section id="home" className={`hero${HERO_PHOTO ? '' : ' hero--nophoto'}`} aria-label="Introduction">
          <div className="hero__vig" aria-hidden="true" />
          {HERO_PHOTO && (
            <div className="hero__stage">
              <div className="fig" id="fig"><img src={HERO_PHOTO} alt="" decoding="async" aria-hidden="true" /></div>
            </div>
          )}
          <div className="shell hero__content">
            <div className="hero__left">
              <p className="eyebrow rv" style={css({ '--d': '200ms' })}>{profile.title}</p>
              <h1 className="h1">
                <span className="sr-only">Hi, I'm {profile.name}. {profile.intro}</span>
                <span aria-hidden="true">
                  <span className="line"><span style={css({ '--d': '250ms' })}>Hi, I'm {firstName}.</span></span>
                  <span className="line"><span className="soft" style={css({ '--d': '370ms' })}>I work in</span></span>
                  <span className="cal-line">
                    <span className="cal rv" id="cal" style={css({ '--d': '520ms' })}>
                      <span className="cal__body">
                        <span className="cal__stand" />
                        <span className="cal__stack">
                          <span className="cal__back"><span className="cal__holes" /></span>
                          <span className="cal__page" data-under><span className="cal__holes" /><span className="cal__word" /><span className="cal__no" /><span className="cal__shade" /></span>
                          <span className="cal__leaf">
                            <span className="cal__face"><span className="cal__holes" /><span className="cal__word" /><span className="cal__no" /><span className="cal__shade" /></span>
                            <span className="cal__rear"><span className="cal__holes" /></span>
                          </span>
                        </span>
                        <span className="cal__rings" />
                      </span>
                      <span className="cal__measure" />
                    </span>
                  </span>
                </span>
              </h1>
              <div className="ctas rv" style={css({ '--d': '750ms' })}>
                <button className="pill pill--dark pill--arrow" onClick={openHire}>
                  <span className="pill__in" {...PILL}>Hire me<span className="pill__badge"><Arrow data-h="x 0 3" data-hs="320 18" data-ht=".pill" /></span></span>
                </button>
                <button className="pill pill--outline" onClick={() => scrollToId('works')}><span className="pill__in" {...PILL}>See my work</span></button>
                <a className="pill pill--outline" href={profile.cv} download><span className="pill__in" {...PILL}>Download CV</span></a>
              </div>
            </div>
          </div>
          <div className="shell hero__bar rv">
            <span>Replies {profile.replyTime.replace(/^./, (ch) => ch.toLowerCase())}</span>
            <span className="mid">{profile.location}</span>
            <span className="scroll">Scroll to explore <i aria-hidden="true">↓</i></span>
          </div>
        </section>

        <section id="works" className="doors" aria-labelledby="doorsTitle">
          <div className="doors__tex" aria-hidden="true" />
          <div className="doors__pin">
            <div className="shell doors__wall">
              <h2 className="sr-only" id="doorsTitle">My work, one door per kind of project</h2>
              <p className="paint" aria-hidden="true">Magic happens <br className="mbr" />behind the doors</p>
              <p className="doors__hint" aria-hidden="true">Swipe along the wall</p>
              <div className="dinfo" id="dinfo" aria-live="polite"><h3 className="dinfo__h" /><p className="dinfo__t" /><ul className="dinfo__p" /></div>
              <p className="doors__dots" aria-hidden="true"><i className="on" /><i /><i /><i /></p>
              <ul className="doors__row">
                {DOORS.map((d, i) => (
                  <li key={d.slug} className={`unit${i === 4 ? ' unit--secret' : ''}`} style={css({ '--i': i, '--door': DOOR_PAINT[i].door, '--door-dk': DOOR_PAINT[i].dk })} {...(i === 4 ? { inert: '' } : {})}>
                    <button className="doorway" aria-label={`Open the ${d.label} door`}>
                      <span className="casing" />
                      <span className="opening">
                        <span className="room" /><span className="spill" />
                        <span className="door">
                          <span className="door__flute" />
                          <span className="plate">{d.label}</span>
                          <span className="handle"><span className="handle__lever" /><span className="handle__lock" /></span>
                          <span className="door__shade" /><span className="leak" />
                        </span>
                        <span className="sill" />
                      </span>
                      <span className="pool" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="doors__floor" aria-hidden="true" />
          </div>
        </section>

        <section id="about" className="story" aria-labelledby="storyTitle" style={css({ '--n': n })}>
          <div className="story__amb" aria-hidden="true">{STORY.map((s) => <i key={s.when} />)}</div>
          <div className="story__track">
            <div className="story__pin">
              <div className="shell story__stage">
                <div className="story__clock">
                  <canvas className="story__bg" aria-hidden="true" />
                  <p className="eyebrow">My story</p>
                  <h2 className="story__h" id="storyTitle">Let's go back in time.</h2>
                  <div className="story__yr" aria-hidden="true">
                    {[0, 1, 2, 3].map((k) => <span className="dg" key={k}><span className="dg__c">{DIGITS.map((d) => <i key={d}>{d}</i>)}</span></span>)}
                  </div>
                  <p className="story__when" aria-hidden="true">{STORY[0]?.when}</p>
                  <div className="story__meter" aria-hidden="true">
                    <svg aria-hidden="true" focusable="false" className="story__rw" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 7v5l3 2" /></svg>
                    <span className="story__count">01</span><span className="story__of">/ {String(n).padStart(2, '0')}</span>
                    <i className="story__bar"><b /></i>
                  </div>
                </div>
                <div className="story__line">
                  <span className="story__rail" aria-hidden="true" /><span className="story__ttrack" aria-hidden="true"><span className="story__tail" /></span><span className="story__dtrack" aria-hidden="true"><span className="story__dot" /></span>
                  <ol className="story__list">
                    {STORY.map((s, i) => (
                      <li key={s.when + s.org} className={`ch${i === 0 ? ' ch--now' : ''}`} data-y={s.year} data-when={s.when}>
                        <p className="ch__date">{s.when}</p>
                        <h3 className="ch__t">{s.title}</h3>
                        <p className="ch__org">{s.org}</p>
                        <ul className="ch__b">{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter onDoor={(i) => door(i)()} />

      <button className="totop" aria-label="Back to top" onClick={() => scrollToId('home')}>
        <svg className="ring" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" /></svg>
        <svg className="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
        <span className="lbl">Back to top</span>
      </button>

      <div className="door-cursor" id="doorCursor" aria-hidden="true">Click to enter</div>
      <div className="wallv" id="wallv" />
    </div>
  );
}
