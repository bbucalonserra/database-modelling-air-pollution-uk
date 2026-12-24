// The proposal of this file is to "store" all routes from web server.
// Here, several router.gets (call routes) is going to written.

// Import express.
const express = require("express");

// Import database.
const db = require('../db');

// Create a router to separate routes into different files.
const router = express.Router();

// Calling the route "/", which is the first one when someone get into the webserver.
router.get('/', (req, res) => {
    res.render('home')
})

// // test
// router.get('/test', (req, res) => {
//     db.query('SELECT COUNT(*) AS n FROM location', (err, rows) => {
//         // "What happens if the database returns"
//         // If error.
//         if (err) {
//             return res.send('Database error: ' + err.message);
//         }

//         // Ir not error.
//         res.send('Sites: ' + rows[0].n) // Rows is a list of rows from mysql. Rows[0] is the first one.
//     });
// });

// Export router.
module.exports = router;