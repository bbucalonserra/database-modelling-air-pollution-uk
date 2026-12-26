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
// "/sites", therefore here is only "/".
router.get('/', async (req, res) => {
    // SQL QUERIES.
    // Create variable to store the query of the sites list (used in the form).
    // Here, only sites with PM2.5 and wind data are selected.
    const sqlSites = `
        SELECT DISTINCT s.site_code, s.site_name
        FROM fact_pollution f
        JOIN dim_site s    ON s.site_code = f.site_code
        JOIN dim_weather w ON w.weather_id = f.weather_id
        JOIN dim_period p  ON p.period_id = f.period_id
        WHERE f.pollutant_id = 'pm2.5'
          AND p.year BETWEEN 2022 AND 2025
          AND w.beaufort_force <> 'No data'
        ORDER BY s.site_name`;

    // Question 5: average PM2.5 by wind direction at one site.
    // Here, the original tables are used, since the data mart doesn't have PM2.5 by wind direction.
    // The "?" is replaced by the site chosen in the form. If no site was chosen, the result is empty.
    const sqlDirections = `
        SELECT l.site_name,
               l.site_type,
               ELT(FLOOR(MOD(w.wind_direction + 22.5, 360) / 45) + 1,
                   'N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW') AS wind_sector,
               COUNT(*)                                        AS pm25_hours,
               ROUND(SUM(m.value) / COUNT(*), 2)               AS avg_pm25_sector,
               ROUND(SUM(SUM(m.value)) OVER () / SUM(COUNT(*)) OVER (), 2) AS avg_pm25_site
        FROM measurement m
        JOIN weather_conditions w
          ON w.site_code = m.site_code
         AND w.date = m.date
         AND w.time = m.time
        JOIN location l ON l.site_code = m.site_code
        WHERE m.site_code = ?
          AND m.pollutant_id = 'pm2.5'
          AND m.date BETWEEN '2022-01-01' AND '2025-12-31'
          AND w.wind_direction IS NOT NULL
        GROUP BY l.site_name, l.site_type, wind_sector
        ORDER BY SUM(m.value) / COUNT(*) DESC`;

    // Get the site chosen in the form (it comes from the URL, for example /sites?site=MY1).
    const site = req.query.site;

    // Run the two queries at the same time and wait for both.
    const [[sites], [directions]] = await Promise.all([
        db.query(sqlSites),
        db.query(sqlDirections, [site])
    ]);

    // Send the results to the page.
    res.render('sites', { sites, site, directions });
});

// Export router.
module.exports = router;