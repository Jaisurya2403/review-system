
const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// TiDB SSL configuration
const dbSSLMode = String(process.env.DB_SSL || '')
  .trim()
  .toUpperCase();

console.log('========== DATABASE SSL DEBUG ==========');
console.log('DB_SSL:', JSON.stringify(dbSSLMode));

let sslOption = false;

if (dbSSLMode === 'REQUIRED') {
  const caPath = path.resolve(
    __dirname,
    '../certs/isrgrootx1.pem'
  );

  console.log('CA path:', caPath);
  console.log('CA exists:', fs.existsSync(caPath));

  if (!fs.existsSync(caPath)) {
    throw new Error(`TiDB CA certificate not found: ${caPath}`);
  }

  sslOption = {
    ca: fs.readFileSync(caPath),
    minVersion: 'TLSv1.2',
    rejectUnauthorized: true
  };
}

console.log('SSL enabled:', Boolean(sslOption));
console.log('CA loaded:', Boolean(sslOption?.ca));
console.log('========================================');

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

pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Database connection FAILED:', err.message);
  } else {
    console.log('✅ TiDB/MySQL database connected successfully!');
    connection.release();
  }
});

module.exports = promisePool;
