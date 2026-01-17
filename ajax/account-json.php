<?php
header('Content-Type: application/json');
require_once '../config/database.php';

// Allow CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if (!is_logged_in()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit();
}

$db = Database::getInstance()->getConnection();
$user_id = (int)$_SESSION['user_id'];
$method = $_SERVER['REQUEST_METHOD'];

// Handle Profile Updates
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Check if it's a specific action like "update_profile"
    // Or just assume standard POST is update for now.
    
    $full_name = sanitize_input($data['full_name'] ?? '');
    $phone = sanitize_input($data['phone'] ?? '');
    $address = sanitize_input($data['address'] ?? '');
    $city = sanitize_input($data['city'] ?? '');
    $postal_code = sanitize_input($data['postal_code'] ?? '');
    $country = sanitize_input($data['country'] ?? '');
    
    if (empty($full_name)) {
        echo json_encode(['success' => false, 'message' => 'Full name is required']);
        exit();
    }

    $upd = $db->prepare("UPDATE users SET full_name = ?, phone = ?, address = ?, city = ?, postal_code = ?, country = ? WHERE user_id = ?");
    
    if ($upd->execute([$full_name, $phone, $address, $city, $postal_code, $country, $user_id])) {
        // Update session info if needed
        $_SESSION['full_name'] = $full_name;
        
        echo json_encode(['success' => true, 'message' => 'Profile updated successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to update profile']);
    }
    exit();
}

// Fetch Account Data (GET)
if ($method === 'GET') {
    try {
        // 1. User Profile
        $stmt = $db->prepare("SELECT user_id, email, full_name, phone, address, city, postal_code, country, username, created_at FROM users WHERE user_id = ?");
        $stmt->execute([$user_id]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            echo json_encode(['success' => false, 'message' => 'User not found']);
            exit();
        }

        // 2. Orders History
        $orders_stmt = $db->prepare("
            SELECT o.order_id, o.order_number, o.grand_total, o.order_status, o.payment_status, o.created_at, 
                   (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.order_id) as items_count
            FROM orders o 
            WHERE o.user_id = ? 
            ORDER BY o.created_at DESC
        ");
        $orders_stmt->execute([$user_id]);
        $orders = $orders_stmt->fetchAll(PDO::FETCH_ASSOC);

        // 3. Purchased Products (for reviews)
        // Trying product_reviews first, as it's used in newer APIs
        $purchased_stmt = $db->prepare("
            SELECT DISTINCT p.product_id, p.product_name, pi.image_url,
                   pr.review_id, pr.rating as user_rating, pr.review_text as user_review
            FROM order_items oi
            JOIN orders o ON oi.order_id = o.order_id
            JOIN products p ON oi.product_id = p.product_id
            LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_primary = 1
            LEFT JOIN product_reviews pr ON p.product_id = pr.product_id AND pr.user_id = ?
            WHERE o.user_id = ? AND o.payment_status = 'paid'
            ORDER BY o.created_at DESC
        ");
        $purchased_stmt->execute([$user_id, $user_id]);
        $reviewsData = $purchased_stmt->fetchAll(PDO::FETCH_ASSOC);

        // 4. Counts
        $wishlist_count = (int)$db->query("SELECT COUNT(*) FROM wishlist WHERE user_id = {$user_id}")->fetchColumn();

        echo json_encode([
            'success' => true,
            'user' => $user,
            'orders' => $orders,
            'purchased_products' => $reviewsData,
            'counts' => [
                'orders' => count($orders),
                'wishlist' => $wishlist_count
            ]
        ]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false, 
            'message' => 'Database error occurred',
            'debug' => $e->getMessage()
        ]);
    }
    exit();
}
?>
