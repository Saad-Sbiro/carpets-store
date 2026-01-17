<?php
/**
 * YouCan Pay Configuration
 * Handles YouCan Pay payment gateway integration
 */

// Load environment configuration
require_once __DIR__ . '/environment.php';

// YouCan Pay Mode: 'sandbox' for testing, 'live' for production
define('YOUCAN_MODE', Environment::get('YOUCAN_MODE', 'sandbox'));

// YouCan Pay API Credentials from environment variables
define('YOUCAN_PUBLIC_KEY', Environment::getRequired('YOUCAN_PUBLIC_KEY'));
define('YOUCAN_PRIVATE_KEY', Environment::getRequired('YOUCAN_PRIVATE_KEY'));

// YouCan Pay API URLs
if (YOUCAN_MODE === 'sandbox') {
    define('YOUCAN_API_BASE', 'https://youcanpay.com/sandbox/api');
    define('YOUCAN_CHECKOUT_URL', 'https://youcanpay.com/sandbox');
    define('YOUCAN_SDK_BASE', 'https://youcanpay.com/sandbox');
} else {
    define('YOUCAN_API_BASE', 'https://youcanpay.com/api');
    define('YOUCAN_CHECKOUT_URL', 'https://youcanpay.com');
    define('YOUCAN_SDK_BASE', 'https://youcanpay.com');
}

// Return URLs (will be defined when SITE_URL is available)
if (defined('SITE_URL')) {
    define('YOUCAN_SUCCESS_URL', SITE_URL . '/youcan-callback.php');
    define('YOUCAN_ERROR_URL', SITE_URL . '/youcan-callback.php');
} else {
    // Fallback URLs - will be updated when SITE_URL is available
    define('YOUCAN_SUCCESS_URL', 'https://carpetbrothers.kesug.com/youcan-callback.php');
    define('YOUCAN_ERROR_URL', 'https://carpetbrothers.kesug.com/payment-error.php');
}

// Currency - Use your currency system
define('YOUCAN_CURRENCY', 'MAD'); // YouCan Pay supports MAD

/**
 * Create YouCan Pay payment token
 */
function createYouCanPayToken($order_id, $amount, $currency, $customer_ip, $success_url, $error_url) {
    $ch = curl_init();
    
    $tokenData = [
        'pri_key' => YOUCAN_PRIVATE_KEY,
        'order_id' => $order_id,
        'amount' => $amount, // Amount in cents
        'currency' => $currency,
        'success_url' => $success_url,
        'error_url' => $error_url
    ];
    
    curl_setopt($ch, CURLOPT_URL, YOUCAN_API_BASE . '/tokenize');
    curl_setopt($ch, CURLOPT_HEADER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/x-www-form-urlencoded',
        'Accept: application/json'
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($tokenData));
    
    $result = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200 || $httpCode === 201) {
        $json = json_decode($result, true);
        $token_id = $json['token']['id'] ?? null;
        return ['success' => true, 'token' => $token_id, 'data' => $json];
    }
    
    error_log("YouCan Pay Token Error: HTTP $httpCode - $result");
    error_log("YouCan Pay API URL: " . YOUCAN_API_BASE . '/tokenize');
    error_log("YouCan Pay Token Data: " . json_encode($tokenData));
    return ['success' => false, 'message' => 'Failed to create YouCan Pay token. HTTP Code: ' . $httpCode];
}

/**
 * Verify YouCan Pay payment
 */
function verifyYouCanPayPayment($token_id) {
    $ch = curl_init();
    
    curl_setopt($ch, CURLOPT_URL, YOUCAN_API_BASE . '/verify/' . $token_id);
    curl_setopt($ch, CURLOPT_HEADER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/x-www-form-urlencoded',
        'Accept: application/json'
    ]);
    
    $result = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode === 200 && $result) {
        $json = json_decode($result, true);
        return $json;
    }
    
    error_log("YouCan Pay Verification Error: HTTP $httpCode - $result");
    return false;
}

/**
 * Convert price to YouCan Pay amount (in cents)
 */
function getYouCanPayAmount($price_in_mad) {
    // Convert MAD to cents (multiply by 100)
    return (int)($price_in_mad * 100);
}

/**
 * Get YouCan Pay currency code
 */
function getYouCanPayCurrency() {
    return 'MAD';
}

/**
 * Generate YouCan Pay payment form data
 */
function generateYouCanPayPaymentData($order_data) {
    $amount = getYouCanPayAmount($order_data['total']);
    $currency = getYouCanPayCurrency();
    $customer_ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
    
    // Generate unique order ID for YouCan Pay
    $youcan_order_id = 'order_' . $order_data['order_id'] . '_' . time();
    
    $token = createYouCanPayToken(
        $youcan_order_id,
        $amount,
        $currency,
        $customer_ip,
        YOUCAN_SUCCESS_URL,
        YOUCAN_ERROR_URL
    );
    
    if ($token['success']) {
        return [
            'success' => true,
            'token' => $token['token'],
            'public_key' => YOUCAN_PUBLIC_KEY,
            'order_id' => $youcan_order_id,
            'amount' => $amount,
            'currency' => $currency
        ];
    }
    
    return $token;
}

/**
 * Get customer IP address
 */
function getCustomerIP() {
    $ip_keys = ['HTTP_CLIENT_IP', 'HTTP_X_FORWARDED_FOR', 'REMOTE_ADDR'];
    foreach ($ip_keys as $key) {
        if (array_key_exists($key, $_SERVER) === true) {
            foreach (explode(',', $_SERVER[$key]) as $ip) {
                $ip = trim($ip);
                if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false) {
                    return $ip;
                }
            }
        }
    }
    return $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
}
