import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { profile } from '../data/profile';
import { Close, Menu } from './Icons';
import { ThemeSwitch } from './ThemeSwitch';
import s from './Header.module.css';

export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className={s.header}>
      <div className={`container ${s.inner}`}>
        <Link to="/" className={s.name}><span className={s.logo} aria-hidden="true">HS</span>{profile.name}</Link>
        <nav className={s.nav} aria-label="Main">
          <NavLink to="/work">Work</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <ThemeSwitch />
        <button type="button" className={s.menuBtn} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
          {open ? <Close /> : <Menu />}
        </button>
        <Link to="/contact" className={s.contact}>Contact</Link>
      </div>
      {open && (
        <nav id="mobile-menu" className={s.mobile} aria-label="Mobile">
          <NavLink to="/work">Work</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      )}
    </header>
  );
}
