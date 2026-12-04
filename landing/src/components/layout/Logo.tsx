import { Link } from 'react-router-dom';
import './layout.css';

export interface LogoProps {
  to?: string;
  variant?: 'light' | 'dark';
  src?: string;
}

export function Logo({ to = '/', variant = 'light' }: LogoProps) {
  return (
    <Link
      to={to}
      className={`site-logo ${variant === 'dark' ? 'site-logo--dark' : ''}`}
      aria-label="Blou"
    >
      <span className="site-logo__wordmark" translate="no">
        Blou
      </span>
    </Link>
  );
}