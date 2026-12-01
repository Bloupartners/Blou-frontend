import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import './layout.css';

export function AppFooter() {
  return (
    <footer className="app-footer">
      <div className="app-footer__bar">
        <Logo variant="dark" />

        <nav aria-label="Nawigacja w stopce" className="app-footer__nav">
          <a href="/#o-nas" className="app-footer__link">
            O nas
          </a>
          <a href="/#kontakt" className="app-footer__link">
            Kontakt
          </a>
          <a href="/#dla-restauracji" className="app-footer__link">
            Dla restauracji
          </a>
          <Link to="/vendors" className="app-footer__link">
            Menu
          </Link>
        </nav>

        <span className="app-footer__copy">© 2026 Peregrine</span>
      </div>
    </footer>
  );
}
