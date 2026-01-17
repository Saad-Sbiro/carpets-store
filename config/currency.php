<?php
// Currency System for Moroccan Carpets E-Commerce

// Exchange rate (1 USD = X MAD)
define('USD_TO_MAD_RATE', 10.0); // Adjust this rate as needed

// Default currency
define('DEFAULT_CURRENCY', 'USD');

// Available currencies
$available_currencies = [
    'USD' => [
        'name' => 'US Dollar',
        'symbol' => '$',
        'code' => 'USD',
        'flag' => '🇺🇸'
    ],
    'MAD' => [
        'name' => 'Moroccan Dirham',
        'symbol' => 'MAD',
        'code' => 'MAD',
        'flag' => '🇲🇦'
    ]
];

// Get current currency
function get_current_currency() {
    // Check if currency is set via GET parameter
    if (isset($_GET['currency']) && in_array($_GET['currency'], ['USD', 'MAD'])) {
        $_SESSION['currency'] = $_GET['currency'];
        // Redirect to remove currency parameter from URL
        $redirect_url = strtok($_SERVER["REQUEST_URI"], '?');
        if (!empty($_SERVER['QUERY_STRING'])) {
            $params = $_GET;
            unset($params['currency']);
            if (!empty($params)) {
                $redirect_url .= '?' . http_build_query($params);
            }
        }
        header("Location: $redirect_url");
        exit();
    }
    
    // Check session
    if (isset($_SESSION['currency']) && in_array($_SESSION['currency'], ['USD', 'MAD'])) {
        return $_SESSION['currency'];
    }
    
    // Default to USD
    $_SESSION['currency'] = DEFAULT_CURRENCY;
    return DEFAULT_CURRENCY;
}

// Set current currency
$current_currency = get_current_currency();

// Get currency info
function get_currency_info($currency = null) {
    global $available_currencies, $current_currency;
    $currency = $currency ?? $current_currency;
    return $available_currencies[$currency] ?? $available_currencies['USD'];
}

// Get currency symbol
function get_currency_symbol() {
    global $current_currency;
    $info = get_currency_info($current_currency);
    return $info['symbol'];
}

// Convert price based on currency
function convert_price($price_in_mad, $to_currency = null) {
    global $current_currency;
    $to_currency = $to_currency ?? $current_currency;
    
    if ($to_currency === 'USD') {
        return $price_in_mad / USD_TO_MAD_RATE;
    }
    
    return $price_in_mad; // Already in MAD
}

// Format price with currency
function format_price_with_currency($price_in_mad) {
    global $current_currency;
    
    $converted_price = convert_price($price_in_mad, $current_currency);
    
    if ($current_currency === 'USD') {
        return '$' . number_format($converted_price, 2);
    } else {
        return number_format($converted_price, 2) . ' MAD';
    }
}

// Get available currencies
function get_available_currencies() {
    global $available_currencies;
    return $available_currencies;
}

// Switch currency URL
function switch_currency_url($currency) {
    $current_url = $_SERVER['REQUEST_URI'];
    $separator = (strpos($current_url, '?') === false) ? '?' : '&';
    return $current_url . $separator . 'currency=' . $currency;
}


