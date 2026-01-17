<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once '../config/database.php';

$database = Database::getInstance();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if (
    !empty($data->items) &&
    !empty($data->total_amount) &&
    !empty($data->shipping_info)
) {
    try {
        $db->beginTransaction();

        // 1. Prepare Order Data
        $user_id = isset($data->user_id) && $data->user_id !== null ? (int)$data->user_id : null;
        
        // Handle guest info if not logged in
        $guest_email = null;
        $guest_phone = null;
        $guest_full_name = null;
        
        if (!$user_id) {
            $guest_email = $data->shipping_info->email ?? null;
            $guest_phone = $data->shipping_info->phone ?? null;
            $guest_full_name = ($data->shipping_info->firstName ?? '') . ' ' . ($data->shipping_info->lastName ?? '');
        }

        // Generate unique order number using helper from database.php
        $order_number = generate_order_number();
        
        $total_amount = (float)$data->total_amount;
        $shipping_cost = (float)($data->shipping_cost ?? 0);
        $grand_total = $total_amount + $shipping_cost;
        
        $payment_method = $data->payment_method ?? 'cod';
        $payment_status = 'pending';
        $order_status = 'pending';
        
        $shipping_address = json_encode($data->shipping_info);
        
        $shipping_city = $data->shipping_info->city ?? null;
        $shipping_postal_code = $data->shipping_info->postalCode ?? null;
        $country = 'Morocco'; // Default

        $query = "INSERT INTO orders 
                 (user_id, guest_email, guest_phone, guest_full_name, order_number, 
                  total_amount, shipping_cost, grand_total, 
                  payment_method, payment_status, order_status, 
                  shipping_address, shipping_city, shipping_postal_code, shipping_country,
                  customer_notes, created_at) 
                 VALUES 
                 (:user_id, :guest_email, :guest_phone, :guest_full_name, :order_number, 
                  :total_amount, :shipping_cost, :grand_total, 
                  :payment_method, :payment_status, :order_status, 
                  :shipping_address, :shipping_city, :shipping_postal_code, :country,
                  :notes, NOW())";
        
        $stmt = $db->prepare($query);
        
        $stmt->bindParam(":user_id", $user_id);
        $stmt->bindParam(":guest_email", $guest_email);
        $stmt->bindParam(":guest_phone", $guest_phone);
        $stmt->bindParam(":guest_full_name", $guest_full_name);
        $stmt->bindParam(":order_number", $order_number);
        $stmt->bindParam(":total_amount", $total_amount);
        $stmt->bindParam(":shipping_cost", $shipping_cost);
        $stmt->bindParam(":grand_total", $grand_total);
        $stmt->bindParam(":payment_method", $payment_method);
        $stmt->bindParam(":payment_status", $payment_status);
        $stmt->bindParam(":order_status", $order_status);
        $stmt->bindParam(":shipping_address", $shipping_address);
        $stmt->bindParam(":shipping_city", $shipping_city);
        $stmt->bindParam(":shipping_postal_code", $shipping_postal_code);
        $stmt->bindParam(":country", $country);
        $notes = $data->shipping_info->notes ?? null;
        $stmt->bindParam(":notes", $notes);
        
        if ($stmt->execute()) {
            $order_id = $db->lastInsertId();
            
            // 2. Create Order Items
            $query_item = "INSERT INTO order_items (order_id, product_id, product_name, product_sku, quantity, unit_price, subtotal) 
                          VALUES (:order_id, :product_id, :product_name, :product_sku, :quantity, :unit_price, :subtotal)";
            $stmt_item = $db->prepare($query_item);
            
            foreach ($data->items as $item) {
                // Fetch product details for the order_items table
                $stmt_prod = $db->prepare("SELECT product_name, sku FROM products WHERE product_id = ?");
                $stmt_prod->execute([$item->product_id]);
                $product = $stmt_prod->fetch(PDO::FETCH_ASSOC);
                
                if (!$product) {
                    throw new Exception("Product ID " . $item->product_id . " not found in database.");
                }

                $qty = (int)$item->quantity;
                $price = (float)$item->price;
                $subtotal = $qty * $price;
                
                $stmt_item->bindParam(":order_id", $order_id);
                $stmt_item->bindParam(":product_id", $item->product_id);
                $stmt_item->bindParam(":product_name", $product['product_name']);
                $stmt_item->bindParam(":product_sku", $product['sku']);
                $stmt_item->bindParam(":quantity", $qty);
                $stmt_item->bindParam(":unit_price", $price);
                $stmt_item->bindParam(":subtotal", $subtotal);
                
                if (!$stmt_item->execute()) {
                    throw new Exception("Failed to record order item for: " . $product['product_name']);
                }
                
                // Update stock quantity
                $query_update = "UPDATE products SET stock_quantity = stock_quantity - :quantity WHERE product_id = :product_id";
                $stmt_update = $db->prepare($query_update);
                $stmt_update->bindParam(":quantity", $qty);
                $stmt_update->bindParam(":product_id", $item->product_id);
                $stmt_update->execute();
            }
            
            // Clear cart for the user
            if ($user_id) {
                $stmt_clear = $db->prepare("DELETE FROM cart WHERE user_id = ?");
                $stmt_clear->execute([$user_id]);
            }
            
            $db->commit();
            
            http_response_code(201);
            echo json_encode(array(
                "success" => true,
                "message" => "Order verified and placed successfully.",
                "order_id" => $order_id
            ));
        } else {
            $err = $stmt->errorInfo();
            throw new Exception("Failed to create order record: " . ($err[2] ?? 'Unknown DB error'));
        }
        
    } catch (Exception $e) {
        if ($db->inTransaction()) {
            $db->rollBack();
        }
        http_response_code(500);
        echo json_encode(array(
            "success" => false, 
            "message" => "Order failed: " . $e->getMessage()
        ));
    }
} else {
    http_response_code(400);
    echo json_encode(array("success" => false, "message" => "Incomplete checkout data."));
}
?>
