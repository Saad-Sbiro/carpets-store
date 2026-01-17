<?php
require_once '../../config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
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
$method = $_SERVER['REQUEST_METHOD'];

// --- GET Orders ---
if ($method === 'GET') {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

    if ($id > 0) {
        // Single Order Details
        $stmt = $db->prepare("
            SELECT o.*, o.order_status as status, u.full_name, u.email, u.phone,
            (SELECT COUNT(*) FROM order_items WHERE order_id = o.order_id) as item_count
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.user_id
            WHERE o.order_id = ?
        ");
        $stmt->execute([$id]);
        $order = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($order) {
            // Fetch items with review information
            $itemsStmt = $db->prepare("
                SELECT oi.*, oi.unit_price as price, p.product_name, p.product_slug, 
                oi.review_token, oi.review_submitted,
                (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as product_image
                FROM order_items oi
                JOIN products p ON oi.product_id = p.product_id
                WHERE oi.order_id = ?
            ");
            $itemsStmt->execute([$id]);
            $order['items'] = $itemsStmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode(['order' => $order]);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Order not found']);
        }
    } else {
        // List Orders
        $q = trim($_GET['q'] ?? '');
        $where = [];
        $params = [];
        
        if ($q) {
            $where[] = '(o.order_id LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)';
            $params[] = "%$q%";
            $params[] = "%$q%";
            $params[] = "%$q%";
        }
        
        $where_sql = $where ? ('WHERE ' . implode(' AND ', $where)) : '';
        
        $stmt = $db->prepare("
            SELECT o.*, o.order_status as status, u.full_name, u.email,
            (SELECT COUNT(*) FROM order_items WHERE order_id = o.order_id) as item_count
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.user_id
            $where_sql
            ORDER BY o.created_at DESC
        ");
        $stmt->execute($params);
        $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['orders' => $orders]);
    }
    exit;
}

// --- POST Update Status ---
if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $order_id = $input['order_id'] ?? $_POST['order_id'] ?? 0;
    $status = $input['status'] ?? $_POST['status'] ?? '';
    
    $allowed_statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    
    if (!$order_id || !in_array($status, $allowed_statuses)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid order ID or status']);
        exit;
    }
    
    $stmt = $db->prepare("UPDATE orders SET order_status = ?, updated_at = NOW() WHERE order_id = ?");
    if ($stmt->execute([$status, $order_id])) {
        // Optional: Send email notification here
        echo json_encode(['success' => true, 'message' => 'Order status updated']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to update order status']);
    }
    exit;
}
