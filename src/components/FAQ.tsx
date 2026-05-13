import { faqItems } from '../data/faq';

function FAQ() {
  return (
    <section className="section faq-section" id="faq">
      <div className="container faq-layout" data-reveal>
        <div className="section-heading compact-heading">
          <p className="eyebrow">FAQ</p>
          <h2>Коротко о частых вопросах</h2>
          <p>Ответы без агрессивных обещаний: где нужна диагностика, так и говорим.</p>
        </div>

        <div className="faq-list">
          {faqItems.map((item, index) => (
            <details key={item.question} open={index === 0}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FAQ;
