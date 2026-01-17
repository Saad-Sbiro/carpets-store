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

if (!is_logged_in() || !is_admin()) {
    http_response_code(403);
    echo json_encode(['error' => 'Unauthorized access']);
    exit;
}

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// --- DELETE Category ---
if ($method === 'DELETE' || ($method === 'POST' && $action === 'delete')) {
    $id = $_GET['id'] ?? null;
    if (!$id && $method === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $input['id'] ?? $_POST['id'] ?? null;
    }

    if (!$id) {
        http_response_code(400); 
        echo json_encode(['error' => 'Category ID required']);
        exit;
    }

    // Check if category has products
    $check = $db->prepare("SELECT COUNT(*) as count FROM products WHERE category_id = ?");
    $check->execute([$id]);
    $has_products = $check->fetch()['count'] > 0;
    
    if ($has_products) {
        http_response_code(400); 
        echo json_encode(['error' => 'Cannot delete category with associated products. Please reassign or delete products first.']);
    } else {
        $stmt = $db->prepare("DELETE FROM categories WHERE category_id = ?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true, 'message' => 'Category deleted successfully']);
    }
    exit;
}

// --- SAVE (Create/Update) Category ---
if ($method === 'POST') {
    $category_id = (int)($_POST['category_id'] ?? 0);
    $category_name = sanitize_input($_POST['category_name'] ?? '');
    $description = sanitize_input($_POST['description'] ?? '');
    
    if (!$category_name) {
        http_response_code(400);
        echo json_encode(['error' => 'Category Name is required']);
        exit;
    }

    // Generate slug
    $slug = strtolower(preg_replace('/[^a-z0-9]+/i', '-', $category_name));

    try {
        if ($category_id > 0) {
            // Update
            $sql = "UPDATE categories SET category_name=?, category_slug=?, description=? WHERE category_id = ?";
            $stmt = $db->prepare($sql);
            $stmt->execute([$category_name, $slug, $description, $category_id]);
            $message = 'Category updated successfully';
        } else {
            // Create
            $sql = "INSERT INTO categories (category_name, category_slug, description) VALUES (?, ?, ?)";
            $stmt = $db->prepare($sql);
            $stmt->execute([$category_name, $slug, $description]);
            $category_id = $db->lastInsertId();
            $message = 'Category created successfully';
        }

        // Handle Image Upload (Optional for categories)
        if (!empty($_FILES['image']['name']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
             $uploadDir = realpath(__DIR__ . '/../../assets');
             if (!$uploadDir) $uploadDir = __DIR__ . '/../../assets';
             
             $subDir = '/uploads/categories';
             if (!is_dir($uploadDir . $subDir)) {
                 @mkdir($uploadDir . $subDir, 0777, true);
             }
             
             $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION) ?: 'jpg';
             $safeExt = strtolower(preg_replace('/[^a-z0-9]/i', '', $ext));
             $newName = 'cat_' . $category_id . '_' . time() . '.' . $safeExt;
             $destAbs = $uploadDir . $subDir . '/' . $newName;
             $destRel = 'assets' . $subDir . '/' . $newName;
             
             if (move_uploaded_file($_FILES['image']['tmp_name'], $destAbs)) {
                 $db->prepare("UPDATE categories SET image_url = ? WHERE category_id = ?")->execute([$destRel, $category_id]);
             }
        }

        echo json_encode(['success' => true, 'message' => $message, 'category_id' => $category_id]);

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
    exit;
}

// --- GET Categories ---
if ($method === 'GET') {
    $stmt = $db->query("SELECT * FROM categories ORDER BY category_name ASC");
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['categories' => $categories]);
    exit;
}
