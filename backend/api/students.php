<?php
require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../config/db.php';
require_once __DIR__.'/../middleware/auth.php';

$method = $_SERVER['REQUEST_METHOD'];

// Only admins can delete a student. Everyone else must at least be logged in.
$currentUser = require_login($method === 'DELETE' ? 'admin' : null);

@$conn->query("ALTER TABLE students ADD COLUMN IF NOT EXISTS college_name VARCHAR(150) NULL AFTER gender");
@$conn->query("ALTER TABLE students ADD COLUMN IF NOT EXISTS room_allocated VARCHAR(30) DEFAULT 'Not Allocated'");
@$conn->query("ALTER TABLE students MODIFY usn VARCHAR(80) NULL");

$id = (int)($_GET['id'] ?? 0) ?: null;
$d = json_decode(file_get_contents('php://input'), true) ?: [];

// A student may only view/edit their own record and cannot list/search
// all students; admins can access any record and the full list.
if ($currentUser['role'] === 'student' && in_array($method, ['GET', 'PUT'], true)) {
    if (!$id || $id !== (int)$currentUser['id']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden']);
        exit;
    }
}

switch ($method) {

    case 'GET':

        if ($id) {
            $stmt = $conn->prepare("
                SELECT
                    id,
                    full_name,
                    email,
                    phone,
                    gender,
                    college_name,
                    department,
                    year_sem,
                    address,
                    parent_name,
                    parent_contact,
                    COALESCE(room_allocated, 'Not Allocated') AS room_allocated,
                    profile_photo
                FROM students
                WHERE id = ?
            ");

            $stmt->bind_param('i', $id);
            $stmt->execute();

            echo json_encode([
                'success' => true,
                'data' => $stmt->get_result()->fetch_assoc()
            ]);
        } else {
            $q = '%' . ($_GET['search'] ?? '') . '%';

            $stmt = $conn->prepare("
                SELECT
                    id,
                    full_name,
                    email,
                    phone,
                    gender,
                    college_name,
                    department,
                    year_sem,
                    parent_name,
                    parent_contact,
                    COALESCE(room_allocated, 'Not Allocated') AS room_allocated,
                    profile_photo
                FROM students
                WHERE
                    full_name LIKE ?
                    OR email LIKE ?
                    OR phone LIKE ?
                ORDER BY id DESC
            ");

            $stmt->bind_param('sss', $q, $q, $q);
            $stmt->execute();
            $r = $stmt->get_result();

            $out = [];
            while ($row = $r->fetch_assoc()) {
                $out[] = $row;
            }

            echo json_encode([
                'success' => true,
                'data' => $out
            ]);
        }

        break;

    case 'PUT':

        $stmt = $conn->prepare("
            UPDATE students
            SET
                full_name=?,
                phone=?,
                gender=?,
                college_name=?,
                department=?,
                year_sem=?,
                address=?,
                parent_name=?,
                parent_contact=?
            WHERE id=?
        ");

        $stmt->bind_param(
            'sssssssssi',
            $d['full_name'],
            $d['phone'],
            $d['gender'],
            $d['college_name'],
            $d['department'],
            $d['year_sem'],
            $d['address'],
            $d['parent_name'],
            $d['parent_contact'],
            $id
        );

        echo json_encode([
            'success' => $stmt->execute(),
            'message' => $stmt->error
        ]);

        break;

    case 'DELETE':

    // Find allocation of this student
    $alloc = $conn->query("
        SELECT *
        FROM room_allocations
        WHERE student_id = $id
    ")->fetch_assoc();

    if ($alloc) {

        $room_id = $alloc['room_id'];

        // Delete allocation first
        $conn->query("
            DELETE FROM room_allocations
            WHERE student_id = $id
        ");

        // Get current room
        $room = $conn->query("
            SELECT *
            FROM rooms
            WHERE id = $room_id
        ")->fetch_assoc();

        if ($room) {

            $newOcc = max(0, $room['occupied'] - 1);

            if ($newOcc == 0) {
                $status = 'Vacant';
            } elseif ($newOcc >= $room['capacity']) {
                $status = 'Full';
            } else {
                $status = 'Partial';
            }

            // Update room occupancy and status
            $stmtRoom = $conn->prepare("
                UPDATE rooms
                SET occupied = ?, status = ?
                WHERE id = ?
            ");

            $stmtRoom->bind_param(
                'isi',
                $newOcc,
                $status,
                $room_id
            );

            $stmtRoom->execute();
        }
    }

    // Delete student applications
    $conn->query("
        DELETE FROM applications
        WHERE student_id = $id
    ");

    // Delete student
    $stmt = $conn->prepare("
        DELETE FROM students
        WHERE id = ?
    ");

    $stmt->bind_param(
        'i',
        $id
    );

    echo json_encode([
        'success' => $stmt->execute()
    ]);

    break;
}
?>
