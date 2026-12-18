<?php
// Private client onboarding page.
// Opens only with a valid link: /onboarding/TOKEN (or onboarding.php?k=TOKEN) (tokens live in forms/onboarding-clients.php).
// Without a valid token it answers 404, so the page looks like it does not exist.

require __DIR__ . '/forms/onboarding-lib.php';

header('X-Robots-Tag: noindex, nofollow');
header('Cache-Control: private, no-store');
header('Referrer-Policy: no-referrer');

$token = isset($_GET['k']) ? $_GET['k'] : '';
$client = onboarding_client($token);

if ($client === null) {
    http_response_code(404);
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html><head><meta charset="utf-8"><meta name="robots" content="noindex">'
       . '<title>Page not found</title></head><body style="font-family:sans-serif;text-align:center;padding:60px">'
       . '<h1>Page not found</h1><p><a href="/">Go to admedica.net</a></p></body></html>';
    exit;
}

$config = [
    'endpoint'     => '/forms/onboarding.php',
    'endpointMode' => true,
    'brief'        => (isset($client['brief']) && $client['brief'] === 'short') ? 'short' : 'full',
    'client'       => isset($client['client']) ? (string) $client['client'] : '',
    'variant'      => isset($client['variant']) ? (string) $client['variant'] : 'general',
    'uploads'      => false,
    'token'        => $token,
];

$html = file_get_contents(__DIR__ . '/forms/onboarding-template.html');
$html = str_replace(
    ['{{CONFIG_JSON}}', '{{TOKEN}}'],
    [
        json_encode($config, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT),
        htmlspecialchars($token, ENT_QUOTES, 'UTF-8'),
    ],
    $html
);

header('Content-Type: text/html; charset=utf-8');
echo $html;
