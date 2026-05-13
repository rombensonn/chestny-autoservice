import { serviceFeatures, vehicleTypes } from '../data/services';

function Scenarios() {
  return (
    <section className="section scenarios-section">
      <div className="container scenarios-layout" data-reveal>
        <div className="feature-panel">
          <div className="section-heading compact-heading">
            <p className="eyebrow">Что есть в сервисе</p>
            <h2>Бытовые мелочи тоже влияют на спокойствие</h2>
            <p>Пока автомобиль в работе, клиенту важно понимать не только смету, но и обычные условия визита.</p>
          </div>
          <ul className="feature-list">
            {serviceFeatures.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="vehicle-panel">
          <div className="section-heading compact-heading">
            <p className="eyebrow">С какими авто работаем</p>
            <h2>Подходит для разных типов техники</h2>
          </div>
          <div className="vehicle-grid">
            {vehicleTypes.map((type) => (
              <span key={type}>{type}</span>
            ))}
          </div>
          <div className="offroad-note">
            <strong>Отдельное направление — off-road</strong>
            <p>Подготовка внедорожников для бездорожья, установка фаркопа, навесное оборудование и индивидуальные задачи.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Scenarios;
