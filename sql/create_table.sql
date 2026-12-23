CREATE TABLE location (
    site_code        VARCHAR(10)     PRIMARY KEY,
    site_name        VARCHAR(100)    NOT NULL UNIQUE,
    site_type        VARCHAR(50),
    latitude         DECIMAL(7, 5)   NOT NULL,
    longitude        DECIMAL(8, 5)   NOT NULL,

    UNIQUE (latitude, longitude)
);

CREATE TABLE pollutant (
    pollutant_id     VARCHAR(10)     PRIMARY KEY,
    pollutant_name   VARCHAR(30)     NOT NULL UNIQUE,
    unit             VARCHAR(10)     NOT NULL
);

CREATE TABLE weather_conditions (
    site_code        VARCHAR(10)     NOT NULL,
    date             DATE            NOT NULL,
    time             TIME            NOT NULL,
    air_temperature  DECIMAL(4, 1),
    wind_direction   DECIMAL(4, 1),
    wind_speed       DECIMAL(4, 1),

    PRIMARY KEY (site_code, date, time),
    FOREIGN KEY (site_code) REFERENCES location (site_code)
);

CREATE TABLE measurement (
    site_code        VARCHAR(10)     NOT NULL,
    date             DATE            NOT NULL,
    time             TIME            NOT NULL,
    pollutant_id     VARCHAR(10)     NOT NULL,
    value            DECIMAL(10, 5)  NOT NULL,

    PRIMARY KEY (site_code, date, time, pollutant_id),
    FOREIGN KEY (site_code)    REFERENCES location (site_code),
    FOREIGN KEY (pollutant_id) REFERENCES pollutant (pollutant_id)
);

CREATE INDEX idx_measurement_pollutant_date ON measurement (pollutant_id, date);