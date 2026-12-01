import { Link } from 'react-router-dom';
import { Logo } from '../components/layout/Logo';
import '../components/layout/layout.css';

interface MenuPreviewItem {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  to: string;
}

const MENU_PREVIEW_ITEMS: MenuPreviewItem[] = [
  {
    id: 'bagietka-miejska',
    title: 'Bagietka miejska',
    description: 'Chrupiąca bagietka, świeże warzywa i ser od lokalnej restauracji.',
    imageSrc: '/menu-baguette.jpg',
    to: '/vendors',
  },
  {
    id: 'salatka-kampusowa',
    title: 'Sałatka kampusowa',
    description: 'Kolorowe warzywa, feta, pestki i lekki dressing.',
    imageSrc: '/menu-salad.jpg',
    to: '/vendors',
  },
  {
    id: 'green-power-bowl',
    title: 'Green power bowl',
    description: 'Awokado, ciecierzyca i pełne ziarna bez kompromisów.',
    imageSrc: '/menu-bowl.jpg',
    to: '/vendors',
  },
  {
    id: 'wrap-street-food',
    title: 'Wrap street food',
    description: 'Soczysty kurczak, chrupiące dodatki i autorski sos.',
    imageSrc: '/menu-wrap.jpg',
    to: '/vendors',
  },
  {
    id: 'kanapka-na-droge',
    title: 'Kanapka na drogę',
    description: 'Pełnoziarniste pieczywo i sezonowe składniki.',
    imageSrc: '/menu-sandwich.jpg',
    to: '/vendors',
  },
  {
    id: 'sushi-box',
    title: 'Sushi box',
    description: 'Świeży łosoś, delikatny ryż i klasyczne dodatki.',
    imageSrc: '/menu-sushi.jpg',
    to: '/vendors',
  },
];

const STEPS = [
  {
    pill: '01',
    title: 'Wybierasz',
    desc: 'Odkrywasz lokalne menu i zamawiasz to, na co masz dziś ochotę.',
  },
  {
    pill: '02',
    title: 'Restauracje gotują',
    desc: 'Lokalne restauracje przygotowują Twoje jedzenie świeżo i dokładnie na czas.',
  },
  {
    pill: '03',
    title: 'Odbierasz',
    desc: 'Łapiesz zamówienie w oznaczonym punkcie. Prosto i bez czekania.',
  },
];

export function HomePage() {
  return (
    <div className="lp-page">
      <header className="lp-topbar">
        <div className="lp-topbar__inner">
          <Logo variant="light" />

          <nav aria-label="Nawigacja strony głównej" className="lp-nav">
            <a href="#o-nas" className="lp-nav__link">
              O NAS
            </a>
            <a href="#jak-dzialamy" className="lp-nav__link">
              JAK DZIAŁAMY
            </a>
            <a href="#dla-restauracji" className="lp-nav__link">
              DLA RESTAURACJI
            </a>
            <a href="#kontakt" className="lp-nav__link">
              KONTAKT
            </a>
          </nav>

          <div className="lp-actions">
            <Link to="/login" className="lp-btn-ghost">
              Zaloguj się
            </Link>
            <Link to="/login" className="lp-btn-dark">
              Załóż konto
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="lp-hero-wrap">
          <div className="lp-hero-top">
            <div>
              <p className="lp-eyebrow">LOKALNIE · ŚWIEŻO · BEZ KOMBINOWANIA</p>
              <h1 className="lp-hero__title">
                <span>Dobre jedzenie.</span>
                <span className="lp-hero__title--accent">Lepszy humor.</span>
              </h1>
            </div>

            <div className="lp-hero__side">
              <p className="lp-hero__lead">
                Zamawiaj od sprawdzonych lokali w Twojej okolicy i odbieraj dokładnie tam, gdzie
                jest Ci po drodze.
              </p>
              <div className="lp-hero__cta-row">
                <Link to="/vendors" className="lp-btn-lime">
                  Zobacz menu →
                </Link>
                <a href="#jak-dzialamy" className="lp-btn-outline">
                  Jak to działa
                </a>
              </div>
            </div>
          </div>

          <div className="lp-hero__banner-photo">
            <img
              src="/hero-lake.jpg"
              alt="Peregrine — widok nad jeziorem i górami o zachodzie słońca"
              className="lp-hero__img"
            />
          </div>
        </section>

        <section id="o-nas" className="lp-section">
          <div className="lp-section-head">
            <h2 className="lp-h2">Lokalne menu, wybrane dla Ciebie.</h2>
            <p className="lp-section-sub">
              Od szybkiej kanapki po pełny lunch. Znajdź coś dobrego bez przeglądania setek
              przypadkowych ofert.
            </p>
          </div>

          <div className="lp-menu-grid">
            {MENU_PREVIEW_ITEMS.map((item) => (
              <article key={item.id} className="lp-menu-card">
                <div className="lp-menu-card__thumb">
                  <img src={item.imageSrc} alt={item.title} className="lp-menu-card__img" />
                </div>
                <div className="lp-menu-card__body">
                  <h3 className="lp-menu-card__title">{item.title}</h3>
                  <p className="lp-menu-card__desc">{item.description}</p>
                  <Link to={item.to} className="lp-menu-card__cta">
                    Zobacz menu →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <hr className="lp-divider" />

        <section id="jak-dzialamy" className="lp-section">
          <p className="lp-eyebrow">JAK DZIAŁAMY</p>
          <div className="lp-section-head">
            <h2 className="lp-h2">Trzy kroki. Zero kombinowania.</h2>
            <p className="lp-section-sub">
              Od wyboru do odbioru — cały proces mieści się w przerwie między zajęciami lub
              spotkaniami.
            </p>
          </div>

          <div className="lp-steps">
            {STEPS.map((step) => (
              <article key={step.pill} className="lp-step-card">
                <span className="lp-step-pill">{step.pill}</span>
                <h3 className="lp-step-card__title">{step.title}</h3>
                <p className="lp-step-card__desc">{step.desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="dla-restauracji" className="lp-section">
          <div className="lp-b2b-banner">
            <div className="lp-b2b-banner__copy">
              <p className="lp-b2b-banner__eyebrow">DLA RESTAURACJI</p>
              <h2 className="lp-b2b-banner__title">
                Twój lokal zasługuje na więcej stałych klientów.
              </h2>
              <p className="lp-b2b-banner__desc">
                Dodaj ofertę, zarządzaj dostępnością i docieraj do osób, które są naprawdę blisko.
              </p>
            </div>
            <Link to="/login" className="lp-btn-lime">
              Dołącz jako restauracja →
            </Link>
          </div>
        </section>

        <hr className="lp-divider" />

        <section id="kontakt" className="lp-section">
          <div className="lp-contact-row">
            <div>
              <p className="lp-eyebrow">KONTAKT</p>
              <h2 className="lp-h2">Porozmawiajmy o dobrym jedzeniu.</h2>
            </div>

            <div className="lp-contact-cards">
              <div className="lp-contact-card">
                <div className="lp-contact-card__label">NAPISZ</div>
                <a href="mailto:kontakt@peregrine.pl" className="lp-contact-card__value">
                  kontakt@peregrine.pl
                </a>
              </div>

              <div className="lp-contact-card">
                <div className="lp-contact-card__label">ZADZWOŃ</div>
                <a href="tel:+48220000000" className="lp-contact-card__value">
                  +48 22 000 00 00
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
