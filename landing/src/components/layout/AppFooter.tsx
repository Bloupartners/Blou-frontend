import { Logo } from './Logo';
import './layout.css';

export function AppFooter() {
  return (
    <footer id="kontakt" className="app-footer">
      <div className="app-footer__bar">
        <Logo to="/" />

        <nav aria-label="Nawigacja w stopce" className="app-footer__nav">
          <a href="/#jak-to-dziala" className="app-footer__link">
            Regulamin
          </a>
          <a href="/#lokalne-menu" className="app-footer__link">
            Prywatność
          </a>
          <a href="/#kontakt" className="app-footer__link">
            Kontakt
          </a>
        </nav>

        <span className="app-footer__copy">© 2026 Blou</span>
      </div>
    </footer>
  );
}
