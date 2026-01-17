<?php
// Check authentication status
require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');

$response = [
    'logged_in' => is_logged_in(),
    'user' => null
];

if (is_logged_in()) {
    $db = Database::getInstance()->getConnection();
    $stmt = $db->prepare("SELECT user_id, username, email, full_name, user_type FROM users WHERE user_id = ?");
    $stmt->execute([$_SESSION['user_id']]);
    $response['user'] = $stmt->fetch();
}

echo json_encode($response);
