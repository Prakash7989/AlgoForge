const db = require('../src/config/db');

async function fixConstraints() {
  try {
    // For Submissions
    console.log('Dropping and re-adding Submissions constraint...');
    try {
      await db.execute('ALTER TABLE submissions DROP FOREIGN KEY submissions_ibfk_1');
    } catch (e) {
      console.warn('Could not drop submissions_ibfk_1, it might have a different name or is already gone.');
    }
    await db.execute('ALTER TABLE submissions ADD CONSTRAINT submissions_ibfk_1 FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE');
    console.log('Submissions constraint updated.');

    // For Hints
    console.log('Dropping and re-adding Hints constraint...');
    try {
      await db.execute('ALTER TABLE hints DROP FOREIGN KEY hints_ibfk_1');
    } catch (e) {
      console.warn('Could not drop hints_ibfk_1, it might have a different name or is already gone.');
    }
    await db.execute('ALTER TABLE hints ADD CONSTRAINT hints_ibfk_1 FOREIGN KEY (problem_id) REFERENCES problems(id) ON DELETE CASCADE');
    console.log('Hints constraint updated.');

    process.exit(0);
  } catch (err) {
    console.error('Failed to update constraints:', err.message);
    process.exit(1);
  }
}

fixConstraints();
