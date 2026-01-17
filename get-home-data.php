<?php
/**
 * API Endpoint: Get Home Page Data
 * Returns JSON data for React HomePage (Hero Slides, Categories)
 */
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require_once __DIR__ . '/config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$db = Database::getInstance()->getConnection();

try {
    // Fetch hero slides
    $stmt = $db->query("SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY display_order ASC");
    $hero_slides = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Fetch categories
    $stmt = $db->prepare("SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order");
    $stmt->execute();
    $categories = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'hero_slides' => $hero_slides,
        'categories' => $categories
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
