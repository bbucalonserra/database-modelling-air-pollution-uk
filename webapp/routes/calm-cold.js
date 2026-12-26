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
router.get('/', async (req, res) => {
    // SQL QUERIES.
    // Question 3: the 20 sites with the highest NO2 during calm and cold hours.
    // Here, calm and cold means Beaufort 0 or 1 and air temperature below 0 °C.
    const sqlSites = `
        SELECT s.site_name,
               s.site_type,
               SUM(CASE WHEN f.pollutant_id = 'no2' THEN f.hours END) AS no2_hours,
               ROUND(SUM(CASE WHEN f.pollutant_id = 'no2' THEN f.value_sum END)
                   / SUM(CASE WHEN f.pollutant_id = 'no2' THEN f.hours END), 2) AS avg_no2,
               ROUND(SUM(CASE WHEN f.pollutant_id = 'pm10' THEN f.value_sum END)
                   / SUM(CASE WHEN f.pollutant_id = 'pm10' THEN f.hours END), 2) AS avg_pm10,
               ROUND(SUM(CASE WHEN f.pollutant_id = 'pm2.5' THEN f.value_sum END)
                   / SUM(CASE WHEN f.pollutant_id = 'pm2.5' THEN f.hours END), 2) AS avg_pm25
        FROM fact_pollution f
        JOIN dim_weather w ON w.weather_id = f.weather_id
        JOIN dim_period p  ON p.period_id = f.period_id
        JOIN dim_site s    ON s.site_code = f.site_code
        WHERE p.year BETWEEN 2022 AND 2025
          AND w.beaufort_force IN ('0 Calm', '1 Light air')
          AND w.temp_from_c < 0
        GROUP BY s.site_code, s.site_name, s.site_type
        ORDER BY avg_no2 DESC
        LIMIT 20`;

    // Question 4: percentage of calm and cold hours by month and year.
    const sqlMonths = `
        SELECT month,
               ROUND(100 * SUM(CASE WHEN year = 2022 AND is_calm_cold THEN hours ELSE 0 END)
                         / SUM(CASE WHEN year = 2022 THEN hours END), 2) AS pct_2022,
               ROUND(100 * SUM(CASE WHEN year = 2023 AND is_calm_cold THEN hours ELSE 0 END)
                         / SUM(CASE WHEN year = 2023 THEN hours END), 2) AS pct_2023,
               ROUND(100 * SUM(CASE WHEN year = 2024 AND is_calm_cold THEN hours ELSE 0 END)
                         / SUM(CASE WHEN year = 2024 THEN hours END), 2) AS pct_2024,
               ROUND(100 * SUM(CASE WHEN year = 2025 AND is_calm_cold THEN hours ELSE 0 END)
                         / SUM(CASE WHEN year = 2025 THEN hours END), 2) AS pct_2025
        FROM (
            SELECT p.year,
                   p.month,
                   f.hours,
                   w.beaufort_force IN ('0 Calm', '1 Light air') AND w.temp_from_c < 0 AS is_calm_cold
            FROM fact_weather f
            JOIN dim_weather w ON w.weather_id = f.weather_id
            JOIN dim_period p  ON p.period_id = f.period_id
            WHERE p.year BETWEEN 2022 AND 2025
              AND w.beaufort_force <> 'No data'
        ) a
        GROUP BY month
        ORDER BY month`;

    // Run the two queries at the same time and wait for both.
    const [[sites], [months]] = await Promise.all([
        db.query(sqlSites),
        db.query(sqlMonths)
    ]);

    // Send the results to the page.
    res.render('calm-cold', { sites, months });
});

// Export router.
module.exports = router;