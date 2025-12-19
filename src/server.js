require('dotenv').config();

const express = require('express');
const { randomUUID } = require('crypto');
const db = require('./db');

const app = express();
const DEVOPS_IDENTIFIER = process.env.DEVOPS_IDENTIFIER || '25RP18267-Patrick';
const PORT = process.env.APP_PORT || 4000;

app.use(express.json());
app.use((req, res, next) => {
  req.trace_id = `${DEVOPS_IDENTIFIER}-${randomUUID()}`;
  res.setHeader('X-Trace-Id', req.trace_id);
  next();
});

const ensureArray = (value) => {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
};

const selectSaleById = db.prepare(`SELECT * FROM sales WHERE sale_id = ?`);
const selectSaleItems = db.prepare(`SELECT * FROM sale_items WHERE sale_id = ?`);
const selectProduct = db.prepare(`SELECT * FROM products WHERE product_id = ?`);
const insertSale = db.prepare(`INSERT INTO sales (user_id, total_amount) VALUES (?, ?)`);
const insertSaleItem = db.prepare(
  `INSERT INTO sale_items (sale_id, product_id, quantity, price) VALUES (?, ?, ?, ?)`
);
const decrementStock = db.prepare(
  `UPDATE products SET stock_quantity = stock_quantity - ? WHERE product_id = ? AND stock_quantity >= ?`
);
const insertCredit = db.prepare(
  `INSERT INTO credit_records (customer_id, product_id, quantity, credit_amount, due_date, status, issued_by, approval_method) VALUES (?, ?, ?, ?, ?, 'active', ?, NULL)`
);
const selectCreditsBase = `SELECT cr.*, c.full_name AS customer_name, c.phone AS customer_phone FROM credit_records cr
  LEFT JOIN customers c ON cr.customer_id = c.customer_id`;
const insertPurchase = db.prepare(`INSERT INTO purchases (product_id, quantity, total_cost, supplier_name, purchase_date) VALUES (?, ?, ?, ?, ?)`);
const incrementStock = db.prepare(`UPDATE products SET stock_quantity = stock_quantity + ? WHERE product_id = ?`);
const insertApproval = db.prepare(`INSERT INTO credit_approval_logs (credit_id, approved_by, remarks) VALUES (?, ?, ?)`);
const updateCredit = db.prepare(`UPDATE credit_records SET status = ?, approved_by = ?, approved_at = ?, approval_method = 'manual' WHERE credit_id = ?`);

const handleError = (res, status, message) => {
  res.status(status).json({ message, devops_identifier: DEVOPS_IDENTIFIER, trace_id: res.getHeader('X-Trace-Id') });
};

app.get('/', (req, res) => {
  res.json({
    message: 'NJ MERCH SHOP API (25RP18267-Patrick)',
    trace_id: req.trace_id,
    devops_identifier: DEVOPS_IDENTIFIER
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', trace_id: req.trace_id, devops_identifier: DEVOPS_IDENTIFIER });
});

app.post('/api/v1/sales', (req, res) => {
  const { user_id, customer_id, items, payment_method = 'cash', credit_due_date } = req.body;
  const payloadItems = ensureArray(items);
  if (!payloadItems.length) {
    return handleError(res, 400, 'At least one sale item is required.');
  }
  try {
    const saleItems = payloadItems.map((item) => {
      const product = selectProduct.get(item.product_id);
      if (!product) {
        throw new Error(`Product ${item.product_id} not found.`);
      }
      if (product.stock_quantity < item.quantity) {
        throw new Error(`Insufficient stock for ${product.product_name}.`);
      }
      const price = item.price ?? product.selling_price;
      return {
        product_id: item.product_id,
        quantity: item.quantity,
        price,
        product_name: product.product_name
      };
    });

    const totalAmount = saleItems.reduce((sum, current) => sum + current.price * current.quantity, 0);

    const transaction = db.transaction(() => {
      const saleInserted = insertSale.run(user_id, totalAmount);
      const saleId = saleInserted.lastInsertRowid;
      saleItems.forEach((item) => {
        insertSaleItem.run(saleId, item.product_id, item.quantity, item.price);
        const update = decrementStock.run(item.quantity, item.product_id, item.quantity);
        if (update.changes === 0) {
          throw new Error(`Failed to adjust stock for product ${item.product_id}.`);
        }
      });
      let creditId = null;
      if (payment_method === 'credit') {
        if (!customer_id) {
          throw new Error('Credit sales require a customer_id.');
        }
        const dueDate = credit_due_date
          ? new Date(credit_due_date).toISOString().split('T')[0]
          : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const representativeProduct = saleItems[0];
        const insertCreditResult = insertCredit.run(
          customer_id,
          representativeProduct?.product_id ?? null,
          saleItems.reduce((c, i) => c + i.quantity, 0),
          totalAmount,
          dueDate,
          user_id
        );
        creditId = insertCreditResult.lastInsertRowid;
      }
      return { saleId, creditId };
    });

    const { saleId, creditId } = transaction();
    res.status(201).json({
      sale_id: saleId,
      credit_id: creditId,
      trace_id: req.trace_id,
      devops_identifier: DEVOPS_IDENTIFIER
    });
  } catch (error) {
    return handleError(res, 400, error.message);
  }
});

app.get('/api/v1/sales/:saleId', (req, res) => {
  const saleId = Number(req.params.saleId);
  const sale = selectSaleById.get(saleId);
  if (!sale) {
    return handleError(res, 404, 'Sale not found.');
  }
  const saleItems = selectSaleItems.all(saleId);
  res.json({
    sale,
    items: saleItems,
    trace_id: req.trace_id,
    devops_identifier: DEVOPS_IDENTIFIER
  });
});

app.get('/api/v1/products/stock', (req, res) => {
  const rows = db
    .prepare('SELECT product_id, product_name, stock_quantity, selling_price, buying_price FROM products')
    .all();
  const result = rows.map((row) => ({
    ...row,
    low_stock: row.stock_quantity < 10
  }));
  res.json({
    products: result,
    trace_id: req.trace_id,
    devops_identifier: DEVOPS_IDENTIFIER
  });
});

app.post('/api/v1/purchases', (req, res) => {
  const { product_id, quantity, total_cost, supplier_name, purchase_date } = req.body;
  if (!product_id || !quantity || !total_cost) {
    return handleError(res, 400, 'product_id, quantity, and total_cost are required for purchases.');
  }
  const purchaseDate = purchase_date ? new Date(purchase_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
  const insertResult = insertPurchase.run(product_id, quantity, total_cost, supplier_name || 'Unknown', purchaseDate);
  incrementStock.run(quantity, product_id);
  res.status(201).json({
    purchase_id: insertResult.lastInsertRowid,
    trace_id: req.trace_id,
    devops_identifier: DEVOPS_IDENTIFIER
  });
});

app.get('/api/v1/credits', (req, res) => {
  const statuses = req.query.status ? req.query.status.split(',').map((status) => status.trim()) : [];
  let query = `${selectCreditsBase}`;
  if (statuses.length) {
    const placeholders = statuses.map(() => '?').join(',');
    query += ` WHERE cr.status IN (${placeholders})`;
  }
  const rows = db.prepare(query).all(...statuses);
  res.json({
    count: rows.length,
    credits: rows,
    trace_id: req.trace_id,
    devops_identifier: DEVOPS_IDENTIFIER
  });
});

app.post('/api/v1/credits/:creditId/approve', (req, res) => {
  const creditId = Number(req.params.creditId);
  const { approved_by, remarks } = req.body;
  if (!approved_by) {
    return handleError(res, 400, 'approved_by is required for approval.');
  }
  const doc = db.prepare('SELECT * FROM credit_records WHERE credit_id = ?').get(creditId);
  if (!doc) {
    return handleError(res, 404, 'Credit record not found.');
  }
  if (doc.status === 'approved') {
    return handleError(res, 409, 'Credit already approved.');
  }
  const approvedAt = new Date().toISOString();
  db.transaction(() => {
    updateCredit.run('approved', approved_by, approvedAt, creditId);
    insertApproval.run(creditId, approved_by, remarks || 'Manual approval (25RP18267-Patrick)');
  })();
  res.json({
    credit_id: creditId,
    status: 'approved',
    trace_id: req.trace_id,
    devops_identifier: DEVOPS_IDENTIFIER
  });
});

app.post('/api/v1/credits/:creditId/notify', (req, res) => {
  const creditId = Number(req.params.creditId);
  db.prepare('SELECT * FROM credit_records WHERE credit_id = ?').get(creditId);
  res.json({
    credit_id: creditId,
    message: 'Notification queued (simulated).',
    trace_id: req.trace_id,
    devops_identifier: DEVOPS_IDENTIFIER
  });
});

app.get('/cron/overdue', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const overdueRecords = db
    .prepare(`SELECT credit_id FROM credit_records WHERE status IN ('active','overdue') AND due_date < ?`)
    .all(today);
  const update = db.prepare(`UPDATE credit_records SET status = 'overdue' WHERE credit_id = ?`);
  overdueRecords.forEach((record) => update.run(record.credit_id));
  res.json({
    message: 'Overdue check complete',
    overdue: overdueRecords.length,
    trace_id: req.trace_id,
    devops_identifier: DEVOPS_IDENTIFIER
  });
});

app.get('/api/v1/reports/sales', (req, res) => {
  const interval = req.query.interval || 'day';
  const formats = {
    day: "%Y-%m-%d",
    week: "%Y-W%W",
    month: "%Y-%m",
    year: "%Y"
  };
  const lookbackDays = { day: 1, week: 7, month: 30, year: 365 };
  const format = formats[interval] || formats.day;
  const lookback = lookbackDays[interval] || lookbackDays.day;
  const since = new Date();
  since.setDate(since.getDate() - lookback);
  const results = db
    .prepare(
      `SELECT strftime('${format}', sale_date) AS period, ROUND(SUM(total_amount), 2) AS revenue
       FROM sales
       WHERE sale_date >= ?
       GROUP BY period
       ORDER BY period`
    )
    .all(since.toISOString());
  res.json({
    interval,
    since: since.toISOString(),
    results,
    trace_id: req.trace_id,
    devops_identifier: DEVOPS_IDENTIFIER
  });
});

app.get('/api/v1/reports/overdue-credits', (req, res) => {
  const rows = db
    .prepare(
      `SELECT cr.credit_id, c.full_name AS customer, c.phone, cr.credit_amount, cr.date_issued, cr.due_date
       FROM credit_records cr
       JOIN customers c ON cr.customer_id = c.customer_id
       WHERE cr.due_date < DATE('now') AND cr.status IN ('active','overdue')
       ORDER BY cr.due_date ASC`
    )
    .all();
  res.json({
    overdue: rows,
    trace_id: req.trace_id,
    devops_identifier: DEVOPS_IDENTIFIER
  });
});

const server = app.listen(PORT, () => {
  console.log(`NJ MERCH SHOP API running on port ${PORT} (${DEVOPS_IDENTIFIER})`);
});

module.exports = server;
