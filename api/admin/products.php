<?php
require_once '../../config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); 
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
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

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// --- DELETE Product ---
// --- DELETE Product ---
if ($method === 'DELETE' || ($method === 'POST' && $action === 'delete')) {
    try {
        // Determine ID from query or body
        $id = $_GET['id'] ?? null;
        $force = isset($_GET['force']) && $_GET['force'] === 'true';
        
        if (!$id && $method === 'POST') {
            $input = json_decode(file_get_contents('php://input'), true);
            $id = $input['id'] ?? $_POST['id'] ?? null;
            $force = ($input['force'] ?? $_POST['force'] ?? false) === true;
        }

        if (!$id) {
            http_response_code(400); 
            echo json_encode(['error' => 'Product ID required']);
            exit;
        }

        // Check for usage in orders and carts
        $checkOrders = $db->prepare("SELECT COUNT(*) as count FROM order_items WHERE product_id = ?");
        $checkOrders->execute([$id]);
        $orderCount = $checkOrders->fetch()['count'];

        $checkCarts = $db->prepare("SELECT COUNT(*) as count FROM cart WHERE product_id = ?");
        $checkCarts->execute([$id]);
        $cartCount = $checkCarts->fetch()['count'];
        
        // If used and NOT forced, ask for confirmation
        if (($orderCount > 0 || $cartCount > 0) && !$force) {
            http_response_code(409); // Conflict
            echo json_encode([
                'error' => 'Product is in use',
                'error_code' => 'requires_confirmation',
                'message' => "This product is in $cartCount cart(s) and $orderCount order(s). Deleting it will remove it from all users' carts and history. Are you sure you want to force delete?",
                'stats' => ['carts' => $cartCount, 'orders' => $orderCount]
            ]);
            exit;
        }

        // Safe to delete (or forced) - Clear related tables
        $db->beginTransaction();
        
        // Delete images
        $db->prepare("DELETE FROM product_images WHERE product_id = ?")->execute([$id]);
        
        // Delete dependencies
        $db->prepare("DELETE FROM cart WHERE product_id = ?")->execute([$id]);
        $db->prepare("DELETE FROM wishlist WHERE product_id = ?")->execute([$id]);
        
        // If force deleting orders too (Use with caution!)
        if ($force && $orderCount > 0) {
             $db->prepare("DELETE FROM order_items WHERE product_id = ?")->execute([$id]);
        }
        
        // Finally delete product
        $stmt = $db->prepare("DELETE FROM products WHERE product_id = ?");
        $stmt->execute([$id]);
        
        $db->commit();
        echo json_encode(['success' => true, 'message' => 'Product deleted successfully']);
        
    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
    }
    exit;
}

// --- SAVE (Create/Update) Product ---
if ($method === 'POST') {
    $product_id = (int)($_POST['product_id'] ?? 0);
    $category_id = (int)($_POST['category_id'] ?? 0);
    $product_name = sanitize_input($_POST['product_name'] ?? '');
    $price = (float)($_POST['price'] ?? 0);
    $sale_price = isset($_POST['sale_price']) && $_POST['sale_price'] !== '' ? (float)$_POST['sale_price'] : null;
    $stock_quantity = (int)($_POST['stock_quantity'] ?? 999);
    $is_active = isset($_POST['is_active']) && ($_POST['is_active'] === 'true' || $_POST['is_active'] === '1') ? 1 : 0;
    $is_featured = isset($_POST['is_featured']) && ($_POST['is_featured'] === 'true' || $_POST['is_featured'] === '1') ? 1 : 0;
    $description = $_POST['description'] ?? '';
    $detailed_description = $_POST['detailed_description'] ?? '';
    $dimensions = sanitize_input($_POST['dimensions'] ?? '');
    $weight = isset($_POST['weight']) && $_POST['weight'] !== '' ? (float)$_POST['weight'] : null;
    $material = sanitize_input($_POST['material'] ?? '');
    $color = sanitize_input($_POST['color'] ?? '');
    $origin = sanitize_input($_POST['origin'] ?? 'Morocco');
    $pattern = ''; // unused field

    try {
        if ($product_id > 0) {
            // Update
            $sql = "UPDATE products SET category_id=?, product_name=?, price=?, sale_price=?, stock_quantity=?, description=?, detailed_description=?, dimensions=?, weight=?, material=?, pattern=?, color=?, origin=?, is_active=?, is_featured=? WHERE product_id = ?";
            $stmt = $db->prepare($sql);
            $stmt->execute([$category_id, $product_name, $price, $sale_price, $stock_quantity, $description, $detailed_description, $dimensions, $weight, $material, $pattern, $color, $origin, $is_active, $is_featured, $product_id]);
            $message = 'Product updated successfully';
        } else {
            // Create
            $slug = strtolower(preg_replace('/[^a-z0-9]+/i', '-', $product_name));
            $sql = "INSERT INTO products (category_id, product_name, product_slug, description, detailed_description, price, sale_price, stock_quantity, dimensions, weight, material, pattern, color, origin, is_active, is_featured, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())";
            $stmt = $db->prepare($sql);
            $stmt->execute([$category_id, $product_name, $slug, $description, $detailed_description, $price, $sale_price, $stock_quantity, $dimensions, $weight, $material, $pattern, $color, $origin, $is_active, $is_featured]);
            $product_id = $db->lastInsertId();
            $message = 'Product created successfully';
        }

        // Handle Multiple Image Upload
        if (isset($_FILES['images']) && !empty($_FILES['images']['name'][0])) {
            $uploadDir = realpath(__DIR__ . '/../../assets');
             if (!$uploadDir) $uploadDir = __DIR__ . '/../../assets';

            $subDir = '/uploads/products';
            if (!is_dir($uploadDir . $subDir)) {
                @mkdir($uploadDir . $subDir, 0777, true);
            }

            // Check if product already has a primary image
            $stmt = $db->prepare("SELECT COUNT(*) FROM product_images WHERE product_id = ? AND is_primary = 1");
            $stmt->execute([$product_id]);
            $hasPrimary = $stmt->fetchColumn() > 0;

            $fileCount = count($_FILES['images']['name']);
            
            for ($i = 0; $i < $fileCount; $i++) {
                if ($_FILES['images']['error'][$i] === UPLOAD_ERR_OK) {
                    $ext = pathinfo($_FILES['images']['name'][$i], PATHINFO_EXTENSION) ?: 'jpg';
                    $safeExt = strtolower(preg_replace('/[^a-z0-9]/i', '', $ext));
                    if (!in_array($safeExt, ['jpg','jpeg','png','webp','gif'])) continue;

                    $newName = 'prod_' . $product_id . '_' . time() . '_' . $i . '.' . $safeExt;
                    $destAbs = $uploadDir . $subDir . '/' . $newName;
                    $destRel = 'assets' . $subDir . '/' . $newName;

                    if (move_uploaded_file($_FILES['images']['tmp_name'][$i], $destAbs)) {
                        $is_primary = (!$hasPrimary && $i === 0) ? 1 : 0;
                        
                        $db->prepare("INSERT INTO product_images (product_id, image_url, is_primary, display_order, alt_text) VALUES (?, ?, ?, ?, ?)")
                           ->execute([$product_id, $destRel, $is_primary, ($i + 1), $product_name]);
                           
                        if ($is_primary) $hasPrimary = true;
                    }
                }
            }
        }

        echo json_encode(['success' => true, 'message' => $message, 'product_id' => $product_id]);

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
    exit;
}

// --- GET (List or Single) ---
if ($method === 'GET') {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

    if ($id > 0) {
        // Fetch single
        $stmt = $db->prepare("
            SELECT p.*, c.category_name, 
            (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as main_image
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.category_id
            WHERE p.product_id = ?
        ");
        $stmt->execute([$id]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($product) {
             echo json_encode(['product' => $product]);
        } else {
             http_response_code(404);
             echo json_encode(['error' => 'Product not found']);
        }
    } else {
        // List all
        $q = trim($_GET['q'] ?? '');
        $where = [];
        $params = [];
        if ($q) { 
            $where[] = '(p.product_name LIKE ? OR p.description LIKE ?)'; 
            $params[] = "%$q%"; 
            $params[] = "%$q%";
        }
        
        $where_sql = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

        $stmt = $db->prepare("
            SELECT p.*, c.category_name,
            (SELECT image_url FROM product_images WHERE product_id = p.product_id AND is_primary = 1 LIMIT 1) as image_url
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.category_id 
            $where_sql 
            ORDER BY p.created_at DESC
        ");
        $stmt->execute($params);
        $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Also fetch categories for the add/edit form
        $cats = $db->query("SELECT category_id, category_name FROM categories ORDER BY category_name")->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode(['products' => $products, 'categories' => $cats]);
    }
    exit;
}
