import { Link } from 'react-router-dom';
import './layout.css';

export interface LogoProps {
  to?: string;
  variant?: 'light' | 'dark';
  src?: string;
}

export function Logo({ to = '/', variant = 'light', src }: LogoProps) {
  const resolvedSrc =
    src ?? (variant === 'dark' ? '/peregrine-falcon-light.png' : '/peregrine-logo.png');

  return (
    <Link to={to} className={`site-logo site-logo--${variant}`} aria-label="Peregrine">
      <img src={resolvedSrc} alt="Peregrine" className="site-logo__img" />
    </Link>
  );
}
