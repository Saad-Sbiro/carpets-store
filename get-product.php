<?php
/**
 * API Endpoint: Get Single Product Details
 * Returns JSON data for React ProductDetailPage
 */
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$product_id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if (!$product_id) {
    http_response_code(400);
    echo json_encode(['error' => 'Product ID required']);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Get product details
    $stmt = $db->prepare("
        SELECT p.*, c.category_name, c.category_slug
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.category_id
        WHERE p.product_id = ?
    ");
    $stmt->execute([$product_id]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$product) {
        http_response_code(404);
        echo json_encode(['error' => 'Product not found']);
        exit;
    }
    
    // Update view count
    $db->prepare("UPDATE products SET views_count = views_count + 1 WHERE product_id = ?")->execute([$product_id]);
    
    // Get images
    $stmt = $db->prepare("SELECT * FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, display_order");
    $stmt->execute([$product_id]);
    $images = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get related products
    $stmt = $db->prepare("
        SELECT p.product_id, p.product_name, p.price, p.sale_price,
               (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as image_url
        FROM products p
        WHERE p.category_id = ? AND p.product_id != ? AND p.stock_quantity > 0
        ORDER BY RAND()
        LIMIT 4
    ");
    $stmt->execute([$product['category_id'], $product_id]);
    $related_products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Get reviews
    $stmt = $db->prepare("
        SELECT 
            review_id,
            rating,
            review_text as comment, 
            reviewer_name as user_name,
            DATE_FORMAT(created_at, '%M %d, %Y') as date,
            is_verified
        FROM product_reviews
        WHERE product_id = ? AND is_verified = TRUE
        ORDER BY created_at DESC
    ");
    $stmt->execute([$product_id]);
    $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Combine all data
    $response = $product;
    $response['images'] = $images;
    $response['related_products'] = $related_products;
    $response['reviews'] = $reviews;
    
    echo json_encode($response);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>
