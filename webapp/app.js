// Import express.
const express = require("express");

// Create variable to attribute express.
const app = express()

// Create variable to require ("call") 
const main = require("./routes/main");
const calm_cold = require("./routes/calm-cold")
const el_nino = require("./routes/el-nino")
const no2_limit = require("./routes/no2-limit")
const sites = require("./routes/sites")
const weather = require("./routes/weather")

// App configurations:
// 1. Set stores information of configurations in webserver.
app.set('view engine', 'ejs');

// Serve the static files (CSS) from the public folder.
app.use(express.static(__dirname + '/public'));

// 2. App use is used to connect something to web server.
// Here, states that everything that starts with "/" must go through main.
app.use('/', main);
app.use('/calm-cold', calm_cold)
app.use('/el-nino', el_nino)
app.use('/no2-limit', no2_limit)
app.use('/sites', sites)
app.use('/weather', weather)

// Error handler: receives the errors from all routes.
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).send('Database error');
});

// Listening to the port. It does not load previously stored files, it only stores in memory.
app.listen(3000, function() {
    console.log(`Listening...`)
})