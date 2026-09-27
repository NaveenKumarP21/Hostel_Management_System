<?php
require_once __DIR__.'/../config/cors.php';
require_once __DIR__.'/../config/db.php';
require_once __DIR__.'/../middleware/auth.php';
$method = $_SERVER['REQUEST_METHOD'];

// Anyone logged in can read notices; only admins can manage them.
require_login($method === 'GET' ? null : 'admin');

$id = (int)($_GET['id'] ?? 0) ?: null;
$d = json_decode(file_get_contents('php://input'), true);
switch ($method) {
  case 'GET':
    $r = $conn->query("SELECT * FROM notices ORDER BY id DESC");
    $out=[]; while($row=$r->fetch_assoc()) $out[]=$row;
    echo json_encode(['success'=>true,'data'=>$out]); break;
  case 'POST':
    $stmt = $conn->prepare("INSERT INTO notices (title,message) VALUES (?,?)");
    $stmt->bind_param('ss',$d['title'],$d['message']);
    echo json_encode(['success'=>$stmt->execute()]); break;
  case 'PUT':
    $stmt = $conn->prepare("UPDATE notices SET title=?,message=? WHERE id=?");
    $stmt->bind_param('ssi',$d['title'],$d['message'],$id);
    echo json_encode(['success'=>$stmt->execute()]); break;
  case 'DELETE':
    $stmt = $conn->prepare("DELETE FROM notices WHERE id=?");
    $stmt->bind_param('i',$id);
    echo json_encode(['success'=>$stmt->execute()]); break;
}
