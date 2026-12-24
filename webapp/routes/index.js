// Import express.
const express = require("express");

// Create a router to separate routes into different files.
const router = express.Router();

//
router.get('/', (req, res) => {
    res.send('Hello world!')
})

// Export router.
module.exports = router;