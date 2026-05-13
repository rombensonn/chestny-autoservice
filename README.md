# Честный Автосервис — лендинг

Одностраничный лендинг для автосервиса с Vite, React, TypeScript и PHP endpoint для заявок. Проект рассчитан на обычный PHP-хостинг без внешней базы данных.

## Быстрый старт

```bash
npm install
npm run dev
```

Сборка frontend:

```bash
npm run build
```

После сборки загрузите содержимое `dist/` в корень сайта, а папки `api/`, `storage/` и `legal/` разместите рядом в корне хостинга. Файлы из `public/` Vite добавит в `dist/` автоматически.

## Публикация на GitHub Pages

В проект добавлен workflow `.github/workflows/deploy-pages.yml`. После публикации репозитория на GitHub:

1. Откройте `Settings -> Pages`.
2. В `Build and deployment` выберите `Source: GitHub Actions`.
3. Запустите workflow `Deploy static site to GitHub Pages` или сделайте push в `main`.

GitHub Pages публикует только статический frontend. PHP endpoint `/api/lead.php` на GitHub Pages не выполняется; для рабочей формы заявок нужен обычный PHP-хостинг.

## Настройка PHP

1. Скопируйте `api/config.example.php` в `api/config.php`.
2. Заполните email получателя заявок:

```php
'lead_email' => 'service@example.ru',
'from_email' => 'no-reply@example.ru',
```

3. Если нужен SMTP, установите PHPMailer через Composer в корень проекта или хостинга:

```bash
composer require phpmailer/phpmailer
```

И включите SMTP в `api/config.php`:

```php
'smtp' => [
    'enabled' => true,
    'host' => 'smtp.example.ru',
    'port' => 465,
    'username' => 'smtp-user',
    'password' => 'smtp-password',
    'secure' => 'ssl',
],
```

Если PHPMailer не установлен или SMTP выключен, endpoint попробует отправить письмо через стандартную функцию `mail()` и в любом случае сохранит заявку в `storage/leads.csv` и `storage/leads.jsonl`.

## Telegram

В `api/config.php` можно включить уведомления в Telegram:

```php
'telegram' => [
    'enabled' => true,
    'bot_token' => '123456:ABCDEF',
    'chat_id' => '-1001234567890',
],
```

Если токен или chat_id не заданы, Telegram-отправка тихо пропускается.

## Защита формы

`api/lead.php` поддерживает:

- JSON и FormData;
- CSRF-токен через `GET /api/lead.php?csrf=1`;
- honeypot-поле `website`;
- минимальное время заполнения формы;
- rate-limit по IP;
- валидацию имени, телефона, проблемы или услуги;
- обязательные отдельные согласия на обработку ПДн и ознакомление с политикой;
- очистку HTML/JS-инъекций;
- логирование ошибок в `storage/errors.log`.

Папка `storage/` закрыта через `.htaccess`. На Nginx нужно отдельно запретить веб-доступ к этой папке.

## Что заменить перед публикацией

Проверьте актуальность заполненных контактов в `src/data/site.ts` и `index.html`: город, адрес, телефоны, график работы и WhatsApp уже внесены по данным карточки. Замените оставшиеся плейсхолдеры в коде, SEO-файлах, legal-документах и конфиге:

- `[TELEGRAM]`
- `[EMAIL]`
- `[ИНН / ОГРН / РЕКВИЗИТЫ ОПЕРАТОРА ПДН]`
- `[ПОЛНОЕ НАИМЕНОВАНИЕ ОПЕРАТОРА]`
- `[ИНН]`
- `[ОГРН / ОГРНИП]`
- `[ЮРИДИЧЕСКИЙ АДРЕС]`
- `[EMAIL ДЛЯ ОБРАЩЕНИЙ ПО ПДН]`

Основные места:

- `src/data/site.ts`
- `index.html`
- `public/robots.txt`
- `public/sitemap.xml`
- `api/config.php`
- `legal/privacy.html`
- `legal/consent.html`
- `legal/cookies.html`

Для WhatsApp в `src/data/site.ts` лучше указывать номер в международном формате без плюса и пробелов, например `79990000000`. Для Telegram укажите username без `@`.

## SEO

В проекте уже есть:

- title и meta description;
- canonical;
- OpenGraph и Twitter Card;
- `robots.txt`;
- `sitemap.xml`;
- `favicon.svg`;
- `og-image.svg`;
- JSON-LD для AutoRepair / AutomotiveBusiness;
- LocalBusiness-данные с плейсхолдерами адреса и телефона;
- FAQPage-разметка;
- Service-разметка для диагностики, ремонта ДВС и эвакуатора.

Canonical, sitemap и og:image сейчас настроены на GitHub Pages:
`https://rombensonn.github.io/chestny-autoservice/`. Если переносите сайт на основной домен, замените этот URL на финальный.

## Юридические документы

Созданы страницы:

- `/legal/privacy.html`
- `/legal/consent.html`
- `/legal/cookies.html`

Тексты являются базовой заготовкой под РФ. Перед запуском заполните реквизиты оператора и проверьте документы с юристом, особенно если подключаете аналитику, коллтрекинг или дополнительные каналы передачи данных.

## Размещение на хостинге

1. Выполните `npm run build`.
2. Загрузите содержимое `dist/` в корень сайта.
3. Загрузите `api/`, `legal/`, `storage/` рядом с `index.html`.
4. Создайте `api/config.php` на основе `api/config.example.php`.
5. Проверьте права на `storage/`: PHP должен иметь возможность писать в папку.
6. Откройте сайт и отправьте тестовую заявку.

## Важные ограничения

На сайте не указаны выдуманные телефон, адрес, город или режим работы. Все отсутствующие данные оставлены плейсхолдерами. Все цены указаны как «от», а гарантийные условия сформулированы аккуратно: они зависят от вида работ и используемых запчастей.
