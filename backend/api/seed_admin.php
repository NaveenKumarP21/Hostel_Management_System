<?php
/**
 * One-time / occasional admin password setup script.
 *
 * Protected by SETUP_KEY (defined in backend/config/db.local.php) so it
 * cannot be used by anyone who stumbles on the URL. Pass the key, and the
 * new admin email/password, as POST JSON:
 *   { "setup_key": "...", "email": "admin@example.com", "password": "..." }
 */

require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../config/db.php';

$d = json_decode(file_get_contents('php://input'), true) ?: [];

if (!isset($SETUP_KEY) || $SETUP_KEY === '' || $SETUP_KEY === 'change-this-setup-key-before-deploying') {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Setup key is not configured on this server']);
    exit;
}

$providedKey = $d['setup_key'] ?? '';
if (!hash_equals($SETUP_KEY, (string)$providedKey)) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Invalid setup key']);
    exit;
}

$email = trim($d['email'] ?? '');
$password = (string)($d['password'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
    echo json_encode(['success' => false, 'message' => 'Valid email and a password of at least 6 characters are required']);
    exit;
}

$pass = password_hash($password, PASSWORD_BCRYPT);
$stmt = $conn->prepare("UPDATE admins SET password=? WHERE email=?");
$stmt->bind_param('ss', $pass, $email);
$stmt->execute();

echo json_encode([
    'success' => $stmt->affected_rows > 0,
    'message' => $stmt->affected_rows > 0 ? 'Admin password updated' : 'No admin found with that email'
]);
