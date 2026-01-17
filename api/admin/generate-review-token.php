<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../../config/database.php';

// Auth Check
if (!is_logged_in() || !is_admin()) {
    http_response_code(403);
    echo json_encode(['error' => 'Unauthorized access']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$order_item_id = $data['order_item_id'] ?? $data['item_id'] ?? null;

if (!$order_item_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Order item ID is required']);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Check if order item exists and doesn't already have a token
    $stmt = $db->prepare("
        SELECT oi.order_item_id, oi.review_token, oi.review_submitted, 
               o.user_id, p.product_name
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.order_id
        JOIN products p ON oi.product_id = p.product_id
        WHERE oi.order_item_id = ?
    ");
    $stmt->execute([$order_item_id]);
    $orderItem = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$orderItem) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Order item not found']);
        exit;
    }
    
    // If token already exists, return it
    if ($orderItem['review_token']) {
        $reviewUrl = '/review/' . $orderItem['review_token'];
        echo json_encode([
            'success' => true,
            'review_url' => $reviewUrl,
            'review_token' => $orderItem['review_token'],
            'already_submitted' => (bool)$orderItem['review_submitted'],
            'message' => 'Review token already exists'
        ]);
        exit;
    }
    
    // Generate unique token
    $token = bin2hex(random_bytes(32));
    
    // Update order item with token
    $stmt = $db->prepare("
        UPDATE order_items 
        SET review_token = ?, review_token_generated_at = NOW()
        WHERE order_item_id = ?
    ");
    $stmt->execute([$token, $order_item_id]);
    
    $reviewUrl = '/review/' . $token;
    
    echo json_encode([
        'success' => true,
        'review_url' => $reviewUrl,
        'review_token' => $token,
        'product_name' => $orderItem['product_name'],
        'message' => 'Review token generated successfully'
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
?>
