<?php
// Shared helper for the private onboarding page and its form handler.

function onboarding_client($token)
{
    if (!is_string($token) || !preg_match('/^[A-Za-z0-9]{8,64}$/', $token)) {
        return null;
    }
    $clients = require __DIR__ . '/onboarding-clients.php';
    if (!isset($clients[$token])) {
        return null;
    }
    $c = $clients[$token];
    if (isset($c['active']) && !$c['active']) {
        return null;
    }
    return $c;
}
