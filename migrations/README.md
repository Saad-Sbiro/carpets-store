# Database Setup Instructions

## IMPORTANT: You must run this SQL script before the review system will work!

### Option 1: Using phpMyAdmin (Easiest)
1. Open phpMyAdmin: http://localhost/phpmyadmin
2. Select your database (usually `local_carpets`)
3. Click on the "SQL" tab
4. Copy and paste the entire contents of `create_reviews_system.sql`
5. Click "Go" to execute

### Option 2: Using MySQL Command Line
```bash
mysql -u root -p local_carpets < c:\xampp\htdocs\local_carpets\migrations\create_reviews_system.sql
```

### What this migration does:
- Creates `product_reviews` table for storing customer reviews
- Adds `review_token`, `review_token_generated_at`, and `review_submitted` columns to `order_items` table
- Creates indexes for faster lookups

### After running the migration:
1. **Restart your Vite dev server** (Ctrl+C then `npm run dev`)
2. The review link generation will work
3. Order status updates will work
4. Product images will display correctly

### Troubleshooting:
If you get errors about columns already existing, it means the migration was partially run. You can either:
- Drop the tables and run again
- Or manually check which parts succeeded and run only the missing parts
