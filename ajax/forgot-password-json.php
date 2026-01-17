<?php
header('Content-Type: application/json');
require_once '../config/database.php';

// Allow CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $email = sanitize_input($data['email'] ?? '');
    
    if (empty($email)) {
        $response['message'] = 'Please enter your email address';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $response['message'] = 'Please enter a valid email address';
    } else {
        $db = Database::getInstance()->getConnection();
        
        // Check if user exists
        $stmt = $db->prepare("SELECT user_id, full_name FROM users WHERE email = ? AND is_active = 1");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if ($user) {
            // Generate reset token
            $token = bin2hex(random_bytes(32));
            $expires = date('Y-m-d H:i:s', strtotime('+1 hour'));
            
            // Store reset token
            $stmt = $db->prepare("INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE token = VALUES(token), expires_at = VALUES(expires_at)");
            
            if ($stmt->execute([$email, $token, $expires])) {
                // In a real app, send actual email. For demo/dev, returning the link.
                $reset_link = "http://localhost:3000/reset-password?token=" . $token;
                
                $response['success'] = true;
                $response['message'] = 'Password reset link generated successfully.';
                $response['debug_link'] = $reset_link; // Remove in production
                
                // Simulate email sending delay
                // sleep(1);
            } else {
                $response['message'] = 'Failed to generate reset token. Please try again.';
            }
        } else {
            // Security: Don't reveal if email exists, but for UX we might say "If account exists..."
            // For now matching PHP behavior:
            $response['message'] = 'No account found with that email address';
        }
    }
} else {
    $response['message'] = 'Invalid request method';
}

echo json_encode($response);
?>
