// Import mysql.
const mysql = require('mysql2');

// Attributing values to the mysql pool (to create connection).
const pool = mysql.createPool({
    host: 'localhost',
    user: 'webapp',
    password: 'webapp123',
    database: 'uk_air_quality',
    allowPublicKeyRetrieval: true
});

// Export the promise version of the pool, so the routes can use await.
module.exports = pool.promise();