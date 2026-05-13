import { FormEvent, useEffect, useMemo, useState } from 'react';
import { serviceOptions } from '../data/services';
import { contactLinks } from '../data/site';

type FormState = {
  name: string;
  phone: string;
  car: string;
  problem: string;
  service: string;
  urgency: string;
  contactMethod: string;
  comment: string;
  consentPersonalData: boolean;
  consentPrivacyPolicy: boolean;
  website: string;
};

type SubmitState = 'idle' | 'sending' | 'success' | 'error';

const initialForm: FormState = {
  name: '',
  phone: '',
  car: '',
  problem: '',
  service: '',
  urgency: 'сегодня',
  contactMethod: 'звонок',
  comment: '',
  consentPersonalData: false,
  consentPrivacyPolicy: false,
  website: ''
};

function LeadForm() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [csrfToken, setCsrfToken] = useState('');
  const [status, setStatus] = useState<SubmitState>('idle');
  const [message, setMessage] = useState('');

  const utm = useMemo(() => {
    if (typeof window === 'undefined') {
      return {};
    }

    const params = new URLSearchParams(window.location.search);
    return {
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
      utm_content: params.get('utm_content') || '',
      utm_term: params.get('utm_term') || ''
    };
  }, []);

  useEffect(() => {
    setStartedAt(Date.now());
    fetch('/api/lead.php?csrf=1', { credentials: 'same-origin' })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { csrfToken?: string }) => {
        if (data.csrfToken) {
          setCsrfToken(data.csrfToken);
        }
      })
      .catch(() => {
        setCsrfToken('');
      });
  }, []);

  const updateField = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const validate = () => {
    if (form.name.trim().length < 2) {
      return 'Укажите имя минимум из 2 символов.';
    }
    if (!form.phone.trim()) {
      return 'Укажите телефон для связи.';
    }
    if (!form.problem.trim() && !form.service.trim()) {
      return 'Опишите проблему или выберите услугу.';
    }
    if (!form.consentPersonalData || !form.consentPrivacyPolicy) {
      return 'Чтобы отправить заявку, нужны оба согласия по персональным данным.';
    }
    return '';
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationError = validate();

    if (validationError) {
      setStatus('error');
      setMessage(validationError);
      return;
    }

    setStatus('sending');
    setMessage('');

    try {
      const payload = {
        ...form,
        ...utm,
        pageUrl: window.location.href,
        formStartedAt: String(startedAt),
        csrfToken
      };

      const response = await fetch('/api/lead.php', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = (await response.json().catch(() => ({}))) as { message?: string; errors?: string[]; csrfToken?: string };

      if (!response.ok) {
        throw new Error(result.errors?.[0] || result.message || 'Не удалось отправить заявку.');
      }

      setStatus('success');
      setMessage(result.message || 'Заявка отправлена. Мы свяжемся с вами в ближайшее время.');
      if (result.csrfToken) {
        setCsrfToken(result.csrfToken);
      }
      setForm(initialForm);
      setStartedAt(Date.now());
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Не удалось отправить заявку. Попробуйте позвонить.');
    }
  };

  return (
    <section className="section lead-section" id="lead">
      <div className="container lead-layout" data-reveal>
        <div className="lead-copy">
          <p className="eyebrow">Заявка в сервис</p>
          <h2>Опишите проблему — подскажем, с чего начать</h2>
          <p>
            Чем точнее вы опишете симптомы, тем быстрее мастер поймет, с какой диагностики начать. Если машина не на ходу,
            выберите срочность «нужна эвакуация».
          </p>
          <div className="lead-note">
            <strong>Без лишних данных</strong>
            <span>Форма собирает только информацию для обратной связи и оценки задачи.</span>
          </div>
        </div>

        <form className={`lead-form ${status === 'success' ? 'is-success' : ''}`} onSubmit={handleSubmit} noValidate>
          <div className="form-head">
            <span>Service desk</span>
            <strong>Ответим по заявке и подскажем первый шаг</strong>
          </div>

          <div className="form-grid">
            <label>
              Имя
              <input
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                minLength={2}
                required
              />
            </label>

            <label>
              Телефон
              <input
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                value={form.phone}
                onChange={(event) => updateField('phone', event.target.value)}
                required
              />
            </label>

            <label>
              Марка и модель автомобиля
              <input
                name="car"
                autoComplete="off"
                value={form.car}
                onChange={(event) => updateField('car', event.target.value)}
                placeholder="Например: Toyota RAV4"
              />
            </label>

            <label>
              Выбор услуги
              <select name="service" value={form.service} onChange={(event) => updateField('service', event.target.value)}>
                <option value="">Выберите услугу</option>
                {serviceOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Срочность
              <select name="urgency" value={form.urgency} onChange={(event) => updateField('urgency', event.target.value)}>
                <option value="сегодня">Сегодня</option>
                <option value="завтра">Завтра</option>
                <option value="планово">Планово</option>
                <option value="нужна эвакуация">Нужна эвакуация</option>
              </select>
            </label>

            <label>
              Удобный способ связи
              <select
                name="contactMethod"
                value={form.contactMethod}
                onChange={(event) => updateField('contactMethod', event.target.value)}
              >
                <option value="звонок">Звонок</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Telegram">Telegram</option>
              </select>
            </label>
          </div>

          <label>
            Что случилось
            <textarea
              name="problem"
              value={form.problem}
              onChange={(event) => updateField('problem', event.target.value)}
              rows={4}
              placeholder="Например: не заводится, горит Check Engine, ушел антифриз, нужна эвакуация"
            />
          </label>

          <label>
            Комментарий
            <textarea
              name="comment"
              value={form.comment}
              onChange={(event) => updateField('comment', event.target.value)}
              rows={3}
              placeholder="Удобное время звонка, адрес эвакуации, дополнительные симптомы"
            />
          </label>

          <label className="honeypot" aria-hidden="true">
            Сайт
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(event) => updateField('website', event.target.value)}
            />
          </label>

          <div className="consent-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="consentPersonalData"
                checked={form.consentPersonalData}
                onChange={(event) => updateField('consentPersonalData', event.target.checked)}
                required
              />
              <span>
                Даю согласие на обработку персональных данных.{' '}
                <a href="/legal/consent.html" target="_blank" rel="noreferrer">
                  Открыть согласие
                </a>
              </span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="consentPrivacyPolicy"
                checked={form.consentPrivacyPolicy}
                onChange={(event) => updateField('consentPrivacyPolicy', event.target.checked)}
                required
              />
              <span>
                Подтверждаю, что ознакомлен(а) с Политикой обработки персональных данных.{' '}
                <a href="/legal/privacy.html" target="_blank" rel="noreferrer">
                  Открыть политику
                </a>
              </span>
            </label>
          </div>

          {message ? (
            <div className={`form-message ${status === 'success' ? 'form-message-success' : 'form-message-error'}`} role="status">
              <p>{message}</p>
              {status === 'success' ? (
                <div className="form-success-actions">
                  <a href={contactLinks.phone}>Позвонить</a>
                  <a href={contactLinks.whatsapp} target="_blank" rel="noreferrer">
                    Написать в WhatsApp
                  </a>
                </div>
              ) : null}
            </div>
          ) : null}

          <button className="button button-primary form-submit" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Отправляем...' : 'Уточнить стоимость ремонта'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default LeadForm;
