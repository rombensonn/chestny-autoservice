function TrustBar() {
  const items = [
    { value: '01', title: 'Диагностика', label: 'смотрим симптомы и причину, а не меняем детали наугад' },
    { value: '02', title: 'Смета', label: 'объясняем варианты и согласуем стоимость до начала работ' },
    { value: '03', title: 'Эвакуация', label: 'помогаем, если машина не на ходу или сломалась в дороге' },
    { value: '04', title: 'Оплата', label: 'карта, наличные, СБП или безналичный расчет' }
  ];

  return (
    <section className="trustbar" aria-label="Почему клиенту проще принять решение">
      <div className="container trustbar-grid" data-reveal>
        {items.map((item) => (
          <article className="trust-item" key={item.value}>
            <span>{item.value}</span>
            <strong>{item.title}</strong>
            <span>{item.label}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

export default TrustBar;
