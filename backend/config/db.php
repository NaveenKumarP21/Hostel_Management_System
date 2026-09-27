<?php
/**
 * Database connection.
 *
 * Real credentials live only in backend/config/db.local.php, which is
 * gitignored and must be uploaded directly to the server (never committed).
 * See backend/config/db.local.example.php for the template.
 */

$localConfig = __DIR__ . '/db.local.php';

if (file_exists($localConfig)) {
    require $localConfig;
} else {
    // Fallback for hosts that support environment variables.
    $DB_HOST = getenv('DB_HOST') ?: '';
    $DB_USER = getenv('DB_USER') ?: '';
    $DB_PASS = getenv('DB_PASS') ?: '';
    $DB_NAME = getenv('DB_NAME') ?: '';
}

if ($DB_HOST === '' || $DB_USER === '' || $DB_NAME === '') {
    http_response_code(500);
    die(json_encode([
        'success' => false,
        'message' => 'Database is not configured on this server. Create backend/config/db.local.php from db.local.example.php.'
    ]));
}

$conn = new mysqli($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);

if ($conn->connect_error) {
    http_response_code(500);
    die(json_encode([
        'success' => false,
        'message' => 'DB connection failed: ' . $conn->connect_error
    ]));
}

$conn->set_charset('utf8mb4');
