<?php
/**
 * Google OAuth Callback Handler
 * Handles the redirect from Google after user authorization
 */

require_once 'config/database.php';
require_once 'config/google-oauth.php';

// Check if we have an authorization code
if (!isset($_GET['code'])) {
    // No code, redirect to login with error
    header('Location: /login?error=google_auth_failed');
    exit;
}

// Verify state parameter (CSRF protection)
if (!isset($_GET['state']) || !verify_csrf_token($_GET['state'])) {
    header('Location: /login?error=invalid_state');
    exit;
}

try {
    // Exchange code for access token
    $tokenData = getGoogleAccessToken($_GET['code']);
    
    if (!$tokenData || !isset($tokenData['access_token'])) {
        throw new Exception('Failed to get access token from Google');
    }
    
    // Get user information
    $userInfo = getGoogleUserInfo($tokenData['access_token']);
    
    if (!$userInfo) {
        throw new Exception('Failed to get user information from Google');
    }
    
    // Handle login/registration
    handleGoogleLogin($userInfo);
    
    // Success! Redirect to appropriate page
    $redirect = $_SESSION['redirect_after_login'] ?? '/account';
    unset($_SESSION['redirect_after_login']);
    
    header('Location: ' . $redirect);
    exit;
    
} catch (Exception $e) {
    error_log("Google OAuth error: " . $e->getMessage());
    $msg = urlencode($e->getMessage());
    header("Location: /login?error=google_login_failed&msg=$msg");
    exit;
}
?>
