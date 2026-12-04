import { Link } from 'react-router-dom';
import './layout.css';

export interface LogoProps {
  to?: string;
  variant?: 'light' | 'dark';
  src?: string;
}

export function Logo({ to = '/' }: LogoProps) {
  return (
    <Link to={to} className="site-logo" aria-label="Blou">
      <span className="site-logo__wordmark">Blou</span>
    </Link>
  );
}