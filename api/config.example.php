<?php

declare(strict_types=1);

return [
    'site_name' => 'Честный Автосервис',
    'lead_email' => '[EMAIL]',
    'from_email' => 'no-reply@[АДРЕС САЙТА]',
    'from_name' => 'Честный Автосервис',
    'timezone' => 'Europe/Moscow',

    'smtp' => [
        'enabled' => false,
        'host' => 'smtp.example.ru',
        'port' => 465,
        'username' => '',
        'password' => '',
        'secure' => 'ssl',
    ],

    'telegram' => [
        'enabled' => false,
        'bot_token' => 'TELEGRAM_BOT_TOKEN',
        'chat_id' => 'TELEGRAM_CHAT_ID',
    ],

    'rate_limit' => [
        'window_seconds' => 900,
        'max_requests' => 5,
    ],

    'min_form_seconds' => 3,
];
