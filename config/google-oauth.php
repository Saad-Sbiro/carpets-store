<?php
/**
 * Google OAuth Configuration
 * Handles Google login integration
 */

// Include database config first to get SITE_URL
require_once __DIR__ . '/database.php';

// Google OAuth Credentials
define('GOOGLE_CLIENT_ID', Environment::get('GOOGLE_CLIENT_ID'));
define('GOOGLE_CLIENT_SECRET', Environment::get('GOOGLE_CLIENT_SECRET'));

// OAuth URLs
define('GOOGLE_AUTH_URL', 'https://accounts.google.com/o/oauth2/v2/auth');
define('GOOGLE_TOKEN_URL', 'https://oauth2.googleapis.com/token');
define('GOOGLE_USER_INFO_URL', 'https://www.googleapis.com/oauth2/v2/userinfo');

// Redirect URI (must match what you set in Google Console)
// For production: https://carpetbrothers.kesug.com/google-callback.php
// For local testing: http://localhost/htdocs/google-callback.php
define('GOOGLE_REDIRECT_URI', SITE_URL . '/google-callback.php');

// Scopes (what information we want from Google)
define('GOOGLE_SCOPES', 'email profile');

/**
 * Generate Google OAuth login URL
 */
function getGoogleLoginUrl() {
    $params = [
        'client_id' => GOOGLE_CLIENT_ID,
        'redirect_uri' => GOOGLE_REDIRECT_URI,
        'scope' => GOOGLE_SCOPES,
        'response_type' => 'code',
        'access_type' => 'offline',
        'prompt' => 'select_account',
        'state' => generate_csrf_token() // Security measure
    ];
    
    return GOOGLE_AUTH_URL . '?' . http_build_query($params);
}

/**
 * Exchange authorization code for access token
 */
function getGoogleAccessToken($code) {
    $ch = curl_init();
    
    curl_setopt($ch, CURLOPT_URL, GOOGLE_TOKEN_URL);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/x-www-form-urlencoded'
    ]);
    
    $data = [
        'client_id' => GOOGLE_CLIENT_ID,
        'client_secret' => GOOGLE_CLIENT_SECRET,
        'redirect_uri' => GOOGLE_REDIRECT_URI,
        'grant_type' => 'authorization_code',
        'code' => $code
    ];
    
    curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($data));
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200) {
        return json_decode($response, true);
    }
    
    return false;
}

/**
 * Get user information from Google
 */
function getGoogleUserInfo($accessToken) {
    $ch = curl_init();
    
    curl_setopt($ch, CURLOPT_URL, GOOGLE_USER_INFO_URL . '?access_token=' . $accessToken);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200) {
        return json_decode($response, true);
    }
    
    return false;
}

/**
 * Create or login user with Google data
 */
function handleGoogleLogin($userInfo) {
    if (!$userInfo) {
        throw new Exception("Google user info is empty.");
    }
    if (!isset($userInfo['email'])) {
        throw new Exception("Google account is missing an email address.");
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Check if user exists by email
    $stmt = $db->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$userInfo['email']]);
    $user = $stmt->fetch();
    
    if ($user) {
        // User exists, log them in
        $_SESSION['user_id'] = $user['user_id'];
        $_SESSION['full_name'] = $user['full_name'];
        $_SESSION['email'] = $user['email'];
        $_SESSION['user_type'] = $user['user_type'];
        $_SESSION['login_method'] = 'google';
        
        // Update google_id and profile_picture if missing
        if (empty($user['google_id']) || empty($user['profile_picture'])) {
            $stmt = $db->prepare("UPDATE users SET google_id = ?, profile_picture = ? WHERE user_id = ?");
            $stmt->execute([
                $userInfo['id'] ?? $user['google_id'],
                $userInfo['picture'] ?? $user['profile_picture'],
                $user['user_id']
            ]);
        }
        
        return [
            'success' => true,
            'message' => 'Welcome back!',
            'user' => $user
        ];
    } else {
        // Create new user
        $full_name = $userInfo['name'] ?? '';
        $email = $userInfo['email'];
        $google_id = $userInfo['id'] ?? '';
        $picture = $userInfo['picture'] ?? '';
        
        // Generate a valid username from email
        $username = explode('@', $email)[0];
        // Check if username already exists
        $stmt = $db->prepare("SELECT COUNT(*) FROM users WHERE username = ?");
        $stmt->execute([$username]);
        if ($stmt->fetchColumn() > 0) {
            $username .= rand(10, 99);
        }
        
        // Generate a random password (user won't need it with Google login)
        $password = bin2hex(random_bytes(16));
        $hashed_password = password_hash($password, PASSWORD_DEFAULT);
        
        try {
            $stmt = $db->prepare("
                INSERT INTO users (username, full_name, email, password, google_id, profile_picture, user_type, is_active, created_at) 
                VALUES (?, ?, ?, ?, ?, ?, 'customer', 1, NOW())
            ");
            $stmt->execute([$username, $full_name, $email, $hashed_password, $google_id, $picture]);
            
            $user_id = $db->lastInsertId();
            
            // Log them in
            $_SESSION['user_id'] = $user_id;
            $_SESSION['full_name'] = $full_name;
            $_SESSION['email'] = $email;
            $_SESSION['user_type'] = 'customer';
            $_SESSION['login_method'] = 'google';
            
            return [
                'success' => true,
                'message' => 'Account created successfully!',
                'user_id' => $user_id
            ];
            
        } catch (PDOException $e) {
            throw new Exception("Database error: " . $e->getMessage());
        }
    }
}
?>
