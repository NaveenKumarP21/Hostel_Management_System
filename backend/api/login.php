<?php

/*
|--------------------------------------------------------------------------
| CORS + Session
|--------------------------------------------------------------------------
*/

require_once __DIR__ . '/../config/cors.php';

/*
|--------------------------------------------------------------------------
| Database Connection
|--------------------------------------------------------------------------
*/

require_once __DIR__ . '/../config/db.php';

/*
|--------------------------------------------------------------------------
| Read JSON Request
|--------------------------------------------------------------------------
*/

$data = json_decode(file_get_contents("php://input"), true);

$email = $data['email'] ?? '';
$password = $data['password'] ?? '';
$role = $data['role'] ?? 'student';

/*
|--------------------------------------------------------------------------
| Validate Input
|--------------------------------------------------------------------------
*/

if (empty($email)) {
    echo json_encode([
        "success" => false,
        "message" => "Email is required"
    ]);
    exit();
}

if (empty($password)) {
    echo json_encode([
        "success" => false,
        "message" => "Password is required"
    ]);
    exit();
}

/*
|--------------------------------------------------------------------------
| Find User
|--------------------------------------------------------------------------
*/

if ($role === 'admin') {

    $stmt = $conn->prepare(
        "SELECT * FROM admins WHERE email=?"
    );

} else {

    $stmt = $conn->prepare(
        "SELECT * FROM students WHERE email=?"
    );
}

/*
|--------------------------------------------------------------------------
| Check Query
|--------------------------------------------------------------------------
*/

if (!$stmt) {

    echo json_encode([
        "success" => false,
        "message" => "Database query preparation failed"
    ]);

    exit();
}

/*
|--------------------------------------------------------------------------
| Execute Query
|--------------------------------------------------------------------------
*/

$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();

$user = $result->fetch_assoc();

/*
|--------------------------------------------------------------------------
| User Not Found
|--------------------------------------------------------------------------
*/

if (!$user) {

    echo json_encode([
        "success" => false,
        "message" => "User not found"
    ]);

    exit();
}

/*
|--------------------------------------------------------------------------
| Password Check
|--------------------------------------------------------------------------
|
| Passwords are stored as bcrypt hashes going forward. Some older accounts
| may still have a plain-text password from before this change, so we
| accept a correct plain-text match once and immediately upgrade it to a
| bcrypt hash — after that the account behaves like any other.
|--------------------------------------------------------------------------
*/

$storedPassword = (string)($user['password'] ?? '');
$passwordOk = false;

$looksHashed = preg_match('/^\$2[aby]\$/', $storedPassword) === 1;

if ($looksHashed) {
    $passwordOk = password_verify($password, $storedPassword);
} else {
    // Legacy plain-text account: check directly, then upgrade to bcrypt.
    $passwordOk = hash_equals($storedPassword, $password);

    if ($passwordOk) {
        $newHash = password_hash($password, PASSWORD_BCRYPT);
        $table = $role === 'admin' ? 'admins' : 'students';
        $upgrade = $conn->prepare("UPDATE `$table` SET password=? WHERE id=?");
        $upgrade->bind_param('si', $newHash, $user['id']);
        $upgrade->execute();
    }
}

if (!$passwordOk) {

    echo json_encode([
        "success" => false,
        "message" => "Wrong password"
    ]);

    exit();
}

/*
|--------------------------------------------------------------------------
| Remove Password From Response
|--------------------------------------------------------------------------
*/

unset($user['password']);

/*
|--------------------------------------------------------------------------
| Add User Role
|--------------------------------------------------------------------------
*/

$user['role'] = $role;

/*
|--------------------------------------------------------------------------
| Store User Session
|--------------------------------------------------------------------------
*/

session_regenerate_id(true);
$_SESSION['user'] = $user;

/*
|--------------------------------------------------------------------------
| Successful Login Response
|--------------------------------------------------------------------------
*/

echo json_encode([
    "success" => true,
    "user" => $user
]);
