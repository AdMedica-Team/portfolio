<?php
// Form handler for the private onboarding page (onboarding.php?k=TOKEN).
// Checks the client's token again, then emails the summary via SMTP (PHPMailer),
// using the same mailbox settings as the contact form (smtp-config.php).

require __DIR__ . '/PHPMailer/src/Exception.php';
require __DIR__ . '/PHPMailer/src/PHPMailer.php';
require __DIR__ . '/PHPMailer/src/SMTP.php';
require __DIR__ . '/onboarding-lib.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as PHPMailerException;

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex, nofollow');

function reply($code, $msg)
{
    http_response_code($code);
    echo json_encode(['ok' => $code === 200, 'message' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    reply(405, 'Invalid request method.');
}

$client = onboarding_client(isset($_POST['k']) ? $_POST['k'] : '');
if ($client === null) {
    reply(403, 'This onboarding link is not valid.');
}

// Honeypot: real people never fill this hidden field.
if (!empty($_POST['_gotcha'])) {
    reply(200, 'OK');
}

$summary = isset($_POST['Summary']) ? trim($_POST['Summary']) : '';
if ($summary === '' || strlen($summary) > 50000) {
    reply(400, 'The form is empty. Please fill it in and try again.');
}

// PHP turns spaces in field names into underscores: "Brand name" -> "Brand_name".
$brand = isset($_POST['Brand_name']) ? trim($_POST['Brand_name']) : '';
$email = '';
foreach (['Email', 'Your_email'] as $k) {
    if (!empty($_POST[$k])) { $email = trim($_POST[$k]); break; }
}
$name = '';
foreach (['Main_contact:_name', 'Your_name'] as $k) {
    if (!empty($_POST[$k])) { $name = trim($_POST[$k]); break; }
}

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    reply(400, 'Please enter a valid email address.');
}

$clientLabel = isset($client['client']) ? $client['client'] : '';
$subjectName = $brand !== '' ? $brand : ($clientLabel !== '' ? $clientLabel : 'new client');
$subject = 'Onboarding form: ' . preg_replace('/[\r\n]+/', ' ', $subjectName);

$body  = "A client submitted the AdMedica onboarding form.\n";
if ($clientLabel !== '') {
    $body .= "Link: " . $clientLabel . "\n";
}
$body .= "Submitted: " . gmdate('Y-m-d H:i') . " UTC\n\n";
$body .= "The full answers are in the attached PDF.\n\n";
$body .= $summary . "\n";

// PDF of all the answers, attached to the email.
// 1st choice: the PDF the client's browser made of the page itself (looks exactly like the form).
// Fallback: a simpler PDF built here with TCPDF. If both fail, the email still goes out as text.
$pdfData = null;
$slug = trim(preg_replace('/[^A-Za-z0-9]+/', '-', $subjectName), '-');
$pdfName = 'Onboarding-' . ($slug !== '' ? $slug . '-' . gmdate('Y-m-d') : gmdate('Y-m-d-Hi')) . '.pdf';
if (isset($_FILES['pdf']) && $_FILES['pdf']['error'] === UPLOAD_ERR_OK
    && $_FILES['pdf']['size'] > 0 && $_FILES['pdf']['size'] < 8 * 1024 * 1024
    && is_uploaded_file($_FILES['pdf']['tmp_name'])) {
    $data = file_get_contents($_FILES['pdf']['tmp_name']);
    if ($data !== false && strncmp($data, '%PDF-', 5) === 0) {
        $pdfData = $data;
    }
}
if ($pdfData === null) {
    try {
        require_once __DIR__ . '/onboarding-pdf.php';
        $pdfData = onboarding_pdf($summary, $subjectName);
    } catch (\Throwable $t) {
        error_log('Onboarding PDF error: ' . $t->getMessage());
        $pdfData = null;
    }
}

// Local testing only: when the ONBOARDING_DRY_RUN environment variable points to a file,
// the email is written there (and the PDF next to it) instead of being sent.
// It is never set on the live server.
$dryRun = getenv('ONBOARDING_DRY_RUN');
if ($dryRun) {
    if ($pdfData !== null) { file_put_contents(dirname($dryRun) . '/' . $pdfName, $pdfData); }
    file_put_contents($dryRun, "Subject: $subject\nReply-To: $name <$email>\nAttachment: " . ($pdfData !== null ? $pdfName : 'none') . "\n\n$body\n=====\n", FILE_APPEND);
    reply(200, 'OK');
}

$config = require __DIR__ . '/smtp-config.php';
$to =!empty($config['onboarding_to_email']) ? $config['onboarding_to_email'] : $config['to_email'];

$mail = new PHPMailer(true);
try {
    $mail->CharSet = 'UTF-8';
    $mail->isSMTP();
    $mail->Host = $config['host'];
    $mail->Port = $config['port'];
    $mail->SMTPAuth = true;
    $mail->Username = $config['username'];
    $mail->Password = $config['password'];
    $mail->SMTPSecure = $config['encryption'];

    $mail->setFrom($config['from_email'], $config['from_name']);
    $mail->addAddress($to);
    $mail->addReplyTo($email, $name);

    $mail->Subject = $subject;
    $mail->Body = $body;
    $mail->isHTML(false);
    if ($pdfData !== null) {
        $mail->addStringAttachment($pdfData, $pdfName, PHPMailer::ENCODING_BASE64, 'application/pdf');
    }

    $mail->send();
    reply(200, 'OK');
} catch (PHPMailerException $e) {
    error_log('Onboarding form mail error: ' . $mail->ErrorInfo);
    reply(500, 'Your answers could not be sent.');
}
