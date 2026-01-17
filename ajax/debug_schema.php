<?php
// Use __DIR__ to ensure we find the config file relative to this script
require_once __DIR__ . '/../config/database.php';

try {
    $db = Database::getInstance()->getConnection();
    echo "Successfully connected to DB.\n";
    
    // Check reviews table columns
    echo "Columns in 'reviews' table:\n";
    $stmt = $db->query("DESCRIBE reviews");
    $columns = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    foreach ($columns as $col) {
        echo $col['Field'] . " (" . $col['Type'] . ")\n";
    }
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
