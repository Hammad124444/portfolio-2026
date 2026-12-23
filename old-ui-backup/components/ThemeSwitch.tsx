import { useTheme } from '../hooks/useTheme';
import { Moon, Sun } from './Icons';
import s from './Header.module.css';

export function ThemeSwitch() {
  const { theme, toggle } = useTheme();
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button type="button" className={s.iconBtn} onClick={toggle} aria-label={label} title={label}>
      {theme === 'dark' ? <Sun /> : <Moon />}
    </button>
  );
}
