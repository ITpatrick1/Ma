const db = require('../db');

const requiredChecks = [
  {
    label: 'users exist',
    query: 'SELECT COUNT(*) AS count FROM users',
    min: 1
  },
  {
    label: 'products exist',
    query: 'SELECT COUNT(*) AS count FROM products',
    min: 1
  }
];

let failureCount = 0;

requiredChecks.forEach((check) => {
  const row = db.prepare(check.query).get();
  const count = row?.count ?? 0;
  if (count < check.min) {
    console.error(`❌ [${check.label}] expected >=${check.min}, got ${count}`);
    failureCount += 1;
  } else {
    console.log(`✅ [${check.label}] (${count} records)`);
  }
});

if (failureCount) {
  console.error('Some basic tests failed.');
  process.exit(1);
}

console.log('All quick tests passed for 25RP18267-Patrick system.');
