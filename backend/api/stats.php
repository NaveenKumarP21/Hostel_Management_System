<?php
require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../config/db.php';
require_once __DIR__.'/../middleware/auth.php';
require_login('admin');
$stats = [
  'students' => (int)$conn->query("SELECT COUNT(*) c FROM students")->fetch_assoc()['c'],
  'hostels'  => (int)$conn->query("SELECT COUNT(*) c FROM hostels")->fetch_assoc()['c'],
  'rooms'    => (int)$conn->query("SELECT COUNT(*) c FROM rooms")->fetch_assoc()['c'],
  'vacant'   => (int)$conn->query("SELECT COUNT(*) c FROM rooms WHERE status='Vacant'")->fetch_assoc()['c'],
  'occupied' => (int)$conn->query("SELECT COUNT(*) c FROM rooms WHERE status<>'Vacant'")->fetch_assoc()['c'],
  'pending'  => (int)$conn->query("SELECT COUNT(*) c FROM applications WHERE status='Pending'")->fetch_assoc()['c'],
  'allocated'=> (int)$conn->query("SELECT COUNT(*) c FROM room_allocations")->fetch_assoc()['c'],
];
echo json_encode(['success'=>true,'data'=>$stats]);
