<?php
header('Content-Type: application/json');

// Define a safe way to check maintenance without full app load if possible, 
// or just include the file that defines the constant.
// Assuming maintenance.php has the config or config/database.php has it.
// Let's create a simple standalone check or reuse.

// For now, we'll mimic the check based on a file or variable.
// Since maintenance.php defines the constant but also has HTML output, we shouldn't include it directly 
// unless we refactor. 
// Instead, let's assume we can read a config file or checking a specific constant.

// Checking if we can grab MAINTENANCE_MODE from a config file.
// If it's hardcoded in maintenance.php as `define('MAINTENANCE_MODE', false);`, we need to parse it or duplicate logic.
// A better app structure would have this in config/app.php.

// Let's try to include maintenance.php but buffer output to suppress HTML if it triggers.
// However, maintenance.php executes logic immediately.
// Safer approach: Check for a maintenance flag file or DB setting.
// Given the existing code uses `define('MAINTENANCE_MODE', false);` at top of maintenance.php:

$maintenance_file = '../maintenance.php';
$is_maintenance_mode = false;

if (file_exists($maintenance_file)) {
    $content = file_get_contents($maintenance_file);
    if (preg_match("/define\('MAINTENANCE_MODE',\s*(true|false)\);/i", $content, $matches)) {
        $is_maintenance_mode = strtolower($matches[1]) === 'true';
    }
}

// Allow CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

echo json_encode([
    'maintenance_mode' => $is_maintenance_mode,
    'timestamp' => time()
]);
?>
