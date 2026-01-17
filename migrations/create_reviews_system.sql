-- Create product_reviews table
CREATE TABLE IF NOT EXISTS product_reviews (
    review_id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    order_id INT NOT NULL,
    user_id INT,
    review_token VARCHAR(64) UNIQUE NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text TEXT,
    reviewer_name VARCHAR(100),
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- Add review token columns to order_items
ALTER TABLE order_items 
ADD COLUMN IF NOT EXISTS review_token VARCHAR(64) UNIQUE,
ADD COLUMN IF NOT EXISTS review_token_generated_at TIMESTAMP NULL,
ADD COLUMN IF NOT EXISTS review_submitted BOOLEAN DEFAULT FALSE;

-- Create index for faster lookups
CREATE INDEX idx_product_reviews_product ON product_reviews(product_id);
CREATE INDEX idx_product_reviews_token ON product_reviews(review_token);
CREATE INDEX idx_order_items_review_token ON order_items(review_token);
