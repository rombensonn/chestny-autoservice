function PriceLogic() {
  const steps = [
    {
      title: 'Осматриваем и диагностируем',
      text: 'Проверяем симптомы и состояние узлов, чтобы не начинать ремонт на догадках.'
    },
    {
      title: 'Объясняем причину и варианты',
      text: 'Показываем, что именно требует внимания, и обсуждаем возможные решения.'
    },
    {
      title: 'Согласуем стоимость до начала работ',
      text: 'Ремонт начинается после того, как понятны объем, цена и порядок действий.'
    }
  ];

  return (
    <section className="section price-section flow-section" id="prices">
      <div className="container price-layout" data-reveal>
        <div className="price-copy">
          <p className="eyebrow">Почему стоимость указана «от»</p>
          <h2>Точная цена появляется после диагностики, а не после разборки без согласования</h2>
          <p>
            У автомобилей разные неисправности, комплектация и состояние узлов. Поэтому точная цена называется после
            диагностики. До начала работ мастер объясняет, что нужно сделать, какие есть варианты и сколько это будет стоить.
          </p>
          <a className="button button-primary" href="#lead">
            Получить предварительную оценку
          </a>
        </div>

        <div className="price-steps service-flow" aria-label="Как формируется стоимость">
          {steps.map((step, index) => (
            <article className="price-step" key={step.title}>
              <span>{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PriceLogic;
