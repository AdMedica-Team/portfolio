<?php
// Job application handler for careers.html ("Apply Now" / "Send us your CV").
// Emails the applicant's details - and their CV as an attachment, if they
// uploaded one - to the address set in smtp-config.php, via SMTP (PHPMailer),
// the same way forms/contact.php does.

require __DIR__ . '/PHPMailer/src/Exception.php';
require __DIR__ . '/PHPMailer/src/PHPMailer.php';
require __DIR__ . '/PHPMailer/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as PHPMailerException;

header('Content-Type: text/plain; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(403);
    echo 'Invalid request method.';
    exit;
}

// Spam trap: real visitors never see or fill this field.
if (!empty($_POST['website'])) {
    echo 'OK';
    exit;
}

$config = require __DIR__ . '/smtp-config.php';

const CV_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
// Any file type is accepted for the CV, except programs/scripts: they can
// carry malware, and mail providers (e.g. Gmail) refuse them as attachments
// anyway, which would make the whole application bounce.
const CV_BLOCKED = ['exe', 'msi', 'bat', 'cmd', 'com', 'scr', 'pif', 'cpl', 'vbs', 'vbe', 'js', 'jse',
    'wsf', 'wsh', 'ps1', 'psm1', 'sh', 'jar', 'app', 'dmg', 'pkg', 'apk', 'reg', 'hta', 'lnk', 'php', 'phtml', 'dll'];
$field = function ($key, $max = 200) {
    $value = isset($_POST[$key]) ? trim((string) $_POST[$key]) : '';
    return mb_substr($value, 0, $max);
};

$name     = $field('name', 120);
$email    = $field('email', 160);
$phone    = $field('phone', 40);
$position = $field('position', 120);
$message  = $field('message', 5000);

if ($name === '' || $email === '') {
    http_response_code(400);
    echo 'Please enter your name and email address.';
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo 'The email address you entered is not valid. Please check and try again.';
    exit;
}

// Optional CV upload - checked for size, extension and real file type.
$cv = null;
if (isset($_FILES['cv']) && $_FILES['cv']['error'] !== UPLOAD_ERR_NO_FILE) {
    $upload = $_FILES['cv'];
    if ($upload['error'] === UPLOAD_ERR_INI_SIZE || $upload['error'] === UPLOAD_ERR_FORM_SIZE || $upload['size'] > CV_MAX_BYTES) {
        http_response_code(400);
        echo 'Your CV is too large - please upload a file of 5 MB or less.';
        exit;
    }
    if ($upload['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($upload['tmp_name'])) {
        http_response_code(400);
        echo 'Your CV could not be uploaded. Please try again.';
        exit;
    }
    $ext = strtolower(pathinfo($upload['name'], PATHINFO_EXTENSION));
    if (in_array($ext, CV_BLOCKED, true)) {
        http_response_code(400);
        echo 'This file type can\'t be sent by email. Please upload your CV as a document, image or PDF.';
        exit;
    }
    $ext = preg_replace('/[^a-z0-9]+/', '', $ext);
    // keep a safe, readable file name for the attachment
    $base = preg_replace('/[^A-Za-z0-9_\-]+/', '-', pathinfo($upload['name'], PATHINFO_FILENAME));
    $base = trim($base, '-') !== '' ? trim($base, '-') : 'CV';
    $cv = ['path' => $upload['tmp_name'], 'name' => mb_substr($base, 0, 60) . ($ext !== '' ? '.' . $ext : '')];
}

if ($cv === null && $message === '') {
    http_response_code(400);
    echo 'Please attach your CV or write us a message.';
    exit;
}

$role = $position !== '' ? $position : 'General application';
$subject = 'Job application: ' . $role . ' - ' . $name;

$body  = "New job application from the AdMedica website (Careers page):\n\n";
$body .= "Position: " . $role . "\n";
$body .= "Name: " . $name . "\n";
$body .= "Email: " . $email . "\n";
$body .= "Phone: " . ($phone !== '' ? $phone : '-') . "\n";
$body .= "CV: " . ($cv ? 'attached (' . $cv['name'] . ')' : 'not attached') . "\n\n";
$body .= "Message:\n" . ($message !== '' ? $message : '-') . "\n";

$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host = $config['host'];
    $mail->Port = $config['port'];
    $mail->SMTPAuth = true;
    $mail->Username = $config['username'];
    $mail->Password = $config['password'];
    $mail->SMTPSecure = $config['encryption']; // 'tls' or 'ssl'
    $mail->CharSet = 'UTF-8';

    $mail->setFrom($config['from_email'], $config['from_name']);
    $mail->addAddress(isset($config['careers_to_email']) ? $config['careers_to_email'] : $config['to_email']);
    $mail->addReplyTo($email, $name);

    $mail->Subject = $subject;
    $mail->Body = $body;
    $mail->isHTML(false);
    if ($cv) {
        $mail->addAttachment($cv['path'], $cv['name']);
    }

    $mail->send();
    echo 'OK';
} catch (PHPMailerException $e) {
    http_response_code(500);
    echo 'Sorry, something went wrong while sending your application. Please try again later or email us directly at ' . $config['to_email'] . '.';
    error_log('Careers form mail error: ' . $mail->ErrorInfo);
}
