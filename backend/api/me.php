<?php
require_once __DIR__.'/../config/cors.php';
echo json_encode(['success'=>true,'user'=>$_SESSION['user'] ?? null]);
