<?php
header('Content-Type: application/json');
require_once '../config/database.php';

// Allow CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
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

// Get Wishlist items
if ($method === 'GET') {
    $stmt = $db->prepare("SELECT w.*, p.product_name, p.price, p.sale_price, p.product_id, p.stock_quantity, pi.image_url 
                          FROM wishlist w 
                          JOIN products p ON w.product_id = p.product_id 
                          LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_primary = 1 
                          WHERE w.user_id = ? 
                          ORDER BY w.added_at DESC");
    $stmt->execute([$user_id]);
    $items = $stmt->fetchAll(PDO::FETCH_ASSOC); // Fetch as associative array

    // Normalize image paths if necessary (optional, but good for frontend consistency)
    foreach ($items as &$item) {
        if (!empty($item['image_url']) && !str_starts_with($item['image_url'], 'http')) {
             // Assuming images are relative to root or assets folder, handle logic here if needed.
             // For now passing raw DB value.
        }
    }

    echo json_encode(['success' => true, 'items' => $items]);
    exit();
}

// Add to Wishlist
if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $product_id = (int)($data['product_id'] ?? 0);

    if ($product_id <= 0) {
        echo json_encode(['success' => false, 'message' => 'Invalid product ID']);
        exit();
    }

    // Check availability
    $check = $db->prepare("SELECT 1 FROM wishlist WHERE user_id = ? AND product_id = ?");
    $check->execute([$user_id, $product_id]);
    
    if ($check->fetch()) {
        echo json_encode(['success' => true, 'message' => 'Product already in wishlist']);
    } else {
        $stmt = $db->prepare("INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)");
        if ($stmt->execute([$user_id, $product_id])) {
            echo json_encode(['success' => true, 'message' => 'Added to wishlist']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to add item']);
        }
    }
    exit();
}

// Remove from Wishlist
if ($method === 'DELETE') {
    // Read body for DELETE request often tricky in PHP, simpler to use query param or parse input
    // Trying query string first ?id=123
    $product_id = (int)($_GET['id'] ?? 0);

    // Backup: try reading input stream if not in query
    if ($product_id === 0) {
        $data = json_decode(file_get_contents('php://input'), true);
        $product_id = (int)($data['product_id'] ?? 0);
    }

    if ($product_id > 0) {
        $stmt = $db->prepare("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?");
        if ($stmt->execute([$user_id, $product_id])) {
             echo json_encode(['success' => true, 'message' => 'Removed from wishlist']);
        } else {
             echo json_encode(['success' => false, 'message' => 'Failed to remove item']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Invalid product ID']);
    }
    exit();
}

?>
