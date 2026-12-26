USE uk_air_quality;

SET NAMES utf8mb4;

INSERT INTO dim_period (year, month, season, is_first_13_days)
SELECT DISTINCT YEAR(date)  AS year,
       MONTH(date)          AS month,
       CASE
           WHEN MONTH(date) IN (12, 1, 2) THEN 'Winter'
           WHEN MONTH(date) IN (3, 4, 5)  THEN 'Spring'
           WHEN MONTH(date) IN (6, 7, 8)  THEN 'Summer'
           ELSE 'Autumn'
       END                  AS season,
       DAY(date) <= 13      AS is_first_13_days
FROM weather_conditions
ORDER BY year, month, is_first_13_days DESC;

INSERT INTO dim_site (site_code, site_name, site_type)
SELECT site_code, site_name, site_type
FROM location;

INSERT INTO dim_pollutant (pollutant_id, pollutant_name, unit)
SELECT pollutant_id, pollutant_name, unit
FROM pollutant
WHERE pollutant_id IN ('no2', 'pm10', 'pm2.5');

INSERT INTO dim_weather (beaufort_force, temp_from_c, temp_to_c)
SELECT DISTINCT CASE
           WHEN w.wind_speed IS NULL              THEN 'No data'
           WHEN ROUND(w.wind_speed / 0.514) < 1   THEN '0 Calm'
           WHEN ROUND(w.wind_speed / 0.514) <= 3  THEN '1 Light air'
           WHEN ROUND(w.wind_speed / 0.514) <= 6  THEN '2 Light breeze'
           WHEN ROUND(w.wind_speed / 0.514) <= 10 THEN '3 Gentle breeze'
           WHEN ROUND(w.wind_speed / 0.514) <= 16 THEN '4 Moderate breeze'
           WHEN ROUND(w.wind_speed / 0.514) <= 21 THEN '5 Fresh breeze'
           WHEN ROUND(w.wind_speed / 0.514) <= 27 THEN '6 Strong breeze'
           ELSE '7+ Near gale or stronger'
       END AS beaufort_force,
       FLOOR(w.air_temperature / 5) * 5     AS temp_from_c,
       FLOOR(w.air_temperature / 5) * 5 + 5 AS temp_to_c
FROM weather_conditions w
ORDER BY beaufort_force, temp_from_c;

INSERT INTO fact_pollution (period_id, site_code, pollutant_id, weather_id, is_no2_exceedance,
                            hours, value_sum, wind_speed_sum, air_temperature_sum)
SELECT p.period_id,
       g.site_code,
       g.pollutant_id,
       d.weather_id,
       g.is_no2_exceedance,
       g.hours,
       g.value_sum,
       g.wind_speed_sum,
       g.air_temperature_sum
FROM (
    SELECT STRAIGHT_JOIN
           m.site_code,
           m.pollutant_id,
           YEAR(m.date)       AS year,
           MONTH(m.date)      AS month,
           DAY(m.date) <= 13  AS is_first_13_days,
           CASE
               WHEN w.wind_speed IS NULL              THEN 'No data'
               WHEN ROUND(w.wind_speed / 0.514) < 1   THEN '0 Calm'
               WHEN ROUND(w.wind_speed / 0.514) <= 3  THEN '1 Light air'
               WHEN ROUND(w.wind_speed / 0.514) <= 6  THEN '2 Light breeze'
               WHEN ROUND(w.wind_speed / 0.514) <= 10 THEN '3 Gentle breeze'
               WHEN ROUND(w.wind_speed / 0.514) <= 16 THEN '4 Moderate breeze'
               WHEN ROUND(w.wind_speed / 0.514) <= 21 THEN '5 Fresh breeze'
               WHEN ROUND(w.wind_speed / 0.514) <= 27 THEN '6 Strong breeze'
               ELSE '7+ Near gale or stronger'
           END AS beaufort_force,
           FLOOR(w.air_temperature / 5) * 5             AS temp_from_c,
           m.pollutant_id = 'no2' AND m.value > 200     AS is_no2_exceedance,
           COUNT(*)                                     AS hours,
           SUM(m.value)                                 AS value_sum,
           SUM(w.wind_speed)                            AS wind_speed_sum,
           SUM(w.air_temperature)                       AS air_temperature_sum
    FROM weather_conditions w
    JOIN measurement m
      ON m.site_code = w.site_code
     AND m.date = w.date
     AND m.time = w.time
    WHERE m.pollutant_id IN ('no2', 'pm10', 'pm2.5')
    GROUP BY m.site_code, m.pollutant_id, year, month, is_first_13_days,
             beaufort_force, temp_from_c, is_no2_exceedance
) g
JOIN dim_period p
  ON p.year = g.year
 AND p.month = g.month
 AND p.is_first_13_days = g.is_first_13_days
JOIN dim_weather d
  ON d.beaufort_force = g.beaufort_force
 AND d.temp_from_c <=> g.temp_from_c;

INSERT INTO fact_weather (period_id, site_code, weather_id, wind_sector, hours, wind_speed_sum)
SELECT p.period_id,
       g.site_code,
       d.weather_id,
       g.wind_sector,
       g.hours,
       g.wind_speed_sum
FROM (
    SELECT w.site_code,
           YEAR(w.date)       AS year,
           MONTH(w.date)      AS month,
           DAY(w.date) <= 13  AS is_first_13_days,
           CASE
               WHEN w.wind_speed IS NULL              THEN 'No data'
               WHEN ROUND(w.wind_speed / 0.514) < 1   THEN '0 Calm'
               WHEN ROUND(w.wind_speed / 0.514) <= 3  THEN '1 Light air'
               WHEN ROUND(w.wind_speed / 0.514) <= 6  THEN '2 Light breeze'
               WHEN ROUND(w.wind_speed / 0.514) <= 10 THEN '3 Gentle breeze'
               WHEN ROUND(w.wind_speed / 0.514) <= 16 THEN '4 Moderate breeze'
               WHEN ROUND(w.wind_speed / 0.514) <= 21 THEN '5 Fresh breeze'
               WHEN ROUND(w.wind_speed / 0.514) <= 27 THEN '6 Strong breeze'
               ELSE '7+ Near gale or stronger'
           END AS beaufort_force,
           FLOOR(w.air_temperature / 5) * 5 AS temp_from_c,
           IFNULL(ELT(FLOOR(MOD(w.wind_direction + 22.5, 360) / 45) + 1,
               'N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'), 'No data') AS wind_sector,
           COUNT(*)                         AS hours,
           SUM(w.wind_speed)                AS wind_speed_sum
    FROM weather_conditions w
    GROUP BY w.site_code, year, month, is_first_13_days, beaufort_force, temp_from_c, wind_sector
) g
JOIN dim_period p
  ON p.year = g.year
 AND p.month = g.month
 AND p.is_first_13_days = g.is_first_13_days
JOIN dim_weather d
  ON d.beaufort_force = g.beaufort_force
 AND d.temp_from_c <=> g.temp_from_c;
