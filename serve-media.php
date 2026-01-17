<?php
/**
 * Secure Media Serving Script
 * Prevents direct access to uploaded files
 * Serves files through PHP with proper headers
 */

require_once 'config/database.php';

// Get requested file path
$file = isset($_GET['file']) ? $_GET['file'] : '';
$type = isset($_GET['type']) ? $_GET['type'] : '';

// Sanitize input
$file = basename($file); // Remove any directory traversal attempts
$type = preg_replace('/[^a-z_]/', '', $type); // Only allow letters and underscore

// Define allowed file types and directories
$allowed_types = [
    'video' => 'assets/uploads/videos/',
    'product' => 'assets/uploads/products/',
    'category' => 'assets/uploads/categories/',
    'custom_order' => 'assets/uploads/custom_orders/',
    'hero_slide' => 'assets/uploads/hero_slides/'
];

// Validate type
if (!isset($allowed_types[$type])) {
    http_response_code(403);
    die('Access denied: Invalid type');
}

// Build file path
$file_path = $allowed_types[$type] . $file;

// Check if file exists
if (!file_exists($file_path)) {
    http_response_code(404);
    die('File not found');
}

// Additional validation for videos - check if video exists in database
if ($type === 'video') {
    $db = Database::getInstance()->getConnection();
    $stmt = $db->prepare("SELECT video_id FROM videos WHERE video_file = ? AND is_active = 1");
    $stmt->execute([$file]);
    
    if ($stmt->rowCount() === 0) {
        http_response_code(403);
        die('Access denied: Video not available');
    }
}

// Additional validation for products - check if product exists in database
if ($type === 'product') {
    $db = Database::getInstance()->getConnection();
    $stmt = $db->prepare("SELECT image_id FROM product_images WHERE image_url LIKE ?");
    $stmt->execute(['%' . basename($file) . '%']);
    
    if ($stmt->rowCount() === 0) {
        http_response_code(403);
        die('Access denied: Image not available');
    }
}

// Get file info
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime_type = finfo_file($finfo, $file_path);
finfo_close($finfo);

// Security headers
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('X-XSS-Protection: 1; mode=block');

// Set appropriate content type
header('Content-Type: ' . $mime_type);

// For videos, add headers to prevent download
if ($type === 'video') {
    header('Content-Disposition: inline; filename="' . basename($file_path) . '"');
    header('Accept-Ranges: bytes');
    
    // Handle range requests for video streaming
    $file_size = filesize($file_path);
    $length = $file_size;
    $start = 0;
    $end = $file_size - 1;
    
    if (isset($_SERVER['HTTP_RANGE'])) {
        $c_start = $start;
        $c_end = $end;
        
        list(, $range) = explode('=', $_SERVER['HTTP_RANGE'], 2);
        if (strpos($range, ',') !== false) {
            header('HTTP/1.1 416 Requested Range Not Satisfiable');
            header("Content-Range: bytes $start-$end/$file_size");
            exit;
        }
        
        if ($range == '-') {
            $c_start = $file_size - substr($range, 1);
        } else {
            $range = explode('-', $range);
            $c_start = $range[0];
            $c_end = (isset($range[1]) && is_numeric($range[1])) ? $range[1] : $file_size;
        }
        
        $c_end = ($c_end > $end) ? $end : $c_end;
        if ($c_start > $c_end || $c_start > $file_size - 1 || $c_end >= $file_size) {
            header('HTTP/1.1 416 Requested Range Not Satisfiable');
            header("Content-Range: bytes $start-$end/$file_size");
            exit;
        }
        
        $start = $c_start;
        $end = $c_end;
        $length = $end - $start + 1;
        
        header('HTTP/1.1 206 Partial Content');
        header("Content-Range: bytes $start-$end/$file_size");
    }
    
    header("Content-Length: $length");
    
    // Open file and output content
    $fp = fopen($file_path, 'rb');
    fseek($fp, $start);
    
    $buffer = 1024 * 8;
    while (!feof($fp) && ($p = ftell($fp)) <= $end) {
        if ($p + $buffer > $end) {
            $buffer = $end - $p + 1;
        }
        echo fread($fp, $buffer);
        flush();
    }
    
    fclose($fp);
} else {
    // For images and other files
    header('Content-Length: ' . filesize($file_path));
    header('Cache-Control: public, max-age=31536000');
    readfile($file_path);
}

exit;
?>




