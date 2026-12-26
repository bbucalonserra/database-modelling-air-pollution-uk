USE uk_air_quality;

CREATE TABLE dim_period (
    period_id            INT             AUTO_INCREMENT PRIMARY KEY,
    year                 SMALLINT        NOT NULL,
    month                TINYINT         NOT NULL,
    season               VARCHAR(10)     NOT NULL,
    is_first_13_days     BOOLEAN         NOT NULL,

    UNIQUE (year, month, is_first_13_days)
);

CREATE TABLE dim_site (
    site_code            VARCHAR(10)     PRIMARY KEY,
    site_name            VARCHAR(100)    NOT NULL UNIQUE,
    site_type            VARCHAR(50)
);

CREATE TABLE dim_pollutant (
    pollutant_id         VARCHAR(10)     PRIMARY KEY,
    pollutant_name       VARCHAR(30)     NOT NULL UNIQUE,
    unit                 VARCHAR(10)     NOT NULL
);

CREATE TABLE dim_weather (
    weather_id           INT             AUTO_INCREMENT PRIMARY KEY,
    beaufort_force       VARCHAR(30)     NOT NULL,
    temp_from_c          SMALLINT,
    temp_to_c            SMALLINT,

    UNIQUE (beaufort_force, temp_from_c)
);

CREATE TABLE fact_pollution (
    period_id            INT             NOT NULL,
    site_code            VARCHAR(10)     NOT NULL,
    pollutant_id         VARCHAR(10)     NOT NULL,
    weather_id           INT             NOT NULL,
    is_no2_exceedance    BOOLEAN         NOT NULL,
    hours                INT             NOT NULL,
    value_sum            DECIMAL(20, 5)  NOT NULL,
    wind_speed_sum       DECIMAL(12, 1),
    air_temperature_sum  DECIMAL(12, 1),

    PRIMARY KEY (period_id, site_code, pollutant_id, weather_id, is_no2_exceedance),
    FOREIGN KEY (period_id)    REFERENCES dim_period (period_id),
    FOREIGN KEY (site_code)    REFERENCES dim_site (site_code),
    FOREIGN KEY (pollutant_id) REFERENCES dim_pollutant (pollutant_id),
    FOREIGN KEY (weather_id)   REFERENCES dim_weather (weather_id)
);

CREATE TABLE fact_weather (
    period_id            INT             NOT NULL,
    site_code            VARCHAR(10)     NOT NULL,
    weather_id           INT             NOT NULL,
    wind_sector          VARCHAR(10)     NOT NULL,
    hours                INT             NOT NULL,
    wind_speed_sum       DECIMAL(12, 1),

    PRIMARY KEY (period_id, site_code, weather_id, wind_sector),
    FOREIGN KEY (period_id)  REFERENCES dim_period (period_id),
    FOREIGN KEY (site_code)  REFERENCES dim_site (site_code),
    FOREIGN KEY (weather_id) REFERENCES dim_weather (weather_id)
);
