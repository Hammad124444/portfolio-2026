import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import s from './Button.module.css';

type Props = { to?: string; href?: string; variant?: 'primary' | 'secondary'; children: ReactNode; download?: boolean; type?: 'submit' | 'button'; disabled?: boolean };

export function Button({ to, href, variant = 'primary', children, download, type = 'button', disabled }: Props) {
  const cls = `${s.btn} ${s[variant]}`;
  if (to) return <Link to={to} className={cls}>{children}</Link>;
  if (href) return <a href={href} className={cls} download={download || undefined} {...(/^https?:/.test(href) ? { target: "_blank", rel: "noreferrer" } : {})}>{children}</a>;
  return <button type={type} className={cls} disabled={disabled}>{children}</button>;
}
