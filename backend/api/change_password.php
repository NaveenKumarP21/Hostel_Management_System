<?php
require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../config/db.php';
require_once __DIR__.'/../middleware/auth.php';

$currentUser = require_login('student');

$d = json_decode(file_get_contents('php://input'), true);
$id = (int)($d['student_id'] ?? 0);
$old = $d['old'] ?? '';
$new = $d['new'] ?? '';

// A student may only change their own password.
if (!$id || $id !== (int)$currentUser['id']) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Forbidden']);
    exit;
}

if (strlen($new) < 6) {
    echo json_encode(['success' => false, 'message' => 'New password must be at least 6 characters']);
    exit;
}

$stmt = $conn->prepare("SELECT password FROM students WHERE id=?");
$stmt->bind_param('i', $id);
$stmt->execute();
$row = $stmt->get_result()->fetch_assoc();

if (!$row || !password_verify($old, $row['password'])) {
    echo json_encode(['success' => false, 'message' => 'Old password incorrect']);
    exit;
}

$h = password_hash($new, PASSWORD_BCRYPT);
$stmt = $conn->prepare("UPDATE students SET password=? WHERE id=?");
$stmt->bind_param('si', $h, $id);
echo json_encode(['success' => $stmt->execute()]);
