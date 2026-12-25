
// ============================================================
// config/db.js – MySQL connection pool
// Supports local MySQL and TiDB Cloud with SSL
// ============================================================

const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// TiDB SSL configuration
let sslOption = false;

if (process.env.DB_SSL?.toUpperCase() === 'REQUIRED') {
  const caPath = path.resolve(
    __dirname,
    '../certs/isrgrootx1.pem'
  );

  if (!fs.existsSync(caPath)) {
    throw new Error(`TiDB CA certificate not found: ${caPath}`);
  }

  sslOption = {
    ca: fs.readFileSync(caPath),
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true
  };
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'worker_review_db',

  ssl: sslOption,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  enableKeepAlive: true,
  keepAliveInitialDelay: 30000
});

const promisePool = pool.promise();

// Test connection on startup
pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection FAILED:', err.message);
  } else {
    console.log('✅ TiDB/MySQL database connected successfully!');
    connection.release();
  }
});

module.exports = promisePool;
