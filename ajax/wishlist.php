<?php
require_once '../config/database.php';

header('Content-Type: application/json');

$db = Database::getInstance()->getConnection();
$action = $_POST['action'] ?? '';

try {
    if (!is_logged_in()) {
        echo json_encode(['success' => false, 'login_required' => true, 'message' => 'Login required']);
        exit;
    }

    $user_id = (int)$_SESSION['user_id'];

    if ($action === 'toggle') {
        $product_id = (int)($_POST['product_id'] ?? 0);
        if ($product_id <= 0) {
            throw new Exception('Invalid product');
        }

        // Check if exists
        $stmt = $db->prepare("SELECT wishlist_id FROM wishlist WHERE user_id = ? AND product_id = ?");
        $stmt->execute([$user_id, $product_id]);
        $exists = $stmt->fetchColumn();

        if ($exists) {
            $stmt = $db->prepare("DELETE FROM wishlist WHERE wishlist_id = ? AND user_id = ?");
            $stmt->execute([$exists, $user_id]);
            echo json_encode(['success' => true, 'added' => false]);
        } else {
            $stmt = $db->prepare("INSERT INTO wishlist (user_id, product_id, added_at) VALUES (?, ?, NOW())");
            $stmt->execute([$user_id, $product_id]);
            echo json_encode(['success' => true, 'added' => true]);
        }
        exit;
    }

    throw new Exception('Invalid action');

} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>



