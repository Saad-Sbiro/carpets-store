<?php
// Database Configuration
// Load environment configuration
require_once __DIR__ . '/environment.php';

// Database Configuration
define('DB_HOST', Environment::get('DB_HOST', 'localhost'));
define('DB_USER', Environment::get('DB_USER', 'root'));
define('DB_PASS', Environment::get('DB_PASS', ''));
define('DB_NAME', Environment::get('DB_NAME', 'moroccan_carpets'));

// Site Configuration
define('SITE_NAME', 'Carpet Brothers');
define('SITE_TAGLINE', 'Authentic Handwoven Moroccan Carpets & Rugs');
define('SITE_DESCRIPTION', 'Discover authentic handwoven Moroccan carpets and traditional Berber rugs. Carpet Brothers offers premium quality carpets directly from Moroccan artisans.');
define('SITE_KEYWORDS', 'carpet brothers, brothers carpets, moroccan carpets, traditional moroccan carpets, berber rugs, handwoven carpets, moroccan rugs, authentic moroccan carpets, beni ourain, kilim rugs');
define('SITE_URL', 'https://carpetsbrothers.com');
define('ADMIN_EMAIL', 'contact@carpetbrothers.com');

// Security
define('ENCRYPTION_KEY', 'your-secret-encryption-key-change-this');
session_start();

// Database Connection Class
class Database {
    private static $instance = null;
    private $conn;
    
    private function __construct() {
        try {
            $this->conn = new PDO(
                "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
                DB_USER,
                DB_PASS,
                array(
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                    PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
                )
            );
        } catch(PDOException $e) {
            // Production Error Handling: Return JSON instead of breaking the app with HTML
            if (!headers_sent()) {
                header('Content-Type: application/json');
            }
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Database connection failed',
                'debug' => (DB_HOST === 'localhost') ? $e->getMessage() : 'Production connection error'
            ]);
            exit();
        }
    }
    
    public static function getInstance() {
        if (!self::$instance) {
            self::$instance = new Database();
        }
        return self::$instance;
    }
    
    public function getConnection() {
        return $this->conn;
    }
    
    private function __clone() {}
    
    public function __wakeup() {
        throw new Exception("Cannot unserialize singleton");
    }
}

// Helper Functions
function sanitize_input($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

function is_logged_in() {
    return isset($_SESSION['user_id']) && !empty($_SESSION['user_id']);
}

function is_admin() {
    return isset($_SESSION['user_type']) && $_SESSION['user_type'] === 'admin';
}

function redirect($url) {
    header("Location: " . $url);
    exit();
}

function set_message($message, $type = 'success') {
    $_SESSION['message'] = $message;
    $_SESSION['message_type'] = $type;
}

function display_message() {
    if (isset($_SESSION['message'])) {
        $message = $_SESSION['message'];
        $type = $_SESSION['message_type'] ?? 'success';
        unset($_SESSION['message']);
        unset($_SESSION['message_type']);
        return "<div class='alert alert-{$type}'>{$message}</div>";
    }
    return '';
}

function format_price($price) {
    // Use new currency system
    return format_price_with_currency($price);
}

function get_cart_count() {
    if (is_logged_in()) {
        // Get count from database for logged-in users
        try {
            $db = Database::getInstance()->getConnection();
            $stmt = $db->prepare("SELECT COUNT(*) FROM cart WHERE user_id = ?");
            $stmt->execute([$_SESSION['user_id']]);
            return (int)$stmt->fetchColumn();
        } catch (Exception $e) {
            return 0;
        }
    } else {
        // Get count from session for guest users
        if (!isset($_SESSION['cart'])) {
            return 0;
        }
        return count($_SESSION['cart']);
    }
}

function generate_csrf_token() {
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verify_csrf_token($token) {
    return isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}

function generate_order_number() {
    return 'ORD-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -6));
}

function get_session_id() {
    if (!isset($_SESSION['session_id'])) {
        $_SESSION['session_id'] = session_id();
    }
    return $_SESSION['session_id'];
}

// Include currency system
require_once __DIR__ . '/currency.php';

// Include PayPal configuration
require_once __DIR__ . '/paypal.php';
?>