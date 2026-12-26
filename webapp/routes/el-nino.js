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
// "/el-nino", therefore here is only "/".
router.get('/', async (req, res) => {
    // SQL QUERIES.
    // Question 10: average wind speed in autumn 2022 (La Niña) and autumn 2023 (El Niño).
    const sqlSpeed = `
        SELECT ROUND(SUM(CASE WHEN p.year = 2022 THEN f.wind_speed_sum END)
                   / SUM(CASE WHEN p.year = 2022 THEN f.hours END), 2) AS autumn_2022_la_nina,
               ROUND(SUM(CASE WHEN p.year = 2023 THEN f.wind_speed_sum END)
                   / SUM(CASE WHEN p.year = 2023 THEN f.hours END), 2) AS autumn_2023_el_nino
        FROM fact_weather f
        JOIN dim_weather w ON w.weather_id = f.weather_id
        JOIN dim_period p  ON p.period_id = f.period_id
        WHERE p.season = 'Autumn'
          AND p.year IN (2022, 2023)
          AND w.beaufort_force <> 'No data'`;

    // Question 11: hours by wind direction in autumn 2022 (La Niña) and autumn 2023 (El Niño).
    // Here, the percentage is also calculated, since the total of hours is different in each year.
    const sqlDirections = `
        SELECT wind_sector,
               hours_2022,
               ROUND(100 * hours_2022 / SUM(hours_2022) OVER (), 1) AS pct_2022,
               hours_2023,
               ROUND(100 * hours_2023 / SUM(hours_2023) OVER (), 1) AS pct_2023
        FROM (
            SELECT f.wind_sector,
                   SUM(CASE WHEN p.year = 2022 THEN f.hours END) AS hours_2022,
                   SUM(CASE WHEN p.year = 2023 THEN f.hours END) AS hours_2023
            FROM fact_weather f
            JOIN dim_period p ON p.period_id = f.period_id
            WHERE p.season = 'Autumn'
              AND p.year IN (2022, 2023)
              AND f.wind_sector <> 'No data'
            GROUP BY f.wind_sector
        ) a
        ORDER BY FIELD(wind_sector, 'N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW')`;

    // Question 12: average pollution in autumn 2022 (La Niña), 2023 (El Niño) and 2026 (record El Niño).
    const sqlAutumn = `
        SELECT d.pollutant_name,
               ROUND(SUM(CASE WHEN p.year = 2022 THEN f.value_sum END)
                   / SUM(CASE WHEN p.year = 2022 THEN f.hours END), 2) AS autumn_2022_la_nina,
               ROUND(SUM(CASE WHEN p.year = 2023 THEN f.value_sum END)
                   / SUM(CASE WHEN p.year = 2023 THEN f.hours END), 2) AS autumn_2023_el_nino,
               ROUND(SUM(CASE WHEN p.year = 2026 THEN f.value_sum END)
                   / SUM(CASE WHEN p.year = 2026 THEN f.hours END), 2) AS autumn_2026_super_el_nino
        FROM fact_pollution f
        JOIN dim_period p    ON p.period_id = f.period_id
        JOIN dim_pollutant d ON d.pollutant_id = f.pollutant_id
        WHERE p.season = 'Autumn'
          AND p.year IN (2022, 2023, 2026)
        GROUP BY d.pollutant_id, d.pollutant_name
        ORDER BY FIELD(d.pollutant_id, 'no2', 'pm10', 'pm2.5')`;

    // Question 13: average pollution from 1 to 13 December in each year.
    const sqlDecember = `
        SELECT d.pollutant_name,
               ROUND(SUM(CASE WHEN p.year = 2022 THEN f.value_sum END)
                   / SUM(CASE WHEN p.year = 2022 THEN f.hours END), 2) AS dec_1_13_2022,
               ROUND(SUM(CASE WHEN p.year = 2023 THEN f.value_sum END)
                   / SUM(CASE WHEN p.year = 2023 THEN f.hours END), 2) AS dec_1_13_2023,
               ROUND(SUM(CASE WHEN p.year = 2024 THEN f.value_sum END)
                   / SUM(CASE WHEN p.year = 2024 THEN f.hours END), 2) AS dec_1_13_2024,
               ROUND(SUM(CASE WHEN p.year = 2025 THEN f.value_sum END)
                   / SUM(CASE WHEN p.year = 2025 THEN f.hours END), 2) AS dec_1_13_2025,
               ROUND(SUM(CASE WHEN p.year = 2026 THEN f.value_sum END)
                   / SUM(CASE WHEN p.year = 2026 THEN f.hours END), 2) AS dec_1_13_2026
        FROM fact_pollution f
        JOIN dim_period p    ON p.period_id = f.period_id
        JOIN dim_pollutant d ON d.pollutant_id = f.pollutant_id
        WHERE p.month = 12
          AND p.is_first_13_days = 1
        GROUP BY d.pollutant_id, d.pollutant_name
        ORDER BY FIELD(d.pollutant_id, 'no2', 'pm10', 'pm2.5')`;

    // Run the four queries at the same time and wait for all of them.
    const [[speed], [directions], [autumn], [december]] = await Promise.all([
        db.query(sqlSpeed),
        db.query(sqlDirections),
        db.query(sqlAutumn),
        db.query(sqlDecember)
    ]);

    // Send the results to the page.
    res.render('el-nino', { speed, directions, autumn, december });
});

// Export router.
module.exports = router;