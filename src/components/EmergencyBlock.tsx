import { emergencyCards } from '../data/services';

function EmergencyBlock() {
  return (
    <section className="section emergency-section" id="urgent">
      <div className="container" data-reveal>
        <div className="section-heading">
          <p className="eyebrow">Когда лучше не тянуть</p>
          <h2>Когда нужно обратиться прямо сейчас</h2>
          <p>
            Если автомобиль ведет себя непривычно или сломался в дороге, начните с короткого описания симптомов. Мы подскажем
            порядок действий и, если нужно, поможем с эвакуацией.
          </p>
        </div>

        <div className="emergency-grid">
          {emergencyCards.map((card, index) => (
            <article className="emergency-card" key={card.title}>
              <div className="card-icon" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
              <a href="#lead">Описать проблему</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default EmergencyBlock;
