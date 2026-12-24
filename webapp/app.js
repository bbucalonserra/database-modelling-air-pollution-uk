// Import express.
const express = require("express");

const app = express()

//
const index = require("./routes/index");

//
app.use('/', index);

// Listening to the port. It does not load previously stored files, it only stores in memory.
app.listen(3000, function() {
    console.log(`Listening...`)
})
