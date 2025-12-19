const db = require('../db');
const statements = [
  `DROP TABLE IF EXISTS credit_approval_logs;`,
  `DROP TABLE IF EXISTS credit_records;`,
  `DROP TABLE IF EXISTS purchases;`,
  `DROP TABLE IF EXISTS sale_items;`,
  `DROP TABLE IF EXISTS sales;`,
  `DROP TABLE IF EXISTS products;`,
  `DROP TABLE IF EXISTS customers;`,
  `DROP TABLE IF EXISTS users;`,
  `CREATE TABLE users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    phone TEXT,
    role TEXT CHECK(role IN ('manager','staff')) NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );`,
  `CREATE TABLE customers (
    customer_id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    address TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );`,
  `CREATE TABLE products (
    product_id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_name TEXT NOT NULL,
    category TEXT,
    buying_price REAL NOT NULL DEFAULT 0,
    selling_price REAL NOT NULL DEFAULT 0,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );`,
  `CREATE TABLE sales (
    sale_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    sale_date TEXT DEFAULT CURRENT_TIMESTAMP,
    total_amount REAL NOT NULL,
    FOREIGN KEY(user_id) REFERENCES users(user_id)
  );`,
  `CREATE TABLE sale_items (
    sale_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    price REAL NOT NULL,
    FOREIGN KEY(sale_id) REFERENCES sales(sale_id) ON DELETE CASCADE,
    FOREIGN KEY(product_id) REFERENCES products(product_id)
  );`,
  `CREATE TABLE purchases (
    purchase_id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    total_cost REAL NOT NULL,
    supplier_name TEXT,
    purchase_date TEXT NOT NULL DEFAULT CURRENT_DATE,
    FOREIGN KEY(product_id) REFERENCES products(product_id)
  );`,
  `CREATE TABLE credit_records (
    credit_id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    product_id INTEGER,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK(quantity > 0),
    credit_amount REAL NOT NULL,
    date_issued TEXT NOT NULL DEFAULT CURRENT_DATE,
    due_date TEXT NOT NULL,
    status TEXT CHECK(status IN ('active','overdue','paid','approved')) DEFAULT 'active',
    issued_by INTEGER,
    approved_by INTEGER,
    approved_at TEXT,
    approval_method TEXT CHECK(approval_method IN ('manual','system')),
    receipt_image_url TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(customer_id) REFERENCES customers(customer_id) ON DELETE CASCADE,
    FOREIGN KEY(product_id) REFERENCES products(product_id),
    FOREIGN KEY(issued_by) REFERENCES users(user_id),
    FOREIGN KEY(approved_by) REFERENCES users(user_id)
  );`,
  `CREATE TABLE credit_approval_logs (
    approval_id INTEGER PRIMARY KEY AUTOINCREMENT,
    credit_id INTEGER NOT NULL,
    approved_by INTEGER NOT NULL,
    approval_date TEXT DEFAULT CURRENT_TIMESTAMP,
    remarks TEXT,
    FOREIGN KEY(credit_id) REFERENCES credit_records(credit_id) ON DELETE CASCADE,
    FOREIGN KEY(approved_by) REFERENCES users(user_id)
  );`,
  `CREATE INDEX idx_sales_date ON sales(sale_date);`,
  `CREATE INDEX idx_purchases_date ON purchases(purchase_date);`,
  `CREATE INDEX idx_credit_due_date ON credit_records(due_date);`,
  `CREATE INDEX idx_credit_status ON credit_records(status);`
];

console.log('Initializing the 25RP18267-Patrick retail schema...');
try {
  const transaction = db.transaction(() => {
    statements.forEach((stmt) => db.prepare(stmt).run());
  });
  transaction();
  console.log('Schema initialized successfully.');
} catch (error) {
  console.error('Schema initialization failed:', error.message);
  process.exit(1);
}
