import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { ModeSwitcher } from './ModeSwitcher';
import './layout.css';

export interface AppHeaderProps {
  variant?: 'light' | 'dark';
  showModeSwitcher?: boolean;
}

export function AppHeader({ variant = 'light', showModeSwitcher = true }: AppHeaderProps) {
  return (
    <header className={`app-header app-header--${variant}`}>
      <div className="app-header__inner">
        <div className="app-header__left">
          <Logo variant={variant} />
          <nav aria-label="Nawigacja główna" className="app-header__nav">
            <Link to="/" className="app-header__link">
              Strona główna
            </Link>
            <Link to="/vendors" className="app-header__link">
              Dostawcy
            </Link>
            <Link to="/orders" className="app-header__link">
              Zamówienia
            </Link>
            <Link to="/cart" className="app-header__link">
              Koszyk
            </Link>
          </nav>
        </div>

        <div className="app-header__right">
          {showModeSwitcher && <ModeSwitcher />}
          <Link to="/login" className="app-header__btn">
            Zaloguj się
          </Link>
        </div>
      </div>
    </header>
  );
}
