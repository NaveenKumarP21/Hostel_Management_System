<?php
require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../config/db.php';
require_once __DIR__.'/../middleware/auth.php';

$method = $_SERVER['REQUEST_METHOD'];

// GET: any logged-in user (student sees their own, admin sees all).
// POST: a student submitting their own application.
// PUT/DELETE: admin reviewing/removing applications.
if ($method === 'POST') {
    require_login('student');
} elseif ($method === 'PUT' || $method === 'DELETE') {
    require_login('admin');
} else {
    require_login();
}

@$conn->query("ALTER TABLE applications ADD COLUMN IF NOT EXISTS preference_1 VARCHAR(150) NULL AFTER hostel_preference");
@$conn->query("ALTER TABLE applications ADD COLUMN IF NOT EXISTS preference_2 VARCHAR(150) NULL AFTER preference_1");
@$conn->query("ALTER TABLE applications ADD COLUMN IF NOT EXISTS preference_3 VARCHAR(150) NULL AFTER preference_2");
@$conn->query("ALTER TABLE students ADD COLUMN IF NOT EXISTS college_name VARCHAR(150) NULL AFTER gender");
@$conn->query("ALTER TABLE students ADD COLUMN IF NOT EXISTS room_allocated VARCHAR(30) DEFAULT 'Not Allocated'");

$id = (int)($_GET['id'] ?? 0) ?: null;
$student_id = (int)($_GET['student_id'] ?? 0) ?: null;
$d = json_decode(file_get_contents('php://input'), true) ?: [];

switch ($method) {

    case 'GET':

        if ($student_id) {

            $stmt = $conn->prepare("
                SELECT 
                    a.*,
                    COALESCE(a.preference_1, a.hostel_preference) AS preference_1,
                    s.id AS student_id,
                    s.full_name,
                    s.email,
                    s.phone,
                    s.gender,
                    s.college_name,
                    s.department,
                    s.year_sem,
                    s.parent_name,
                    s.parent_contact,
                    s.profile_photo,
                    COALESCE(s.room_allocated, 'Not Allocated') AS room_allocated
                FROM applications a
                JOIN students s
                ON s.id = a.student_id
                WHERE a.student_id = ?
                ORDER BY a.id DESC
            ");

            $stmt->bind_param('i', $student_id);
            $stmt->execute();
            $r = $stmt->get_result();

        } else {

            $r = $conn->query("
                SELECT 
                    a.*,
                    COALESCE(a.preference_1, a.hostel_preference) AS preference_1,
                    s.id AS student_id,
                    s.full_name,
                    s.email,
                    s.phone,
                    s.gender,
                    s.college_name,
                    s.department,
                    s.year_sem,
                    s.parent_name,
                    s.parent_contact,
                    s.profile_photo,
                    COALESCE(s.room_allocated, 'Not Allocated') AS room_allocated
                FROM applications a
                JOIN students s
                ON s.id = a.student_id
                ORDER BY a.id DESC
            ");
        }

        $out = [];
        while ($row = $r->fetch_assoc()) {
            $out[] = $row;
        }

        echo json_encode([
            'success' => true,
            'data' => $out
        ]);

        break;

    case 'POST':

        $sid = (int)($d['student_id'] ?? 0);

        $currentUser = $_SESSION['user'] ?? null;
        if (!$currentUser || $sid !== (int)$currentUser['id']) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'You can only submit an application for your own account']);
            exit;
        }

        $preference_1 = trim($d['preference_1'] ?? $d['hostel_preference'] ?? '');
        $preference_2 = trim($d['preference_2'] ?? '');
        $preference_3 = trim($d['preference_3'] ?? '');
        $room_type = trim($d['room_type_preference'] ?? '');
        $reason = trim($d['reason'] ?? '');

        if (!$sid || !$preference_1 || !$room_type || !$reason) {
            echo json_encode([
                'success' => false,
                'message' => '1st preference, room type and reason are required'
            ]);
            exit;
        }

        $exists = $conn->prepare("SELECT id FROM applications WHERE student_id=? LIMIT 1");
        $exists->bind_param('i', $sid);
        $exists->execute();
        if ($exists->get_result()->num_rows > 0) {
            echo json_encode([
                'success' => false,
                'message' => 'You have already submitted an application'
            ]);
            exit;
        }

        $selected = array_filter([$preference_1, $preference_2, $preference_3]);
        if (count($selected) !== count(array_unique($selected))) {
            echo json_encode([
                'success' => false,
                'message' => 'Please select different hostels for each preference'
            ]);
            exit;
        }

        $stmt = $conn->prepare("
            INSERT INTO applications
            (
                student_id,
                hostel_preference,
                preference_1,
                preference_2,
                preference_3,
                room_type_preference,
                reason,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')
        ");

        $stmt->bind_param(
            'issssss',
            $sid,
            $preference_1,
            $preference_1,
            $preference_2,
            $preference_3,
            $room_type,
            $reason
        );

        echo json_encode([
            'success' => $stmt->execute(),
            'message' => $stmt->error
        ]);

        break;

    case 'PUT':

        $stmt = $conn->prepare("
            UPDATE applications
            SET status=?
            WHERE id=?
        ");

        $stmt->bind_param('si', $d['status'], $id);

        echo json_encode([
            'success' => $stmt->execute()
        ]);

        break;

    case 'DELETE':

        $stmt = $conn->prepare("
            DELETE FROM applications
            WHERE id=?
        ");

        $stmt->bind_param('i', $id);

        echo json_encode([
            'success' => $stmt->execute()
        ]);

        break;
}
?>
