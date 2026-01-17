<?php
// PayPal Configuration

// Load environment configuration
require_once __DIR__ . '/environment.php';

// PayPal Mode: 'sandbox' for testing, 'live' for production
define('PAYPAL_MODE', Environment::get('PAYPAL_MODE', 'live'));

// PayPal API Credentials from environment variables
define('PAYPAL_CLIENT_ID', Environment::getRequired('PAYPAL_CLIENT_ID'));
define('PAYPAL_SECRET', Environment::getRequired('PAYPAL_SECRET'));

if (PAYPAL_MODE === 'sandbox') {
    define('PAYPAL_API_BASE', 'https://api-m.sandbox.paypal.com');
} else {
    define('PAYPAL_API_BASE', 'https://api-m.paypal.com');
}

// Return URLs
define('PAYPAL_RETURN_URL', SITE_URL . '/payment-success.php');
define('PAYPAL_CANCEL_URL', SITE_URL . '/payment-cancel.php');

// Currency - Use your currency system
define('PAYPAL_CURRENCY', 'USD'); // or 'MAD' - PayPal supports both

// Get PayPal access token for API calls
function getPayPalAccessToken() {
    $ch = curl_init();
    
    curl_setopt($ch, CURLOPT_URL, PAYPAL_API_BASE . '/v1/oauth2/token');
    curl_setopt($ch, CURLOPT_HEADER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_USERPWD, PAYPAL_CLIENT_ID . ':' . PAYPAL_SECRET);
    curl_setopt($ch, CURLOPT_POSTFIELDS, 'grant_type=client_credentials');
    
    $result = curl_exec($ch);
    curl_close($ch);
    
    if ($result) {
        $json = json_decode($result);
        return $json->access_token ?? null;
    }
    
    return null;
}

// Verify PayPal payment
function verifyPayPalPayment($orderID) {
    $accessToken = getPayPalAccessToken();
    
    if (!$accessToken) {
        return false;
    }
    
    // First, check the order status
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, PAYPAL_API_BASE . '/v2/checkout/orders/' . $orderID);
    curl_setopt($ch, CURLOPT_HEADER, false);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $accessToken
    ]);
    
    $result = curl_exec($ch);
    curl_close($ch);
    
    if ($result) {
        $order = json_decode($result);
        
        // If order is approved but not captured, capture it
        if ($order && $order->status === 'APPROVED') {
            $ch = curl_init();
            curl_setopt($ch, CURLOPT_URL, PAYPAL_API_BASE . '/v2/checkout/orders/' . $orderID . '/capture');
            curl_setopt($ch, CURLOPT_HEADER, false);
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_HTTPHEADER, [
                'Content-Type: application/json',
                'Authorization: Bearer ' . $accessToken
            ]);
            
            $captureResult = curl_exec($ch);
            curl_close($ch);
            
            if ($captureResult) {
                return json_decode($captureResult);
            }
        }
        
        return $order;
    }
    
    return false;
}

// Convert price to PayPal currency
function getPayPalAmount($price_in_mad) {
    // Always convert to USD for PayPal (MAD is not supported by PayPal)
    return convert_price($price_in_mad, 'USD');
}

// Get PayPal currency code
function getPayPalCurrency() {
    // Always use USD for PayPal (MAD is not supported by PayPal Sandbox or Live)
    return 'USD';
}

