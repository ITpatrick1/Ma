# Database Schema & Queries for NJ MERCH SHOP — `25RP18267-Patrick`

This file captures the normalized schema (3NF) for the retail management system and the critical queries that power reports and notifications. Every table naming strategy and query comments reference the unique identifier to show traceability.

## Schema Overview
The relational design prioritizes referential integrity, auditability, and credit tracking. Key tables include `users`, `customers`, `products`, `sales`, `sale_items`, `purchases`, `credit_records`, and `credit_approval_logs`.

### 3NF DDL (MySQL)
```sql
-- Users table (managers and staff)
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(200) NOT NULL,
  phone VARCHAR(50),
  role ENUM('manager','staff') NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='25RP18267-Patrick user registry';

-- Customers table
CREATE TABLE customers (
  customer_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(200) NOT NULL,
  phone VARCHAR(50) NOT NULL UNIQUE,
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Retail customers for 25RP18267-Patrick';

-- Products table
CREATE TABLE products (
  product_id INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  buying_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  selling_price DECIMAL(12,2) NOT NULL DEFAULT 0,
  stock_quantity INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Catalog items for NJ Merch';

-- Sales master record
CREATE TABLE sales (
  sale_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  total_amount DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE RESTRICT
) COMMENT='25RP18267-Patrick POS transactions';

-- Sale line items
CREATE TABLE sale_items (
  sale_item_id INT AUTO_INCREMENT PRIMARY KEY,
  sale_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  price DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (sale_id) REFERENCES sales(sale_id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE RESTRICT
) COMMENT='POS line items for auditability';

-- Purchases/stock inflow
CREATE TABLE purchases (
  purchase_id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  total_cost DECIMAL(12,2) NOT NULL,
  supplier_name VARCHAR(255),
  purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE RESTRICT
) COMMENT='Stock procurement log for 25RP18267-Patrick';

-- Credit records for deferred payments
CREATE TABLE credit_records (
  credit_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  product_id INT,
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
  credit_amount DECIMAL(12,2) NOT NULL,
  date_issued DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL,
  status ENUM('active','overdue','paid','approved') DEFAULT 'active',
  issued_by INT,
  approved_by INT,
  approved_at TIMESTAMP NULL DEFAULT NULL,
  approval_method ENUM('manual','system') DEFAULT NULL,
  receipt_image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE SET NULL,
  FOREIGN KEY (issued_by) REFERENCES users(user_id) ON DELETE SET NULL,
  FOREIGN KEY (approved_by) REFERENCES users(user_id) ON DELETE SET NULL
) COMMENT='Credit ledger tracked for 25RP18267-Patrick';

-- Credit approval audit log
CREATE TABLE credit_approval_logs (
  approval_id INT AUTO_INCREMENT PRIMARY KEY,
  credit_id INT NOT NULL,
  approved_by INT NOT NULL,
  approval_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  remarks TEXT,
  FOREIGN KEY (credit_id) REFERENCES credit_records(credit_id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES users(user_id) ON DELETE RESTRICT
) COMMENT='Manager approvals with timestamp for NJ Merch';

-- Supporting indexes
CREATE INDEX idx_sales_date ON sales(sale_date);
CREATE INDEX idx_purchases_date ON purchases(purchase_date);
CREATE INDEX idx_credit_due_date ON credit_records(due_date);
CREATE INDEX idx_credit_status ON credit_records(status);
```

## Sample Queries (for reports and monitoring)
Each query is tagged with the DevOps identifier to ensure traceability in logs or documentation.

1. **Daily Sales Total**
```sql
SELECT DATE(s.sale_date) AS day,
       SUM(s.total_amount) AS revenue,
       '25RP18267-Patrick' AS source_tag
FROM sales s
WHERE s.sale_date >= CURDATE() - INTERVAL 1 DAY
GROUP BY day;
```
2. **Sales by Product**
```sql
SELECT p.product_name,
       SUM(si.quantity) AS qty_sold,
       SUM(si.quantity * si.price) AS revenue
FROM sale_items si
JOIN sales s ON si.sale_id = s.sale_id
JOIN products p ON si.product_id = p.product_id
WHERE DATE(s.sale_date) = CURDATE()
GROUP BY p.product_name
ORDER BY revenue DESC;
```
3. **Month-to-date Purchase Cost**
```sql
SELECT DATE_FORMAT(p.purchase_date,'%Y-%m') AS month,
       SUM(p.total_cost) AS total_purchases
FROM purchases p
WHERE p.purchase_date >= DATE_FORMAT(CURDATE(),'%Y-%m-01')
GROUP BY month;
```
4. **Profit Calculation (Revenue minus Purchases)**
```sql
SELECT COALESCE((SELECT SUM(total_amount) FROM sales WHERE sale_date >= DATE_FORMAT(CURDATE(),'%Y-%m-01')),0) -
       COALESCE((SELECT SUM(total_cost) FROM purchases WHERE purchase_date >= DATE_FORMAT(CURDATE(),'%Y-%m-01')),0) AS profit
```
5. **Overdue Credits Alert**
```sql
SELECT cr.credit_id,
       c.full_name,
       c.phone,
       cr.credit_amount,
       cr.date_issued,
       cr.due_date,
       cr.status
FROM credit_records cr
JOIN customers c ON cr.customer_id = c.customer_id
WHERE cr.due_date < CURDATE()
  AND cr.status IN ('active','overdue')
ORDER BY cr.due_date ASC;
```
6. **Manual Approval Logging**
```sql
UPDATE credit_records
SET status = 'approved', approved_by = 1, approved_at = NOW(), approval_method = 'manual'
WHERE credit_id = 123;

INSERT INTO credit_approval_logs (credit_id, approved_by, remarks)
VALUES (123, 1, 'Offline cash received and verified (25RP18267-Patrick)');
```

## Notes
- Default `due_date` is `date_issued + INTERVAL 3 DAY` enforced at application layer.
- All transactions are tagged via logging or comments with `25RP18267-Patrick` to satisfy uniqueness requirements.
- Backup scripts should export these table definitions for daily snapshots (retain 30 days).