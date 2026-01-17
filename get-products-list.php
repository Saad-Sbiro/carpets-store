<?php
/**
 * API Endpoint: Get Products List (Filtered & Paginated)
 * Returns JSON data for React ProductsPage
 */
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$db = Database::getInstance()->getConnection();

try {
    // Get filters
    $category_slug = $_GET['category'] ?? '';
    $search = $_GET['search'] ?? '';
    $min_price = $_GET['min_price'] ?? 0;
    $max_price = $_GET['max_price'] ?? 10000;
    $sort = $_GET['sort'] ?? 'newest';
    $color = $_GET['color'] ?? '';
    $material = $_GET['material'] ?? '';

    // Build query
    // MODIFIED: Removed "p.stock_quantity > 0" so sold out items are visible
    $where_conditions = ["p.is_active = 1"];
    $params = [];

    if ($category_slug) {
        $where_conditions[] = "c.category_slug = :category_slug";
        $params[':category_slug'] = $category_slug;
    }

    if ($search) {
        $where_conditions[] = "(p.product_name LIKE :s1 OR p.description LIKE :s2 OR p.material LIKE :s3 OR p.pattern LIKE :s4)";
        $params[':s1'] = "%$search%";
        $params[':s2'] = "%$search%";
        $params[':s3'] = "%$search%";
        $params[':s4'] = "%$search%";
    }

    if ($min_price > 0) {
        $where_conditions[] = "p.price >= :min_price";
        $params[':min_price'] = $min_price;
    }

    if ($max_price < 10000 && $max_price > 0) {
        $where_conditions[] = "p.price <= :max_price";
        $params[':max_price'] = $max_price;
    }

    if ($color) {
        $where_conditions[] = "p.color LIKE :color";
        $params[':color'] = "%$color%";
    }

    if ($material) {
        $where_conditions[] = "p.material LIKE :material";
        $params[':material'] = "%$material%";
    }

    // Sorting
    $order_by = match($sort) {
        'price_low' => 'p.price ASC',
        'price_high' => 'p.price DESC',
        'name' => 'p.product_name ASC',
        'popular' => 'p.views_count DESC',
        default => 'p.created_at DESC'
    };

    $where_clause = implode(' AND ', $where_conditions);

    // Get total count
    $count_sql = "SELECT COUNT(*) as total FROM products p 
                  LEFT JOIN categories c ON p.category_id = c.category_id 
                  WHERE $where_clause";
    $count_stmt = $db->prepare($count_sql);
    foreach ($params as $key => $value) {
        $count_stmt->bindValue($key, $value);
    }
    $count_stmt->execute();
    $total_products = $count_stmt->fetch()['total'];

    // Pagination
    $per_page = 12;
    $page = isset($_GET['page']) ? (int)$_GET['page'] : 1;
    $offset = ($page - 1) * $per_page;
    $total_pages = ceil($total_products / $per_page);

    // Get products
    // MODIFIED: Added avg_rating and review_count subqueries
    $sql = "SELECT p.*, pi.image_url, c.category_name, c.category_slug as cat_slug,
            (SELECT COALESCE(AVG(rating), 0) FROM product_reviews WHERE product_id = p.product_id AND is_verified = 1) as avg_rating,
            (SELECT COUNT(*) FROM product_reviews WHERE product_id = p.product_id AND is_verified = 1) as review_count
            FROM products p
            LEFT JOIN product_images pi ON p.product_id = pi.product_id AND pi.is_primary = 1
            LEFT JOIN categories c ON p.category_id = c.category_id
            WHERE $where_clause
            ORDER BY $order_by
            LIMIT :limit OFFSET :offset";

    $stmt = $db->prepare($sql);
    foreach ($params as $key => $value) {
        $stmt->bindValue($key, $value);
    }
    $stmt->bindValue(':limit', $per_page, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
    $stmt->execute();
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Get filter options (categories, colors, materials) for the frontend sidebar
    // Categories
    $cat_stmt = $db->query("SELECT category_name, category_slug FROM categories WHERE is_active = 1 ORDER BY display_order");
    $categories = $cat_stmt->fetchAll(PDO::FETCH_ASSOC);

    // Colors
    $colors_stmt = $db->query("SELECT DISTINCT color FROM products WHERE color IS NOT NULL AND color != '' ORDER BY color");
    $colors = $colors_stmt->fetchAll(PDO::FETCH_COLUMN);

    // Materials
    $materials_stmt = $db->query("SELECT DISTINCT material FROM products WHERE material IS NOT NULL AND material != '' ORDER BY material");
    $materials = $materials_stmt->fetchAll(PDO::FETCH_COLUMN);

    echo json_encode([
        'success' => true,
        'products' => $products,
        'pagination' => [
            'current_page' => $page,
            'total_pages' => $total_pages,
            'total_products' => $total_products,
            'per_page' => $per_page
        ],
        'filters' => [
            'categories' => $categories,
            'colors' => $colors,
            'materials' => $materials
        ]
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
