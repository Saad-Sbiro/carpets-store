<?php
/**
 * AJAX Endpoint: Get Google Auth URL
 */
require_once '../config/google-oauth.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    $url = getGoogleLoginUrl();
    echo json_encode(['success' => true, 'url' => $url]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
