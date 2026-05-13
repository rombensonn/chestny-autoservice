import { contactLinks, site } from '../data/site';

function Contacts() {
  return (
    <section className="section contacts-section" id="contacts">
      <div className="container contacts-layout" data-reveal>
        <div className="contacts-copy">
          <p className="eyebrow">Контакты</p>
          <h2>Свяжитесь удобным способом</h2>
          <p>
            Для срочной поломки лучше звонить. Для плановой диагностики можно оставить заявку или написать в мессенджер.
          </p>

          <dl className="contact-list">
            <div>
              <dt>Телефоны</dt>
              <dd className="phone-list">
                {site.phones.map((phone, index) => (
                  <a key={phone} href={index === 0 ? contactLinks.phone : contactLinks.phoneSecondary}>
                    {phone}
                  </a>
                ))}
              </dd>
            </div>
            <div>
              <dt>Адрес</dt>
              <dd>{site.address}</dd>
            </div>
            <div>
              <dt>Режим работы</dt>
              <dd>
                <span>{site.workHours}</span>
                <ul className="hours-list" aria-label="График работы по дням">
                  {site.workHoursDetailed.map((item) => (
                    <li key={item.day}>
                      <span>{item.day}</span>
                      <strong>{item.hours}</strong>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>

          <div className="contact-actions">
            <a className="button button-primary" href={contactLinks.phone}>
              Позвонить
            </a>
            <a className="button button-secondary" href={contactLinks.whatsapp} target="_blank" rel="noreferrer">
              Написать в WhatsApp
            </a>
            {contactLinks.telegram ? (
              <a className="button button-secondary" href={contactLinks.telegram} target="_blank" rel="noreferrer">
                Написать в Telegram
              </a>
            ) : null}
            <a className="button button-ghost" href={contactLinks.route} target="_blank" rel="noreferrer">
              Построить маршрут
            </a>
          </div>
        </div>

        <aside className="map-placeholder map-embed-card" aria-label={`Карта Яндекс: ${site.address}`}>
          <iframe
            className="map-frame"
            title={`Яндекс Карта: ${site.name}, ${site.address}`}
            src={site.mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className="map-card-footer">
            <div>
              <span>Маршрут до сервиса</span>
              <strong>{site.address}</strong>
            </div>
            <a href={site.mapUrl} target="_blank" rel="noreferrer">
              Открыть в Яндекс Картах
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default Contacts;
