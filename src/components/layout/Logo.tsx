import { Link } from 'react-router-dom';
import './layout.css';

export interface LogoProps {
  to?: string;
  variant?: 'light' | 'dark';
  subtitle?: string;
}

export function Logo({ to = '/', variant = 'light', subtitle }: LogoProps) {
  return (
    <Link to={to} className={`site-logo site-logo--${variant}`} aria-label="Peregrine home">
      <span className="site-logo__plate">
        <img src="/peregrine-logo.jpg" alt="Peregrine" className="site-logo__img" />
      </span>
      {subtitle && <span className="site-logo__subtitle">{subtitle}</span>}
    </Link>
  );
}
