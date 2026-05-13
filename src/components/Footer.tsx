import { site } from '../data/site';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <a className="footer-brand" href="#top">
            {site.name}
          </a>
          <p>Ремонт без сюрпризов по цене: сначала диагностика и согласование работ, потом ремонт.</p>
        </div>

        <nav aria-label="Юридические документы">
          <a href="/legal/privacy.html">Политика обработки персональных данных</a>
          <a href="/legal/consent.html">Согласие на обработку персональных данных</a>
          <a href="/legal/cookies.html">Cookie</a>
        </nav>

        <p className="footer-note">
          Информация на сайте не является публичной офертой. Точная стоимость работ определяется после диагностики и
          согласования объема работ. Реквизиты оператора ПДн: {site.operatorRequisites}.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
