<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$token = $data['token'] ?? null;
$rating = $data['rating'] ?? null;
$review_text = $data['review_text'] ?? '';
$reviewer_name = $data['reviewer_name'] ?? '';

// Validation
if (!$token || !$rating) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Token and rating are required']);
    exit;
}

if ($rating < 1 || $rating > 5) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Rating must be between 1 and 5']);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Find order item by token
    $stmt = $db->prepare("
        SELECT oi.order_item_id, oi.order_id, oi.product_id, oi.review_submitted,
               o.user_id, p.product_name
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.order_id
        JOIN products p ON oi.product_id = p.product_id
        WHERE oi.review_token = ?
    ");
    $stmt->execute([$token]);
    $orderItem = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$orderItem) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Invalid review token']);
        exit;
    }
    
    // Check if review already submitted
    if ($orderItem['review_submitted']) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Review has already been submitted for this purchase']);
        exit;
    }
    
    // Insert review
    $stmt = $db->prepare("
        INSERT INTO product_reviews 
        (product_id, order_id, user_id, review_token, rating, review_text, reviewer_name, is_verified)
        VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)
    ");
    $stmt->execute([
        $orderItem['product_id'],
        $orderItem['order_id'],
        $orderItem['user_id'],
        $token,
        $rating,
        $review_text,
        $reviewer_name
    ]);
    
    // Mark review as submitted
    $stmt = $db->prepare("
        UPDATE order_items 
        SET review_submitted = TRUE
        WHERE order_item_id = ?
    ");
    $stmt->execute([$orderItem['order_item_id']]);
    
    echo json_encode([
        'success' => true,
        'message' => 'Review submitted successfully',
        'product_name' => $orderItem['product_name']
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
