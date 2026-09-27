<?php

require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../config/db.php';
require_once __DIR__.'/../middleware/auth.php';

$method = $_SERVER['REQUEST_METHOD'];

// Anyone logged in (student or admin) can view rooms; only admins can change them.
require_login($method === 'GET' ? null : 'admin');

$id = (int)($_GET['id'] ?? 0) ?: null;

$d = json_decode(
    file_get_contents('php://input'),
    true
);

switch ($method) {

    // ======================
    // GET ALL ROOMS
    // ======================
    case 'GET':

        $sql = "
            SELECT
                r.*,
                h.name AS hostel_name,
                h.type AS hostel_type,
                h.hostel_image
            FROM rooms r
            JOIN hostels h
                ON h.id = r.hostel_id
            ORDER BY r.id DESC
        ";

        $r = $conn->query($sql);

        $out = [];

        while (
            $row =
            $r->fetch_assoc()
        ) {
            $out[] = $row;
        }

        echo json_encode([
            'success' => true,
            'data' => $out
        ]);

        break;


    // ======================
    // ADD ROOM
    // ======================
    case 'POST':

        $stmt = $conn->prepare("
            INSERT INTO rooms
            (
                hostel_id,
                room_number,
                floor,
                room_type,
                capacity,
                room_image,
                occupied,
                status
            )
            VALUES
            (?, ?, ?, ?, ?, ?, 0, 'Vacant')
        ");

        $stmt->bind_param(
            'isisis',
            $d['hostel_id'],
            $d['room_number'],
            $d['floor'],
            $d['room_type'],
            $d['capacity'],
            $d['room_image']
        );

        echo json_encode([
            'success' =>
                $stmt->execute()
        ]);

        break;


    // ======================
    // UPDATE ROOM
    // ======================
    case 'PUT':

        $stmt = $conn->prepare("
            UPDATE rooms
            SET
                hostel_id=?,
                room_number=?,
                floor=?,
                room_type=?,
                capacity=?,
                room_image=?
            WHERE id=?
        ");

        $stmt->bind_param(
            'isisisi',
            $d['hostel_id'],
            $d['room_number'],
            $d['floor'],
            $d['room_type'],
            $d['capacity'],
            $d['room_image'],
            $id
        );

        echo json_encode([
            'success' =>
                $stmt->execute()
        ]);

        break;


    // ======================
    // DELETE ROOM
    // ======================
    case 'DELETE':

        $stmt = $conn->prepare("
            DELETE FROM rooms
            WHERE id=?
        ");

        $stmt->bind_param(
            'i',
            $id
        );

        echo json_encode([
            'success' =>
                $stmt->execute()
        ]);

        break;
}
?>