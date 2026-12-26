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
// "/no2-limit", therefore here is only "/".
router.get('/', async (req, res) => {
    // SQL QUERIES.
    // Question 7: number of NO2 exceedances (hourly mean above 200 µg/m³) by site and year.
    const sqlSites = `
        SELECT s.site_name,
               s.site_type,
               SUM(CASE WHEN p.year = 2022 THEN f.hours ELSE 0 END) AS exceedances_2022,
               SUM(CASE WHEN p.year = 2023 THEN f.hours ELSE 0 END) AS exceedances_2023,
               SUM(CASE WHEN p.year = 2024 THEN f.hours ELSE 0 END) AS exceedances_2024,
               SUM(CASE WHEN p.year = 2025 THEN f.hours ELSE 0 END) AS exceedances_2025,
               SUM(f.hours) AS exceedances_total
        FROM fact_pollution f
        JOIN dim_period p ON p.period_id = f.period_id
        JOIN dim_site s   ON s.site_code = f.site_code
        WHERE f.is_no2_exceedance = 1
          AND p.year BETWEEN 2022 AND 2025
        GROUP BY s.site_code, s.site_name, s.site_type
        ORDER BY exceedances_total DESC, s.site_name`;

    // Question 8: number of NO2 exceedances by month and year.
    // Here, months without exceedances don't appear.
    const sqlMonths = `
        SELECT p.month,
               SUM(CASE WHEN p.year = 2022 THEN f.hours ELSE 0 END) AS exceedances_2022,
               SUM(CASE WHEN p.year = 2023 THEN f.hours ELSE 0 END) AS exceedances_2023,
               SUM(CASE WHEN p.year = 2024 THEN f.hours ELSE 0 END) AS exceedances_2024,
               SUM(CASE WHEN p.year = 2025 THEN f.hours ELSE 0 END) AS exceedances_2025,
               SUM(f.hours) AS exceedances_total
        FROM fact_pollution f
        JOIN dim_period p ON p.period_id = f.period_id
        WHERE f.is_no2_exceedance = 1
          AND p.year BETWEEN 2022 AND 2025
        GROUP BY p.month
        ORDER BY p.month`;

    // Question 9: average wind speed and air temperature during NO2 exceedances and all other hours.
    const sqlWeather = `
        SELECT CASE WHEN f.is_no2_exceedance = 1 THEN 'NO2 exceedance' ELSE 'All other hours' END AS hour_type,
               SUM(f.hours)                                        AS no2_hours,
               ROUND(SUM(f.wind_speed_sum) / SUM(f.hours), 2)      AS avg_wind_speed_ms,
               ROUND(SUM(f.air_temperature_sum) / SUM(f.hours), 2) AS avg_air_temperature_c
        FROM fact_pollution f
        JOIN dim_weather w ON w.weather_id = f.weather_id
        JOIN dim_period p  ON p.period_id = f.period_id
        WHERE f.pollutant_id = 'no2'
          AND p.year BETWEEN 2022 AND 2025
          AND w.beaufort_force <> 'No data'
        GROUP BY hour_type
        ORDER BY hour_type`;

    // Run the three queries at the same time and wait for all of them.
    const [[sites], [months], [weather]] = await Promise.all([
        db.query(sqlSites),
        db.query(sqlMonths),
        db.query(sqlWeather)
    ]);

    // Send the results to the page.
    res.render('no2-limit', { sites, months, weather });
});

// Export router.
module.exports = router;