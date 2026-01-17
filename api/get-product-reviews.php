<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$product_id = $_GET['product_id'] ?? null;

if (!$product_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Product ID is required']);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Get all verified reviews for the product
    $stmt = $db->prepare("
        SELECT 
            review_id,
            rating,
            review_text,
            reviewer_name,
            is_verified,
            created_at
        FROM product_reviews
        WHERE product_id = ? AND is_verified = TRUE
        ORDER BY created_at DESC
    ");
    $stmt->execute([$product_id]);
    $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Calculate average rating
    $avgRating = 0;
    if (count($reviews) > 0) {
        $totalRating = array_sum(array_column($reviews, 'rating'));
        $avgRating = round($totalRating / count($reviews), 1);
    }
    
    echo json_encode([
        'success' => true,
        'reviews' => $reviews,
        'total_reviews' => count($reviews),
        'average_rating' => $avgRating
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
