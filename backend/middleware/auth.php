<?php
function require_login($role = null) {
  if (empty($_SESSION['user'])) {
    http_response_code(401);
    echo json_encode(['success'=>false,'message'=>'Not authenticated']);
    exit;
  }
  if ($role && $_SESSION['user']['role'] !== $role) {
    http_response_code(403);
    echo json_encode(['success'=>false,'message'=>'Forbidden']);
    exit;
  }
  return $_SESSION['user'];
}
