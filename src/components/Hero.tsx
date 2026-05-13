import { contactLinks, site } from '../data/site';

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">Автосервис {site.city} · диагностика от 1 000 ₽</p>
          <h1>Ремонт авто без сюрпризов по цене — с диагностикой, эвакуацией и согласованием работ</h1>
          <p className="hero-subtitle">
            Помогаем, когда машина сломалась внезапно: заберем эвакуатором, проведем диагностику, объясним причину поломки и
            согласуем стоимость до начала ремонта.
          </p>

          <div className="hero-actions" aria-label="Основные действия">
            <a className="button button-primary" href="#lead">
              Записаться на диагностику
            </a>
            <a className="button button-emergency" href={contactLinks.phone}>
              Вызвать эвакуатор 24/7
            </a>
          </div>

          <div className="hero-proof" aria-label="Доверительные факты">
            <span>
              <strong>4,5</strong>
              Яндекс Карты
            </span>
            <span>
              <strong>11</strong>
              оценок
            </span>
            <span>
              <strong>9</strong>
              отзывов
            </span>
            <span>
              <strong>24/7</strong>
              эвакуация
            </span>
          </div>
        </div>

        <div className="hero-media" aria-label="Современный сервисный бокс с диагностикой автомобиля">
          <img
            src="/images/hero-service.png"
            width="1400"
            height="875"
            alt="Автомобиль на компьютерной диагностике в чистом современном сервисном боксе"
            loading="eager"
            decoding="async"
          />
          <div className="diagnostic-panel" aria-hidden="true">
            <span>Диагностика</span>
            <strong>Сначала причина и смета</strong>
            <p>Работы начинаются после согласования</p>
          </div>
          <div className="hero-status" aria-hidden="true">
            <span />
            Эвакуатор 24/7
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
