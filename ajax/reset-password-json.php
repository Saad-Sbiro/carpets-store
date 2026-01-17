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
    $token = sanitize_input($data['token'] ?? '');
    $password = $data['password'] ?? '';
    // $confirm_password = $data['confirm_password'] ?? ''; // Validation handled on frontend or below

    if (empty($token)) {
        $response['message'] = 'Missing reset token';
    } elseif (empty($password)) {
        $response['message'] = 'Password is required';
    } elseif (strlen($password) < 8) {
        $response['message'] = 'Password must be at least 8 characters long';
    } else {
        $db = Database::getInstance()->getConnection();
        
        // Check if token is valid and not expired
        $stmt = $db->prepare("SELECT email FROM password_resets WHERE token = ? AND expires_at > NOW()");
        $stmt->execute([$token]);
        $reset = $stmt->fetch();
        
        if (!$reset) {
            $response['message'] = 'Invalid or expired reset token';
        } else {
            $email = $reset['email'];
            
            // Update password
            $hashed_password = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $db->prepare("UPDATE users SET password = ? WHERE email = ?");
            
            if ($stmt->execute([$hashed_password, $email])) {
                // Delete reset token
                $stmt = $db->prepare("DELETE FROM password_resets WHERE token = ?");
                $stmt->execute([$token]);
                
                $response['success'] = true;
                $response['message'] = 'Password updated successfully!';
            } else {
                $response['message'] = 'Failed to update password. Please try again.';
            }
        }
    }
} else {
    $response['message'] = 'Invalid request method';
}

echo json_encode($response);
?>
