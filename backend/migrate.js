const db = require('./src/config/db');
const fs = require('fs').promises;
const path = require('path');

async function setup() {
  try {
    const sql = await fs.readFile(path.join(__dirname, 'setup.sql'), 'utf8');
    const commands = sql.split(';').filter(cmd => cmd.trim());
    
    console.log('Starting database setup...');
    for (let cmd of commands) {
      await db.query(cmd);
    }
    console.log('Database tables created successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Setup failed:', err);
    process.exit(1);
  }
}

setup();
