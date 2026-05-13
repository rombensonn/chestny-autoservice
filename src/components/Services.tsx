import { serviceCategories } from '../data/services';

function Services() {
  const featured = serviceCategories.filter((category) =>
    ['Диагностика', 'Двигатель', 'Эвакуация и срочная помощь'].includes(category.title)
  );
  const compact = serviceCategories.filter((category) => !featured.includes(category));

  return (
    <section className="section services-section" id="services">
      <div className="container" data-reveal>
        <div className="section-heading split-heading">
          <div>
            <p className="eyebrow">Основные услуги</p>
            <h2>Диагностика, ремонт автомобиля и помощь на дороге</h2>
          </div>
          <p>
            Сгруппировали работы по понятным задачам: компьютерная диагностика авто, ремонт двигателя, ремонт ходовой,
            тормозной системы, автоэлектрика, ремонт выхлопной системы, эвакуатор 24/7 и подготовка внедорожников.
          </p>
        </div>

        <div className="services-featured">
          {featured.map((category) => (
            <article className="service-feature-card" key={category.title}>
              <div className="service-card-top">
                <span>{category.badge}</span>
                <h3>{category.title}</h3>
              </div>
              <p>{category.note}</p>
              <ul>
                {category.items.slice(0, 4).map((item) => (
                  <li key={`${category.title}-${item.name}`}>
                    <strong>{item.name}</strong>
                    {item.price ? <b>{item.price}</b> : null}
                  </li>
                ))}
              </ul>
              <a href="#lead">Уточнить по направлению</a>
            </article>
          ))}
        </div>

        <div className="services-grid">
          {compact.map((category) => (
            <article className="service-card" key={category.title}>
              <div className="service-card-top">
                <span>{category.badge}</span>
                <h3>{category.title}</h3>
              </div>
              <p>{category.note}</p>
              <ul>
                {category.items.map((item) => (
                  <li key={`${category.title}-${item.name}`}>
                    <div>
                      <strong>{item.name}</strong>
                      {item.description ? <small>{item.description}</small> : null}
                    </div>
                    {item.price ? <b>{item.price}</b> : null}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Services;
