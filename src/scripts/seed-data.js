const db = require('../db');
const crypto = require('crypto');

function hash(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

const users = [
  { full_name: 'Admin Manager', phone: '+250780000000', role: 'manager', password: 'manager-pass' },
  { full_name: 'Cashier Staff', phone: '+250780011111', role: 'staff', password: 'staff-pass' }
];

const customers = [
  { full_name: 'John Doe', phone: '+250788000000', address: 'Ruyenzi, Runda' },
  { full_name: 'Jane Musoni', phone: '+250788111000', address: 'Kamonyi, South' }
];

const products = [
  { product_name: 'Rice 5kg', category: 'Food', buying_price: 20000, selling_price: 25000, stock_quantity: 50 },
  { product_name: 'Sugar 2kg', category: 'Food', buying_price: 8000, selling_price: 10000, stock_quantity: 40 }
];

const insert = db.transaction(() => {
  const userStmt = db.prepare(`INSERT INTO users (full_name, phone, role, password_hash) VALUES (?, ?, ?, ?)`);
  const customerStmt = db.prepare(`INSERT INTO customers (full_name, phone, address) VALUES (?, ?, ?)`);
  const productStmt = db.prepare(`INSERT INTO products (product_name, category, buying_price, selling_price, stock_quantity) VALUES (?, ?, ?, ?, ?)`);

  users.forEach((user) => userStmt.run(user.full_name, user.phone, user.role, hash(user.password)));
  customers.forEach((customer) => customerStmt.run(customer.full_name, customer.phone, customer.address));
  products.forEach((product) =>
    productStmt.run(product.product_name, product.category, product.buying_price, product.selling_price, product.stock_quantity)
  );
});

console.log('Seeding initial data for 25RP18267-Patrick...');
insert();
console.log('Seed data inserted.');
