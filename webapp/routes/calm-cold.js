// The proposal of this file is to "store" all routes from web server.
// Here, several router.gets (call routes) is going to written.

// Import express.
const express = require("express");

// Import database.
const db = require('../db');

// Create a router to separate routes into different files.
const router = express.Router();

// Calling the route "/", which is the first one when someone get into the webserver.
// Here it's only "/" because the path is relative to the app. In the app, it was set
// "/calm-cold", therefore here is only "/".
router.get('/', (req, res) => {
    res.render('calm-cold')
})

// Export router.
module.exports = router;