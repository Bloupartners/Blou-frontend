import { Link } from 'react-router-dom';
import { Logo } from '../components/layout/Logo';
import { buildExternalUrl } from '../utils/domains';
import '../components/layout/layout.css';
import './HomePage.css';

interface MenuCategory {
  id: string;
  name: string;
  description: string;
  image: string;
}

const MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'bowle',
    name: 'Bowle',
    description: 'Poke, bowle wege i z kurczakiem.',
    image: '/menu-bowle.jpg',
  },
  {
    id: 'wrapy',
    name: 'Wrapy',
    description: 'Wrapy z kurczakiem i warzywami.',
    image: '/menu-wrapy.jpg',
  },
  {
    id: 'bagietki',
    name: 'Bagietki',
    description: 'Chrupiące bagietki z szynką i serem.',
    image: '/menu-bagietki.jpg',
  },
  {
    id: 'salatki',
    name: 'Sałatki',
    description: 'Cezar, grecka i sezonowe miski.',
    image: '/menu-salatki.jpg',
  },
  {
    id: 'kanapki',
    name: 'Kanapki',
    description: 'Kanapki klubowe i tosty na ciepło.',
    image: '/menu-kanapki.jpg',
  },
  {
    id: 'sushi',
    name: 'Sushi',
    description: 'Zestawy maki i nigiri na wynos.',
    image: '/menu-sushi.jpg',
  },
];

const STEPS = [
  {
    title: '01. Wybierz coś dobrego',
    text: 'Przeglądaj świeże bowle, wrapy i kanapki.',
  },
  {
    title: '02. Zamów po swojemu',
    text: 'Wybierz ulubione składniki i opłać w sekundę.',
  },
  {
    title: '03. Odbierz pod akademikiem',
    text: 'Dostarczamy prosto na kampus, bez czekania.',
  },
];

export function HomePage() {
  const webAppUrl = buildExternalUrl('webapp');
  const partnerRegisterUrl = buildExternalUrl('partners', '/register');

  return (
    <div className="lp">
      {/* HERO */}
      <section className="lp-hero">
        <header className="lp-header">
          <nav aria-label="Nawigacja strony głównej" className="lp-nav">
            <a href="#o-nas" className="lp-nav__link">
              O nas
            </a>
            <a href="#jak-dzialamy" className="lp-nav__link">
              Jak działamy
            </a>
            <a href="#dla-restauracji" className="lp-nav__link">
              Dla restauracji
            </a>
            <a href="#kontakt" className="lp-nav__link">
              Kontakt
            </a>
          </nav>

          <div className="lp-header__logo">
            <Logo to="/" />
          </div>

          <div className="lp-header__actions">
            <Link to="/login" className="lp-header__login">
              Zaloguj się
            </Link>
            <a href={webAppUrl} className="lp-btn-blue lp-btn-blue--sm">
              Złóż zamówienie
            </a>
          </div>
        </header>

        <div className="lp-hero__grid">
          <div className="lp-hero__content">
            <h1 className="lp-hero__title">
              Jedzenie prosto
              <br />
              pod drzwi akademika
            </h1>
            <p className="lp-hero__lead">
              Szybka dostawa świeżych posiłków na kampus
              <br />i do akademików.
            </p>
            <a href={webAppUrl} className="lp-btn-blue">
              Zamów teraz
            </a>
          </div>

          <div className="lp-hero__visual">
            <img
              src="/blou-box.png"
              alt="Otwarty lunch box Blou z łososiem, jajkiem, edamame, warzywami i smoothie"
              width="600"
              height="497"
              fetchPriority="high"
              className="lp-hero__img"
            />
          </div>
        </div>
      </section>

      {/* DOBRE RZECZY SĄ BLISKO + KROKI */}
      <section id="o-nas" className="lp-pink">
        <div className="lp-container">
          <h2 className="lp-h2">Dobre rzeczy są blisko</h2>
          <p className="lp-subtitle">Świeże dania na wynos, idealne między zajęciami.</p>

          <div id="jak-dzialamy" className="lp-steps">
            {STEPS.map((step) => (
              <article key={step.title} className="lp-glass-card">
                <h3 className="lp-glass-card__title">{step.title}</h3>
                <p className="lp-glass-card__text">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MENU KATEGORIE + PARTNER CTA */}
      <section className="lp-cream">
        <div className="lp-container">
          <h2 className="lp-h2 lp-h2--small">Co dziś zjesz?</h2>

          <div className="lp-menu-grid">
            {MENU_CATEGORIES.map((cat) => (
              <article key={cat.id} className="lp-menu-card">
                <img
                  src={cat.image}
                  alt={cat.name}
                  width="400"
                  height="300"
                  loading="lazy"
                  className="lp-menu-card__img"
                />
                <div className="lp-menu-card__body">
                  <h3 className="lp-menu-card__title">{cat.name}</h3>
                  <p className="lp-menu-card__desc">{cat.description}</p>
                  <a href={webAppUrl} className="lp-menu-card__link">
                    Zobacz menu →
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div id="dla-restauracji" className="lp-partner">
            <h2 className="lp-partner__title">
              Gotujesz dobrze?
              <br />
              Daj się poznać studentom.
            </h2>
            <a href={partnerRegisterUrl} className="lp-partner__btn">
              Dołącz jako restauracja →
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
