<?php
require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../config/db.php';
require_once __DIR__.'/../middleware/auth.php';

$method = $_SERVER['REQUEST_METHOD'];

// GET: any logged-in user (student sees their own allocation, admin sees all).
// POST/DELETE: only admins allocate or remove a room allocation.
require_login($method === 'GET' ? null : 'admin');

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
                    r.id AS room_id,
                    r.room_number,
                    r.floor,
                    r.room_type,
                    r.room_image,
                    h.id AS hostel_id,
                    h.name AS hostel_name,
                    h.hostel_image
                FROM room_allocations a
                JOIN rooms r ON r.id = a.room_id
                JOIN hostels h ON h.id = r.hostel_id
                WHERE a.student_id = ?
            ");

            $stmt->bind_param('i', $student_id);
            $stmt->execute();
            $row = $stmt->get_result()->fetch_assoc();

            $mates = [];
            if ($row) {
                $s = $conn->prepare("
                    SELECT
                        s.id,
                        s.full_name,
                        s.email
                    FROM room_allocations a
                    JOIN students s ON s.id = a.student_id
                    WHERE a.room_id = ?
                    AND a.student_id <> ?
                ");
                $s->bind_param('ii', $row['room_id'], $student_id);
                $s->execute();
                $rr = $s->get_result();
                while ($m = $rr->fetch_assoc()) {
                    $mates[] = $m;
                }
            }

            echo json_encode([
                'success' => true,
                'data' => $row,
                'roommates' => $mates
            ]);
            exit;
        }

        $students = [];
        $studentQuery = $conn->query("
            SELECT DISTINCT
                s.id AS student_id,
                s.full_name,
                s.email,
                s.gender,
                s.profile_photo,
                a.id AS application_id,
                a.room_type_preference,
                COALESCE(a.preference_1, a.hostel_preference) AS preference_1,
                a.preference_2,
                a.preference_3,
                a.status,
                COALESCE(s.room_allocated, 'Not Allocated') AS room_allocated
            FROM applications a
            JOIN students s ON s.id = a.student_id
            WHERE
                a.status = 'Approved'
                AND COALESCE(s.room_allocated, 'Not Allocated') != 'Allocated'
            ORDER BY a.id DESC
        ");

        while ($row = $studentQuery->fetch_assoc()) {
            $students[] = $row;
        }

        $rooms = [];
        $roomQuery = $conn->query("
            SELECT
                r.*,
                h.name AS hostel_name,
                h.type AS hostel_type,
                h.hostel_image
            FROM rooms r
            JOIN hostels h ON h.id = r.hostel_id
            WHERE r.status != 'Full'
            ORDER BY h.name, r.room_number
        ");

        while ($row = $roomQuery->fetch_assoc()) {
            $rooms[] = $row;
        }

        $allocations = [];
        $r = $conn->query("
            SELECT
                a.*,
                s.full_name,
                s.email,
                s.gender,
                r.room_number,
                r.room_type,
                r.room_image,
                h.name AS hostel_name,
                h.hostel_image
            FROM room_allocations a
            JOIN students s ON s.id = a.student_id
            JOIN rooms r ON r.id = a.room_id
            JOIN hostels h ON h.id = r.hostel_id
            ORDER BY a.id DESC
        ");

        while ($row = $r->fetch_assoc()) {
            $allocations[] = $row;
        }

        echo json_encode([
            'success' => true,
            'data' => $allocations,
            'students' => $students,
            'rooms' => $rooms
        ]);

        break;

    case 'POST':

        $sid = (int)($d['student_id'] ?? 0);
        $rid = (int)($d['room_id'] ?? 0);

        $student = $conn->query("SELECT * FROM students WHERE id = $sid")->fetch_assoc();
        if (!$student) {
            echo json_encode(['success' => false, 'message' => 'Student not found']);
            exit;
        }

        $app = $conn->query("
            SELECT *, COALESCE(preference_1, hostel_preference) AS pref1
            FROM applications
            WHERE student_id = $sid AND status='Approved'
            ORDER BY id DESC
            LIMIT 1
        ")->fetch_assoc();

        if (!$app) {
            echo json_encode(['success' => false, 'message' => 'Student application is not approved']);
            exit;
        }

        $exists = $conn->query("SELECT * FROM room_allocations WHERE student_id = $sid");
        if ($exists->num_rows > 0) {
            echo json_encode(['success' => false, 'message' => 'Student already allocated']);
            exit;
        }

        $room = $conn->query("
            SELECT
                r.*,
                h.name AS hostel_name,
                h.type AS hostel_type
            FROM rooms r
            JOIN hostels h ON h.id = r.hostel_id
            WHERE r.id = $rid
        ")->fetch_assoc();

        if (!$room) {
            echo json_encode(['success' => false, 'message' => 'Room not found']);
            exit;
        }

        $gender = strtolower(trim($student['gender']));
        $hostelType = strtolower(trim($room['hostel_type']));
        if ($gender === 'male' && $hostelType !== 'boys') {
            echo json_encode(['success' => false, 'message' => 'Male students can only be allocated to Boys hostel']);
            exit;
        }
        if ($gender === 'female' && $hostelType !== 'girls') {
            echo json_encode(['success' => false, 'message' => 'Female students can only be allocated to Girls hostel']);
            exit;
        }

        if (strtolower(trim($room['room_type'])) !== strtolower(trim($app['room_type_preference']))) {
            echo json_encode(['success' => false, 'message' => 'Room type does not match student request']);
            exit;
        }

        $preferences = array_filter([
            $app['pref1'] ?? '',
            $app['preference_2'] ?? '',
            $app['preference_3'] ?? ''
        ]);
        $roomHostelOk = false;
        foreach ($preferences as $p) {
            if (strtolower(trim($p)) === strtolower(trim($room['hostel_name']))) {
                $roomHostelOk = true;
                break;
            }
        }

        if (!$roomHostelOk) {
            echo json_encode(['success' => false, 'message' => 'Selected room is not in student preference list']);
            exit;
        }

        if ($room['occupied'] >= $room['capacity']) {
            echo json_encode(['success' => false, 'message' => 'Room is full']);
            exit;
        }

        $conn->begin_transaction();
        try {
            $stmt = $conn->prepare("INSERT INTO room_allocations (student_id, room_id) VALUES (?, ?)");
            $stmt->bind_param('ii', $sid, $rid);
            $stmt->execute();

            $newOcc = $room['occupied'] + 1;
            $status = $newOcc >= $room['capacity'] ? 'Full' : 'Partial';

            $u = $conn->prepare("UPDATE rooms SET occupied=?, status=? WHERE id=?");
            $u->bind_param('isi', $newOcc, $status, $rid);
            $u->execute();

            $stu = $conn->prepare("UPDATE students SET room_allocated='Allocated' WHERE id=?");
            $stu->bind_param('i', $sid);
            $stu->execute();

            $conn->commit();
            echo json_encode(['success' => true, 'message' => 'Room allocated successfully']);
        } catch (Exception $e) {
            $conn->rollback();
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }

        break;

    case 'DELETE':

        $alloc = $conn->query("SELECT * FROM room_allocations WHERE id = $id")->fetch_assoc();
        if ($alloc) {
            $room = $conn->query("SELECT * FROM rooms WHERE id = {$alloc['room_id']}")->fetch_assoc();
            $conn->query("DELETE FROM room_allocations WHERE id = $id");

            if ($room) {
                $newOcc = max(0, $room['occupied'] - 1);
                $status = $newOcc == 0 ? 'Vacant' : 'Partial';
                $u = $conn->prepare("UPDATE rooms SET occupied=?, status=? WHERE id=?");
                $u->bind_param('isi', $newOcc, $status, $alloc['room_id']);
                $u->execute();
            }

            $sid = $alloc['student_id'];
            $stu = $conn->prepare("UPDATE students SET room_allocated='Not Allocated' WHERE id=?");
            $stu->bind_param('i', $sid);
            $stu->execute();
        }

        echo json_encode(['success' => true]);
        break;
}
?>
