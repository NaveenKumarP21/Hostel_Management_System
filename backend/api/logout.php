<?php
require_once __DIR__.'/../config/cors.php';
session_destroy();
echo json_encode(['success'=>true]);
