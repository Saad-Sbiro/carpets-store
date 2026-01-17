<?php
require_once '../../config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Auth Check
if (!is_logged_in() || !is_admin()) {
    http_response_code(403);
    echo json_encode(['error' => 'Unauthorized access']);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Total Orders
    $stmt = $db->query("SELECT COUNT(*) FROM orders");
    $totalOrders = $stmt->fetchColumn();
    
    // Total Revenue (Completed/Delivered orders)
    $stmt = $db->query("SELECT SUM(total_amount) FROM orders WHERE payment_status = 'completed' OR order_status = 'delivered'");
    $totalRevenue = $stmt->fetchColumn() ?: 0;
    
    // Total Products
    $stmt = $db->query("SELECT COUNT(*) FROM products");
    $totalProducts = $stmt->fetchColumn();
    
    // Total Customers
    $stmt = $db->query("SELECT COUNT(*) FROM users WHERE user_type = 'customer'");
    $totalCustomers = $stmt->fetchColumn();
    
    // Recent Orders (Last 5)
    $stmt = $db->query("
        SELECT o.order_id, o.created_at, o.total_amount, o.order_status as status, u.full_name as customer_name
        FROM orders o
        LEFT JOIN users u ON o.user_id = u.user_id
        ORDER BY o.created_at DESC
        LIMIT 5
    ");
    $recentOrders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'stats' => [
            'orders' => $totalOrders,
            'revenue' => $totalRevenue,
            'products' => $totalProducts,
            'customers' => $totalCustomers
        ],
        'recentOrders' => $recentOrders
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
