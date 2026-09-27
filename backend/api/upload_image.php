<?php
require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../middleware/auth.php';

require_login();

if (!isset($_FILES['image'])) {
    echo json_encode([
        'success' => false,
        'message' => 'No image selected'
    ]);
    exit;
}

$allowedExt = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
$allowedMime = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

$file = $_FILES['image'];
$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

if (!in_array($ext, $allowedExt, true)) {
    echo json_encode([
        'success' => false,
        'message' => 'Only image files (jpg, jpeg, png, gif, webp) are allowed'
    ]);
    exit;
}

$imageInfo = @getimagesize($file['tmp_name']);
if ($imageInfo === false || !in_array($imageInfo['mime'], $allowedMime, true)) {
    echo json_encode([
        'success' => false,
        'message' => 'The uploaded file is not a valid image'
    ]);
    exit;
}

$folder = __DIR__ . '/../uploads/';

if (!file_exists($folder)) {
    mkdir($folder, 0755, true);
}

$safeBase = preg_replace('/[^A-Za-z0-9_-]/', '_', pathinfo($file['name'], PATHINFO_FILENAME));
$filename = time() . '_' . bin2hex(random_bytes(4)) . '_' . $safeBase . '.' . $ext;
$target = $folder . $filename;

if (move_uploaded_file($file['tmp_name'], $target)) {
    echo json_encode([
        'success' => true,
        'path' => 'uploads/' . $filename
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Upload failed'
    ]);
}
