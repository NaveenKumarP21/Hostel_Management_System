<?php
require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../config/db.php';

$d = json_decode(file_get_contents('php://input'), true) ?: $_POST;

// Keep old databases compatible by adding new columns if they are missing.
@$conn->query("ALTER TABLE students ADD COLUMN IF NOT EXISTS college_name VARCHAR(150) NULL AFTER gender");
@$conn->query("ALTER TABLE students ADD COLUMN IF NOT EXISTS room_allocated VARCHAR(30) DEFAULT 'Not Allocated'");
@$conn->query("ALTER TABLE students MODIFY usn VARCHAR(80) NULL");

$required = [
    'full_name',
    'email',
    'phone',
    'gender',
    'college_name',
    'department',
    'year_sem',
    'address',
    'parent_name',
    'parent_contact',
    'profile_photo',
    'password'
];

foreach ($required as $field) {
    if (!isset($d[$field]) || trim((string)$d[$field]) === '') {
        echo json_encode([
            'success' => false,
            'message' => "$field is required"
        ]);
        exit;
    }
}

if (!filter_var($d['email'], FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid email'
    ]);
    exit;
}

if (strlen($d['password']) < 6) {
    echo json_encode([
        'success' => false,
        'message' => 'Password too short'
    ]);
    exit;
}

$check = $conn->prepare("SELECT id FROM students WHERE email=? LIMIT 1");
$check->bind_param('s', $d['email']);
$check->execute();
if ($check->get_result()->num_rows > 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Email already registered'
    ]);
    exit;
}

// USN is removed from signup UI. Keep a hidden unique value for old schemas that still require it.
$auto_usn = 'AUTO' . time() . rand(100, 999);
$hash = password_hash($d['password'], PASSWORD_BCRYPT);
$room_allocated = 'Not Allocated';
$hostel_preference = '';
$room_type_preference = '';

$stmt = $conn->prepare("
    INSERT INTO students
    (
        full_name,
        usn,
        email,
        phone,
        gender,
        college_name,
        department,
        year_sem,
        address,
        parent_name,
        parent_contact,
        hostel_preference,
        room_type_preference,
        profile_photo,
        password,
        room_allocated
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
");

$stmt->bind_param(
    'ssssssssssssssss',
    $d['full_name'],
    $auto_usn,
    $d['email'],
    $d['phone'],
    $d['gender'],
    $d['college_name'],
    $d['department'],
    $d['year_sem'],
    $d['address'],
    $d['parent_name'],
    $d['parent_contact'],
    $hostel_preference,
    $room_type_preference,
    $d['profile_photo'],
    $hash,
    $room_allocated
);

if ($stmt->execute()) {
    echo json_encode([
        'success' => true,
        'message' => 'Signup successful'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => $stmt->error
    ]);
}
?>
