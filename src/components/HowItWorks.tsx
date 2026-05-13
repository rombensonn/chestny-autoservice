function HowItWorks() {
  const steps = [
    'Вы оставляете заявку или звоните',
    'Если машина не на ходу — отправляем эвакуатор',
    'Проводим диагностику',
    'Показываем проблему и согласуем смету',
    'Ремонтируем',
    'Передаем автомобиль и даем рекомендации'
  ];

  return (
    <section className="section process-section flow-section flow-section-after" id="process">
      <div className="container" data-reveal>
        <div className="section-heading">
          <p className="eyebrow">Как проходит ремонт</p>
          <h2>Понятный порядок вместо «посмотрим, потом скажем»</h2>
          <p>
            Не начинаем ремонт без понимания причины и стоимости. Гарантийные условия зависят от вида работ и используемых
            запчастей.
          </p>
        </div>

        <ol className="process-list service-flow">
          {steps.map((step, index) => (
            <li key={step}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <p>{step}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorks;
