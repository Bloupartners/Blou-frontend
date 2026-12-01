import { Link } from 'react-router-dom';
import './layout.css';

export interface LogoProps {
  to?: string;
  variant?: 'light' | 'dark';
  src?: string;
}

export function Logo({ to = '/', variant = 'light', src = '/peregrine-logo.png' }: LogoProps) {
  return (
    <Link to={to} className={`site-logo site-logo--${variant}`} aria-label="Peregrine">
      <img src={src} alt="Peregrine" className="site-logo__img" />
    </Link>
  );
}
