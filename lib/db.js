// lib/db.js
// CommonJS export. Uses a global variable to avoid creating multiple pools during dev HMR.
const { Pool } = require('pg');

let pool;

if (!global.pgPool) {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL not set in environment');
  }
  global.pgPool = new Pool({
    connectionString: process.env.DATABASE_URL
  });
}

pool = global.pgPool;

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
