<?php
require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../config/db.php';
require_once __DIR__.'/../middleware/auth.php';

$method = $_SERVER['REQUEST_METHOD'];

// Anyone logged in (student or admin) can view hostels; only admins can change them.
require_login($method === 'GET' ? null : 'admin');

$id = (int)($_GET['id'] ?? 0) ?: null;

$d = json_decode(
    file_get_contents(
        'php://input'
    ),
    true
);

switch ($method) {

    case 'GET':

        $r = $conn->query("
            SELECT *
            FROM hostels
            ORDER BY id DESC
        ");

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

    case 'POST':

        $stmt =
            $conn->prepare("
            INSERT INTO hostels
            (
                name,
                type,
                total_floors,
                warden_name,
                warden_contact,
                address,
                hostel_image
            )
            VALUES
            (?,?,?,?,?,?,?)
        ");

        $stmt->bind_param(
            'ssissss',
            $d['name'],
            $d['type'],
            $d['total_floors'],
            $d['warden_name'],
            $d['warden_contact'],
            $d['address'],
            $d['hostel_image']
        );

        echo json_encode([
            'success' =>
                $stmt->execute(),
            'id' =>
                $conn->insert_id
        ]);

        break;

    case 'PUT':

        $stmt =
            $conn->prepare("
            UPDATE hostels
            SET
            name=?,
            type=?,
            total_floors=?,
            warden_name=?,
            warden_contact=?,
            address=?,
            hostel_image=?
            WHERE id=?
        ");

        $stmt->bind_param(
            'ssissssi',
            $d['name'],
            $d['type'],
            $d['total_floors'],
            $d['warden_name'],
            $d['warden_contact'],
            $d['address'],
            $d['hostel_image'],
            $id
        );

        echo json_encode([
            'success' =>
                $stmt->execute()
        ]);

        break;

    case 'DELETE':

        $stmt =
            $conn->prepare("
            DELETE FROM hostels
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