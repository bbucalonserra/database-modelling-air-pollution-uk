CREATE USER IF NOT EXISTS 'webapp'@'localhost' IDENTIFIED BY 'webapp123';
GRANT SELECT ON uk_air_quality.* TO 'webapp'@'localhost';