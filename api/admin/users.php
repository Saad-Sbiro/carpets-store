<?php
require_once '../../config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if (!is_logged_in() || !is_admin()) {
    http_response_code(403);
    echo json_encode(['error' => 'Unauthorized access']);
    exit;
}

$db = Database::getInstance()->getConnection();

$q = trim($_GET['q'] ?? '');
$params = [];
$where_sql = "";

if ($q) {
    $where_sql = "WHERE full_name LIKE ? OR email LIKE ?";
    $params[] = "%$q%";
    $params[] = "%$q%";
}

$stmt = $db->prepare("SELECT user_id, full_name, email, phone, user_type, created_at, last_login FROM users $where_sql ORDER BY created_at DESC");
$stmt->execute($params);
$users = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(['users' => $users]);
