<?php
// Contact form handler for AdMedica website
// Sends submissions from contact.html to the address set in smtp-config.php,
// via SMTP (through PHPMailer) instead of PHP's built-in mail().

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

$config = require __DIR__ . '/smtp-config.php';

$name = isset($_POST['name']) ? trim($_POST['name']) : '';
$email = isset($_POST['email']) ? trim($_POST['email']) : '';
$phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
$location = isset($_POST['location']) ? trim($_POST['location']) : '';
$message = isset($_POST['message']) ? trim($_POST['message']) : '';

if (empty($name) || empty($email) || empty($message)) {
    http_response_code(400);
    echo 'Please fill in the required fields (name, email, message) and try again.';
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo 'The email address you entered is not valid. Please check and try again.';
    exit;
}

$subject = 'New Contact Form Submission from ' . $name;

$body = "You have a new message from the AdMedica website contact form:\n\n";
$body .= "Name: " . $name . "\n";
$body .= "Email: " . $email . "\n";
$body .= "Phone: " . ($phone !== '' ? $phone : '-') . "\n";
$body .= "Location: " . ($location !== '' ? $location : '-') . "\n";
$body .= "Message:\n" . $message . "\n";

$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host = $config['host'];
    $mail->Port = $config['port'];
    $mail->SMTPAuth = true;
    $mail->Username = $config['username'];
    $mail->Password = $config['password'];
    $mail->SMTPSecure = $config['encryption']; // 'tls' or 'ssl'

    $mail->setFrom($config['from_email'], $config['from_name']);
    $mail->addAddress($config['to_email']);
    $mail->addReplyTo($email, $name);

    $mail->Subject = $subject;
    $mail->Body = $body;
    $mail->isHTML(false);

    $mail->send();
    echo 'OK';
} catch (PHPMailerException $e) {
    http_response_code(500);
    echo 'Sorry, something went wrong while sending your message. Please try again later or email us directly at ' . $config['to_email'] . '.';
    error_log('Contact form mail error: ' . $mail->ErrorInfo);
}
