import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import './layout.css';

export function AppFooter() {
  return (
    <footer className="app-footer">
      <div className="app-footer__bar">
        <Logo to="/" />

        <nav aria-label="Nawigacja w stopce" className="app-footer__nav">
          <a href="/#jak-to-dziala" className="app-footer__link">
            Jak to działa
          </a>
          <a href="/#lokale" className="app-footer__link">
            Lokale
          </a>
          <a href="/#dla-studentow" className="app-footer__link">
            Dla studentów
          </a>
          <Link to="/login" className="app-footer__link">
            Zaloguj się
          </Link>
        </nav>

        <span className="app-footer__copy">© 2026 Blou</span>
      </div>
    </footer>
  );
}