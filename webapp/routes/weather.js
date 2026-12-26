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
// "/weather", therefore here is only "/".
router.get('/', async (req, res) => {
    // SQL QUERIES.
    // First, create a variable for each query. They read the data mart (sql/mart), since the
    // original tables are too big to be joined every time the page is opened.
    // Question 1: average pollution by Beaufort wind force.
    const sqlWind = `
        SELECT w.beaufort_force,
               ROUND(SUM(CASE WHEN f.pollutant_id = 'no2' THEN f.value_sum END)
                   / SUM(CASE WHEN f.pollutant_id = 'no2' THEN f.hours END), 2) AS avg_no2,
               ROUND(SUM(CASE WHEN f.pollutant_id = 'pm10' THEN f.value_sum END)
                   / SUM(CASE WHEN f.pollutant_id = 'pm10' THEN f.hours END), 2) AS avg_pm10,
               ROUND(SUM(CASE WHEN f.pollutant_id = 'pm2.5' THEN f.value_sum END)
                   / SUM(CASE WHEN f.pollutant_id = 'pm2.5' THEN f.hours END), 2) AS avg_pm25
        FROM fact_pollution f
        JOIN dim_weather w ON w.weather_id = f.weather_id
        JOIN dim_period p  ON p.period_id = f.period_id
        WHERE p.year BETWEEN 2022 AND 2025
          AND w.beaufort_force <> 'No data'
        GROUP BY w.beaufort_force
        ORDER BY w.beaufort_force`;

    // Question 2: average pollution by air temperature band.
    const sqlTemperature = `
        SELECT w.temp_from_c,
               w.temp_to_c,
               ROUND(SUM(CASE WHEN f.pollutant_id = 'no2' THEN f.value_sum END)
                   / SUM(CASE WHEN f.pollutant_id = 'no2' THEN f.hours END), 2) AS avg_no2,
               ROUND(SUM(CASE WHEN f.pollutant_id = 'pm10' THEN f.value_sum END)
                   / SUM(CASE WHEN f.pollutant_id = 'pm10' THEN f.hours END), 2) AS avg_pm10,
               ROUND(SUM(CASE WHEN f.pollutant_id = 'pm2.5' THEN f.value_sum END)
                   / SUM(CASE WHEN f.pollutant_id = 'pm2.5' THEN f.hours END), 2) AS avg_pm25
        FROM fact_pollution f
        JOIN dim_weather w ON w.weather_id = f.weather_id
        JOIN dim_period p  ON p.period_id = f.period_id
        WHERE p.year BETWEEN 2022 AND 2025
          AND w.temp_from_c IS NOT NULL
        GROUP BY w.temp_from_c, w.temp_to_c
        ORDER BY w.temp_from_c`;

    // Question 6: NO2 at Urban Traffic and Urban Background sites by Beaufort wind force.
    const sqlTraffic = `
        SELECT beaufort_force,
               ROUND(urban_traffic, 2)                                AS avg_no2_urban_traffic,
               ROUND(urban_background, 2)                             AS avg_no2_urban_background,
               ROUND(urban_traffic - urban_background, 2)             AS gap,
               ROUND(100 * (urban_traffic / urban_background - 1), 1) AS pct_higher
        FROM (
            SELECT w.beaufort_force,
                   SUM(CASE WHEN s.site_type = 'Urban Traffic' THEN f.value_sum END)
                         / SUM(CASE WHEN s.site_type = 'Urban Traffic' THEN f.hours END) AS urban_traffic,
                   SUM(CASE WHEN s.site_type = 'Urban Background' THEN f.value_sum END)
                         / SUM(CASE WHEN s.site_type = 'Urban Background' THEN f.hours END) AS urban_background
            FROM fact_pollution f
            JOIN dim_weather w ON w.weather_id = f.weather_id
            JOIN dim_period p  ON p.period_id = f.period_id
            JOIN dim_site s    ON s.site_code = f.site_code
            WHERE f.pollutant_id = 'no2'
              AND p.year BETWEEN 2022 AND 2025
              AND w.beaufort_force <> 'No data'
            GROUP BY w.beaufort_force
        ) a
        ORDER BY beaufort_force`;

    // Second, run the three queries at the same time and wait for all of them.
    const [[wind], [temperature], [traffic]] = await Promise.all([
        db.query(sqlWind),
        db.query(sqlTemperature),
        db.query(sqlTraffic)
    ]);

    // Third, send the results to the page.
    res.render('weather', { wind, temperature, traffic });
});

// Export router.eu
module.exports = router;