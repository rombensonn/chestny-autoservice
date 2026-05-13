import { useState } from 'react';
import { contactLinks, navItems, site } from '../data/site';

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top" aria-label="Честный Автосервис — на главный экран">
            <span className="brand-mark" aria-hidden="true">
              ЧА
            </span>
            <span>
              <strong>{site.name}</strong>
              <small>диагностика · ремонт · эвакуация 24/7</small>
            </span>
          </a>

          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span aria-hidden="true" />
            <span className="sr-only">Открыть меню</span>
          </button>

          <nav id="primary-nav" className={`header-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Основная навигация">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            ))}
          </nav>

          <a className="button button-small button-primary header-cta" href="#lead">
            Записаться
          </a>
        </div>
      </header>

      <nav className="mobile-quickbar" aria-label="Быстрые действия">
        <a href={contactLinks.phone}>Звонок</a>
        <a href={contactLinks.whatsapp} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
        <a href="#lead">Эвакуатор 24/7</a>
        <a href={contactLinks.route} target="_blank" rel="noreferrer">
          Маршрут
        </a>
      </nav>
    </>
  );
}

export default Header;
