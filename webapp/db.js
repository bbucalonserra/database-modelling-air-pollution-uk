// Import mysql.
const mysql = require('mysql2');

// Attributing values to the mysql pool (to create connection).
const pool = mysql.createPool({
    host: 'localhost',
    user: 'dev',
    password: 'dev123',
    database: 'uk_air_quality'
});

module.exports = pool;