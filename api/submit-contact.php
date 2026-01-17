<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

require_once '../config/database.php';

$database = Database::getInstance();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if (
    !empty($data->name) &&
    !empty($data->email) &&
    !empty($data->message)
) {
    try {
        $full_name = sanitize_input($data->name);
        $email = sanitize_input($data->email);
        $phone = !empty($data->phone) ? sanitize_input($data->phone) : null;
        $message = sanitize_input($data->message);
        $subject = !empty($data->subject) ? sanitize_input($data->subject) : 'General Inquiry';

        // Include subject in message body if needed, or if we want to add a subject column to contact_messages
        // Looking at schema: message_id, full_name, email, phone, message, is_read, created_at
        // If subject is provided but no column, let's prepend it to the message.
        $final_message = "Subject: $subject\n\n$message";

        $query = "INSERT INTO contact_messages 
                 (full_name, email, phone, message, created_at) 
                 VALUES 
                 (:full_name, :email, :phone, :message, NOW())";
        
        $stmt = $db->prepare($query);
        
        $stmt->bindParam(":full_name", $full_name);
        $stmt->bindParam(":email", $email);
        $stmt->bindParam(":phone", $phone);
        $stmt->bindParam(":message", $final_message);
        
        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(array(
                "success" => true,
                "message" => "Message sent successfully."
            ));
        } else {
            throw new Exception("Failed to send message record");
        }
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(array(
            "success" => false, 
            "message" => "Unable to send message. " . $e->getMessage()
        ));
    }
} else {
    http_response_code(400);
    echo json_encode(array("success" => false, "message" => "Incomplete data. Name, email, and message are required."));
}
?>
