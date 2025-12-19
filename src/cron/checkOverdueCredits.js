const db = require('../db');

const DEVOPS_IDENTIFIER = process.env.DEVOPS_IDENTIFIER || '25RP18267-Patrick';
const today = new Date().toISOString().split('T')[0];

const selectOverdue = db.prepare(
  `SELECT credit_id FROM credit_records
   WHERE status IN ('active','overdue') AND due_date < ?`
);
const updateStatus = db.prepare(`UPDATE credit_records SET status = 'overdue' WHERE credit_id = ?`);

const transaction = db.transaction((records) => {
  records.forEach((record) => {
    updateStatus.run(record.credit_id);
  });
});

try {
  const overdueRecords = selectOverdue.all(today);
  if (!overdueRecords.length) {
    console.log(`[${DEVOPS_IDENTIFIER}] No overdue credits found on ${today}.`);
    process.exit(0);
  }
  transaction(overdueRecords);
  console.log(
    `[${DEVOPS_IDENTIFIER}] Marked ${overdueRecords.length} credit(s) as overdue (due before ${today}).`
  );
  process.exit(0);
} catch (error) {
  console.error(`[${DEVOPS_IDENTIFIER}] Overdue cron error:`, error.message);
  process.exit(1);
}
