<?php

declare(strict_types=1);

$configPath = __DIR__ . '/config.php';
$config = file_exists($configPath) ? require $configPath : require __DIR__ . '/config.example.php';

date_default_timezone_set((string)($config['timezone'] ?? 'Europe/Moscow'));

$secureCookie = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $secureCookie,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Cache-Control: no-store, max-age=0');

$storageDir = realpath(__DIR__ . '/../storage') ?: __DIR__ . '/../storage';

if (!is_dir($storageDir)) {
    mkdir($storageDir, 0750, true);
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['csrf'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    json_response(200, [
        'success' => true,
        'csrfToken' => $_SESSION['csrf_token'],
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(405, [
        'success' => false,
        'message' => 'Метод не поддерживается.',
    ]);
}

$input = parse_request_input();
$ip = get_client_ip();

try {
    apply_rate_limit($storageDir, $ip, $config);

    $csrf = clean_string($input['csrfToken'] ?? '', 128);
    if (empty($_SESSION['csrf_token']) || !hash_equals((string)$_SESSION['csrf_token'], $csrf)) {
        json_response(403, [
            'success' => false,
            'message' => 'Сессия формы устарела. Обновите страницу и попробуйте снова.',
        ]);
    }

    $honeypot = clean_string($input['website'] ?? '', 120);
    if ($honeypot !== '') {
        json_response(200, [
            'success' => true,
            'message' => 'Заявка отправлена. Мы свяжемся с вами в ближайшее время.',
        ]);
    }

    assert_human_timing($input['formStartedAt'] ?? '', (int)($config['min_form_seconds'] ?? 3));

    $lead = normalize_lead($input, $ip);
    $errors = validate_lead($lead);

    if ($errors !== []) {
        json_response(422, [
            'success' => false,
            'message' => 'Проверьте поля формы.',
            'errors' => $errors,
        ]);
    }

    save_lead($storageDir, $lead);

    $deliveryErrors = [];

    try {
        send_lead_email($lead, $config);
    } catch (Throwable $exception) {
        $deliveryErrors[] = 'email: ' . $exception->getMessage();
    }

    try {
        send_telegram_message($lead, $config);
    } catch (Throwable $exception) {
        $deliveryErrors[] = 'telegram: ' . $exception->getMessage();
    }

    if ($deliveryErrors !== []) {
        write_log($storageDir, implode('; ', $deliveryErrors));
    }

    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

    json_response(200, [
        'success' => true,
        'message' => 'Заявка отправлена. Мы свяжемся с вами в ближайшее время.',
        'csrfToken' => $_SESSION['csrf_token'],
    ]);
} catch (Throwable $exception) {
    write_log($storageDir, $exception->getMessage());
    json_response(500, [
        'success' => false,
        'message' => 'Не удалось отправить заявку. Попробуйте позвонить или написать в мессенджер.',
    ]);
}

function parse_request_input(): array
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';

    if (stripos($contentType, 'application/json') !== false) {
        $raw = file_get_contents('php://input') ?: '';
        $decoded = json_decode($raw, true);
        return is_array($decoded) ? $decoded : [];
    }

    return $_POST;
}

function normalize_lead(array $input, string $ip): array
{
    return [
        'created_at' => date('c'),
        'ip_hash' => hash('sha256', $ip),
        'user_agent' => clean_string($_SERVER['HTTP_USER_AGENT'] ?? '', 500),
        'name' => clean_string($input['name'] ?? '', 120),
        'phone' => normalize_phone((string)($input['phone'] ?? '')),
        'car' => clean_string($input['car'] ?? '', 160),
        'problem' => clean_string($input['problem'] ?? '', 1800),
        'service' => clean_string($input['service'] ?? '', 220),
        'urgency' => clean_string($input['urgency'] ?? '', 80),
        'contactMethod' => clean_string($input['contactMethod'] ?? '', 80),
        'comment' => clean_string($input['comment'] ?? '', 1800),
        'consentPersonalData' => bool_value($input['consentPersonalData'] ?? false),
        'consentPrivacyPolicy' => bool_value($input['consentPrivacyPolicy'] ?? false),
        'pageUrl' => clean_url($input['pageUrl'] ?? ''),
        'utm_source' => clean_string($input['utm_source'] ?? '', 120),
        'utm_medium' => clean_string($input['utm_medium'] ?? '', 120),
        'utm_campaign' => clean_string($input['utm_campaign'] ?? '', 160),
        'utm_content' => clean_string($input['utm_content'] ?? '', 160),
        'utm_term' => clean_string($input['utm_term'] ?? '', 160),
    ];
}

function validate_lead(array $lead): array
{
    $errors = [];

    if (mb_strlen($lead['name']) < 2) {
        $errors[] = 'Укажите имя минимум из 2 символов.';
    }

    $phoneDigits = preg_replace('/\D+/', '', $lead['phone']);
    if ($phoneDigits === null || strlen($phoneDigits) < 6) {
        $errors[] = 'Укажите корректный телефон.';
    }

    if ($lead['problem'] === '' && $lead['service'] === '') {
        $errors[] = 'Опишите проблему или выберите услугу.';
    }

    if (!$lead['consentPersonalData'] || !$lead['consentPrivacyPolicy']) {
        $errors[] = 'Нужны оба согласия по персональным данным.';
    }

    return $errors;
}

function clean_string(mixed $value, int $maxLength): string
{
    if (!is_scalar($value)) {
        return '';
    }

    $text = trim((string)$value);
    $text = strip_tags($text);
    $text = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', ' ', $text) ?? '';
    $text = preg_replace('/[ \t]+/u', ' ', $text) ?? '';

    if (mb_strlen($text) > $maxLength) {
        $text = mb_substr($text, 0, $maxLength);
    }

    return $text;
}

function clean_url(mixed $value): string
{
    $url = clean_string($value, 500);
    if ($url === '') {
        return '';
    }

    return filter_var($url, FILTER_SANITIZE_URL) ?: '';
}

function normalize_phone(string $phone): string
{
    $phone = trim($phone);
    $phone = preg_replace('/[^\d+]+/', '', $phone) ?? '';
    $phone = preg_replace('/(?!^)\+/', '', $phone) ?? '';
    return mb_substr($phone, 0, 32);
}

function bool_value(mixed $value): bool
{
    return $value === true || $value === 1 || $value === '1' || $value === 'true' || $value === 'on' || $value === 'yes';
}

function assert_human_timing(mixed $startedAt, int $minSeconds): void
{
    $started = (int)$startedAt;

    if ($started <= 0) {
        json_response(422, [
            'success' => false,
            'message' => 'Форма отправлена слишком быстро. Попробуйте еще раз.',
        ]);
    }

    $startedSeconds = $started > 2000000000 ? (int)floor($started / 1000) : $started;
    $elapsed = time() - $startedSeconds;

    if ($elapsed < $minSeconds || $elapsed > 86400) {
        json_response(422, [
            'success' => false,
            'message' => 'Форма отправлена слишком быстро. Попробуйте еще раз.',
        ]);
    }
}

function apply_rate_limit(string $storageDir, string $ip, array $config): void
{
    $settings = $config['rate_limit'] ?? [];
    $window = max(60, (int)($settings['window_seconds'] ?? 900));
    $maxRequests = max(1, (int)($settings['max_requests'] ?? 5));
    $key = hash('sha256', $ip);
    $file = $storageDir . '/rate_limits.json';
    $now = time();

    $handle = fopen($file, 'c+');
    if (!$handle) {
        return;
    }

    flock($handle, LOCK_EX);
    $contents = stream_get_contents($handle) ?: '{}';
    $data = json_decode($contents, true);
    $data = is_array($data) ? $data : [];

    foreach ($data as $hash => $timestamps) {
        if (!is_array($timestamps)) {
            unset($data[$hash]);
            continue;
        }
        $data[$hash] = array_values(array_filter($timestamps, static fn ($timestamp) => is_int($timestamp) && $timestamp >= $now - $window));
        if ($data[$hash] === []) {
            unset($data[$hash]);
        }
    }

    $attempts = $data[$key] ?? [];
    if (count($attempts) >= $maxRequests) {
        flock($handle, LOCK_UN);
        fclose($handle);
        json_response(429, [
            'success' => false,
            'message' => 'Слишком много заявок с этого IP. Попробуйте позже или позвоните.',
        ]);
    }

    $attempts[] = $now;
    $data[$key] = $attempts;

    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
}

function save_lead(string $storageDir, array $lead): void
{
    $csvPath = $storageDir . '/leads.csv';
    $jsonPath = $storageDir . '/leads.jsonl';
    $headers = array_keys($lead);
    $isNewCsv = !file_exists($csvPath) || filesize($csvPath) === 0;

    $handle = fopen($csvPath, 'ab');
    if (!$handle) {
        throw new RuntimeException('Не удалось открыть файл лидов.');
    }

    flock($handle, LOCK_EX);
    if ($isNewCsv) {
        fputcsv($handle, $headers, ';');
    }
    fputcsv($handle, array_map(static fn ($value) => is_bool($value) ? ($value ? '1' : '0') : (string)$value, $lead), ';');
    fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);

    file_put_contents($jsonPath, json_encode($lead, JSON_UNESCAPED_UNICODE) . PHP_EOL, FILE_APPEND | LOCK_EX);
}

function send_lead_email(array $lead, array $config): void
{
    $leadEmail = (string)($config['lead_email'] ?? '');
    if ($leadEmail === '' || str_contains($leadEmail, '[') || !filter_var($leadEmail, FILTER_VALIDATE_EMAIL)) {
        return;
    }

    $subject = 'Новая заявка с сайта Честный Автосервис';
    $body = build_lead_text($lead);
    $fromEmail = (string)($config['from_email'] ?? $leadEmail);
    $fromName = (string)($config['from_name'] ?? 'Честный Автосервис');
    $smtp = $config['smtp'] ?? [];

    if ($fromEmail === '' || str_contains($fromEmail, '[') || !filter_var($fromEmail, FILTER_VALIDATE_EMAIL)) {
        $fromEmail = $leadEmail;
    }

    $autoload = __DIR__ . '/../vendor/autoload.php';
    if (!empty($smtp['enabled']) && file_exists($autoload)) {
        require_once $autoload;
    }

    if (!empty($smtp['enabled']) && class_exists('\PHPMailer\PHPMailer\PHPMailer')) {
        $mailer = new \PHPMailer\PHPMailer\PHPMailer(true);
        $mailer->CharSet = 'UTF-8';
        $mailer->isSMTP();
        $mailer->Host = (string)($smtp['host'] ?? '');
        $mailer->Port = (int)($smtp['port'] ?? 465);
        $mailer->SMTPAuth = !empty($smtp['username']);
        $mailer->Username = (string)($smtp['username'] ?? '');
        $mailer->Password = (string)($smtp['password'] ?? '');

        $secure = (string)($smtp['secure'] ?? 'ssl');
        if ($secure === 'tls') {
            $mailer->SMTPSecure = \PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
        } elseif ($secure === 'ssl') {
            $mailer->SMTPSecure = \PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS;
        }

        $mailer->setFrom($fromEmail, $fromName);
        $mailer->addAddress($leadEmail);
        $mailer->Subject = $subject;
        $mailer->Body = $body;
        $mailer->send();
        return;
    }

    $headers = [
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'From: ' . mime_header($fromName) . ' <' . $fromEmail . '>',
        'Reply-To: ' . $fromEmail,
    ];

    $sent = mail($leadEmail, mime_header($subject), $body, implode("\r\n", $headers));
    if (!$sent) {
        throw new RuntimeException('mail() вернул ошибку отправки.');
    }
}

function send_telegram_message(array $lead, array $config): void
{
    $telegram = $config['telegram'] ?? [];
    if (empty($telegram['enabled'])) {
        return;
    }

    $token = (string)($telegram['bot_token'] ?? '');
    $chatId = (string)($telegram['chat_id'] ?? '');

    if ($token === '' || $chatId === '' || str_contains($token, 'TELEGRAM_') || str_contains($chatId, 'TELEGRAM_')) {
        return;
    }

    $url = 'https://api.telegram.org/bot' . $token . '/sendMessage';
    $payload = http_build_query([
        'chat_id' => $chatId,
        'text' => build_lead_text($lead),
        'parse_mode' => 'HTML',
        'disable_web_page_preview' => '1',
    ]);

    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => $payload,
            'timeout' => 8,
        ],
    ]);

    $response = file_get_contents($url, false, $context);
    if ($response === false) {
        throw new RuntimeException('Telegram API недоступен.');
    }
}

function build_lead_text(array $lead): string
{
    $lines = [
        'Новая заявка с сайта',
        'Дата: ' . $lead['created_at'],
        'Имя: ' . $lead['name'],
        'Телефон: ' . $lead['phone'],
        'Авто: ' . ($lead['car'] ?: 'не указано'),
        'Услуга: ' . ($lead['service'] ?: 'не выбрана'),
        'Срочность: ' . ($lead['urgency'] ?: 'не указана'),
        'Способ связи: ' . ($lead['contactMethod'] ?: 'не указан'),
        'Проблема: ' . ($lead['problem'] ?: 'не описана'),
        'Комментарий: ' . ($lead['comment'] ?: 'нет'),
        'Страница: ' . ($lead['pageUrl'] ?: 'не указана'),
        'UTM: ' . implode(' / ', array_filter([
            $lead['utm_source'],
            $lead['utm_medium'],
            $lead['utm_campaign'],
            $lead['utm_content'],
            $lead['utm_term'],
        ])),
    ];

    return implode("\n", array_map(static fn ($line) => htmlspecialchars((string)$line, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'), $lines));
}

function mime_header(string $value): string
{
    return mb_encode_mimeheader($value, 'UTF-8', 'B', "\r\n");
}

function get_client_ip(): string
{
    return $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
}

function write_log(string $storageDir, string $message): void
{
    $line = sprintf("[%s] %s\n", date('c'), $message);
    file_put_contents($storageDir . '/errors.log', $line, FILE_APPEND | LOCK_EX);
}

function json_response(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
