<?php
require_once '../config/database.php';

header('Content-Type: application/json');

$db = Database::getInstance()->getConnection();

// Debug: Check what we're receiving
if (empty($_POST)) {
    // Check if data was sent as raw JSON instead
    $input = file_get_contents('php://input');
    if (!empty($input)) {
        parse_str($input, $_POST);
    }
}

$action = isset($_POST['action']) ? trim($_POST['action']) : '';

// Log for debugging (remove in production)
error_log("Cart AJAX - Action: " . $action . " | POST data: " . json_encode($_POST));

try {
    switch ($action) {
        case 'add':
            $product_id = (int)($_POST['product_id'] ?? 0);
            $quantity = 1; // Always 1 for handmade carpets
            
            if ($product_id <= 0) {
                throw new Exception('Invalid product');
            }
            
            // Check product exists and has stock
            $stmt = $db->prepare("SELECT stock_quantity, product_name FROM products WHERE product_id = ? AND is_active = 1");
            $stmt->execute([$product_id]);
            $product = $stmt->fetch();
            
            if (!$product) {
                throw new Exception('Product not found');
            }
            
            if ($product['stock_quantity'] < 1) {
                throw new Exception('Product out of stock');
            }
            
            // Add to cart
            if (is_logged_in()) {
                // Logged in user - database cart
                $user_id = $_SESSION['user_id'];
                
                // Check if already in cart
                $stmt = $db->prepare("SELECT cart_id, quantity FROM cart WHERE user_id = ? AND product_id = ?");
                $stmt->execute([$user_id, $product_id]);
                $cart_item = $stmt->fetch();
                
                if ($cart_item) {
                    // Update quantity
                    $new_quantity = $cart_item['quantity'] + $quantity;
                    if ($new_quantity > $product['stock_quantity']) {
                        throw new Exception('Cannot add more items than available stock');
                    }
                    $stmt = $db->prepare("UPDATE cart SET quantity = ?, updated_at = NOW() WHERE cart_id = ?");
                    $stmt->execute([$new_quantity, $cart_item['cart_id']]);
                } else {
                    // Insert new
                    $stmt = $db->prepare("INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)");
                    $stmt->execute([$user_id, $product_id, $quantity]);
                }
                
                // Get cart count
                $stmt = $db->prepare("SELECT COUNT(*) FROM cart WHERE user_id = ?");
                $stmt->execute([$user_id]);
                $cart_count = $stmt->fetchColumn();
                
            } else {
                // Guest user - session cart
                if (!isset($_SESSION['cart'])) {
                    $_SESSION['cart'] = [];
                }
                
                if (isset($_SESSION['cart'][$product_id])) {
                    $_SESSION['cart'][$product_id] += $quantity;
                    if ($_SESSION['cart'][$product_id] > $product['stock_quantity']) {
                        throw new Exception('Cannot add more items than available stock');
                    }
                } else {
                    $_SESSION['cart'][$product_id] = $quantity;
                }
                
                $cart_count = count($_SESSION['cart']);
            }
            
            echo json_encode([
                'success' => true,
                'message' => 'Product added to cart',
                'cart_count' => $cart_count
            ]);
            break;
            
        case 'update':
            $cart_id = (int)($_POST['cart_id'] ?? 0);
            $quantity = 1; // Always 1 for handmade carpets
            
            if ($cart_id <= 0) {
                throw new Exception('Invalid cart item');
            }
            
            if (!is_logged_in()) {
                throw new Exception('Please login to update cart');
            }
            
            $user_id = $_SESSION['user_id'];
            
            // Get product stock
            $stmt = $db->prepare("
                SELECT p.stock_quantity 
                FROM cart c 
                JOIN products p ON c.product_id = p.product_id 
                WHERE c.cart_id = ? AND c.user_id = ?
            ");
            $stmt->execute([$cart_id, $user_id]);
            $product = $stmt->fetch();
            
            if (!$product) {
                throw new Exception('Cart item not found');
            }
            
            if ($product['stock_quantity'] < 1) {
                throw new Exception('Product out of stock');
            }
            
            // Always set quantity to 1
            $stmt = $db->prepare("UPDATE cart SET quantity = 1, updated_at = NOW() WHERE cart_id = ? AND user_id = ?");
            $stmt->execute([$cart_id, $user_id]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Cart updated'
            ]);
            break;
            
        case 'remove':
            $cart_id = (int)($_POST['cart_id'] ?? 0);
            
            if ($cart_id <= 0) {
                throw new Exception('Invalid cart item');
            }
            
            if (!is_logged_in()) {
                throw new Exception('Please login to remove items');
            }
            
            $user_id = $_SESSION['user_id'];
            $stmt = $db->prepare("DELETE FROM cart WHERE cart_id = ? AND user_id = ?");
            $stmt->execute([$cart_id, $user_id]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Item removed from cart'
            ]);
            break;

        case 'update_session':
            // Guest cart: update quantity in session (always 1)
            $product_id = (int)($_POST['product_id'] ?? 0);
            $quantity = 1; // Always 1 for handmade carpets

            if ($product_id <= 0) {
                throw new Exception('Invalid product');
            }

            // Validate product exists and stock
            $stmt = $db->prepare("SELECT stock_quantity FROM products WHERE product_id = ? AND is_active = 1");
            $stmt->execute([$product_id]);
            $product = $stmt->fetch();
            if (!$product) {
                throw new Exception('Product not found');
            }
            if ((int)$product['stock_quantity'] < 1) {
                throw new Exception('Product out of stock');
            }

            if (!isset($_SESSION['cart'])) {
                $_SESSION['cart'] = [];
            }
            $_SESSION['cart'][$product_id] = $quantity;

            echo json_encode([
                'success' => true,
                'message' => 'Cart updated'
            ]);
            break;

        case 'remove_session':
            // Guest cart: remove item from session
            $product_id = (int)($_POST['product_id'] ?? 0);
            if ($product_id <= 0) {
                throw new Exception('Invalid product');
            }
            if (isset($_SESSION['cart'][$product_id])) {
                unset($_SESSION['cart'][$product_id]);
            }
            echo json_encode([
                'success' => true,
                'message' => 'Item removed from cart'
            ]);
            break;
            
        case 'get_count':
            $count = get_cart_count();
            echo json_encode([
                'success' => true,
                'count' => $count
            ]);
            break;
            
        default:
            throw new Exception('Invalid action');
    }
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>