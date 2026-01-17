<?php
/**
 * API Endpoint: Get Cart Items
 * Returns JSON data for React CartPage
 */
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$db = Database::getInstance()->getConnection();
$cart_items = [];
$subtotal = 0;

try {
    if (is_logged_in()) {
        // Get from database
        $stmt = $db->prepare("
            SELECT c.cart_id, c.product_id, c.quantity, 
                   p.product_name, p.price, p.sale_price, p.stock_quantity, c.added_at,
                   (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as image_url
            FROM cart c
            JOIN products p ON c.product_id = p.product_id
            WHERE c.user_id = ?
            ORDER BY c.added_at DESC
        ");
        $stmt->execute([$_SESSION['user_id']]);
        $cart_items = $stmt->fetchAll(PDO::FETCH_ASSOC);
    } elseif (isset($_SESSION['cart']) && !empty($_SESSION['cart'])) {
        // Get from session
        $product_ids = array_keys($_SESSION['cart']);
        
        if (!empty($product_ids)) {
            $placeholders = str_repeat('?,', count($product_ids) - 1) . '?';
            
            $stmt = $db->prepare("
                SELECT p.product_id, p.product_name, p.price, p.sale_price, p.stock_quantity,
                       (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as image_url
                FROM products p
                WHERE p.product_id IN ($placeholders)
            ");
            $stmt->execute($product_ids);
            $products = $stmt->fetchAll(PDO::FETCH_ASSOC | PDO::FETCH_GROUP);
            
            // Map session cart to product details
            foreach ($_SESSION['cart'] as $product_id => $quantity) {
                if (isset($products[$product_id])) {
                    $product = $products[$product_id][0];
                    $cart_items[] = [
                        'cart_id' => null, // Session items have no cart_id
                        'product_id' => $product_id,
                        'quantity' => $quantity,
                        'product_name' => $product['product_name'],
                        'price' => $product['price'],
                        'sale_price' => $product['sale_price'],
                        'stock_quantity' => $product['stock_quantity'],
                        'image_url' => $product['image_url'],
                        'added_at' => null
                    ];
                }
            }
        }
    }

    // Calculate totals and format for frontend
    $formatted_items = [];
    foreach ($cart_items as $item) {
        $price = $item['sale_price'] ?? $item['price'];
        $subtotal += $price * $item['quantity'];
        
        $formatted_items[] = [
            'cart_id' => $item['cart_id'],
            'product_id' => $item['product_id'],
            'product_name' => $item['product_name'],
            'image_url' => $item['image_url'] ? $item['image_url'] : 'assets/img/placeholder.jpg',
            'price' => (float)$item['price'],
            'sale_price' => $item['sale_price'] ? (float)$item['sale_price'] : null,
            'current_price' => (float)$price,
            'quantity' => (int)$item['quantity'],
            'stock_quantity' => (int)$item['stock_quantity'],
            'total' => (float)($price * $item['quantity'])
        ];
    }

    echo json_encode([
        'success' => true,
        'items' => $formatted_items,
        'subtotal' => $subtotal,
        'shipping' => 0, // Free shipping
        'total' => $subtotal // + shipping
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
