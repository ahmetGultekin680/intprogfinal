-- ============================================================
-- SCHOOL MANAGEMENT SYSTEM — MySQL Init Script
-- Database: school_db
-- Pattern: id (AI PK), date (DATETIME), value (JSON)
-- ============================================================

CREATE DATABASE IF NOT EXISTS school_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE school_db;

-- ============================================================
-- CORE TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    role  ENUM('supervisor','teacher','student','parent') NOT NULL,
    date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    value JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS logs (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    value JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS files (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    value JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    value JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS announcements (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    value JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS assignments (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    value JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS grades (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    value JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS attendance (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    value JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS schedules (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    value JSON NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS permissions (
    id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    date  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    value JSON NOT NULL
) ENGINE=InnoDB;

-- ============================================================
-- VIEWS
-- ============================================================

CREATE OR REPLACE VIEW v_users_summary AS
SELECT
    id,
    role,
    date,
    JSON_UNQUOTE(JSON_EXTRACT(value, '$.name'))  AS name,
    JSON_UNQUOTE(JSON_EXTRACT(value, '$.email')) AS email,
    JSON_UNQUOTE(JSON_EXTRACT(value, '$.active')) AS active
FROM users;

CREATE OR REPLACE VIEW v_recent_logs AS
SELECT
    id,
    date,
    JSON_UNQUOTE(JSON_EXTRACT(value, '$.user_id'))  AS user_id,
    JSON_UNQUOTE(JSON_EXTRACT(value, '$.action'))   AS action,
    JSON_UNQUOTE(JSON_EXTRACT(value, '$.entity'))   AS entity,
    JSON_UNQUOTE(JSON_EXTRACT(value, '$.result'))   AS result
FROM logs
ORDER BY date DESC;

-- ============================================================
-- FUNCTIONS
-- ============================================================

DELIMITER $$

CREATE FUNCTION IF NOT EXISTS fn_user_exists(p_email VARCHAR(255))
RETURNS TINYINT DETERMINISTIC
BEGIN
    DECLARE cnt INT;
    SELECT COUNT(*) INTO cnt FROM users
    WHERE JSON_UNQUOTE(JSON_EXTRACT(value, '$.email')) = p_email;
    RETURN cnt > 0;
END$$

CREATE FUNCTION IF NOT EXISTS fn_get_user_role(p_id INT)
RETURNS VARCHAR(20) DETERMINISTIC
BEGIN
    DECLARE r VARCHAR(20);
    SELECT role INTO r FROM users WHERE id = p_id LIMIT 1;
    RETURN IFNULL(r, 'unknown');
END$$

-- ============================================================
-- STORED PROCEDURES
-- ============================================================

CREATE PROCEDURE IF NOT EXISTS sp_create_user(
    IN p_role  VARCHAR(20),
    IN p_value JSON
)
BEGIN
    INSERT INTO users (role, date, value) VALUES (p_role, NOW(), p_value);
    SELECT LAST_INSERT_ID() AS new_id;
END$$

CREATE PROCEDURE IF NOT EXISTS sp_update_user(
    IN p_id    INT,
    IN p_value JSON
)
BEGIN
    UPDATE users
    SET value = JSON_MERGE_PATCH(value, p_value), date = NOW()
    WHERE id = p_id;
    SELECT ROW_COUNT() AS affected;
END$$

CREATE PROCEDURE IF NOT EXISTS sp_delete_user(IN p_id INT)
BEGIN
    DELETE FROM users WHERE id = p_id;
    SELECT ROW_COUNT() AS affected;
END$$

CREATE PROCEDURE IF NOT EXISTS sp_get_logs(
    IN p_role   VARCHAR(20),
    IN p_limit  INT
)
BEGIN
    IF p_role = 'supervisor' THEN
        SELECT * FROM v_recent_logs LIMIT p_limit;
    ELSE
        SELECT id, date, user_id, action, entity, result
        FROM v_recent_logs
        WHERE user_id = p_role
        LIMIT p_limit;
    END IF;
END$$

CREATE PROCEDURE IF NOT EXISTS sp_get_children(IN p_parent_id INT)
BEGIN
    SELECT u.id, u.date, u.value
    FROM users u
    WHERE u.role = 'student'
      AND JSON_CONTAINS(u.value, CAST(p_parent_id AS JSON), '$.parent_ids');
END$$

CREATE PROCEDURE IF NOT EXISTS sp_log_event(
    IN p_user_id  INT,
    IN p_action   VARCHAR(100),
    IN p_entity   VARCHAR(100),
    IN p_entity_id INT,
    IN p_result   VARCHAR(20),
    IN p_ip       VARCHAR(45)
)
BEGIN
    INSERT INTO logs (date, value) VALUES (
        NOW(),
        JSON_OBJECT(
            'user_id',   p_user_id,
            'action',    p_action,
            'entity',    p_entity,
            'entity_id', p_entity_id,
            'result',    p_result,
            'ip',        p_ip
        )
    );
END$$

-- ============================================================
-- TRIGGERS
-- ============================================================

CREATE TRIGGER IF NOT EXISTS trg_after_user_insert
AFTER INSERT ON users
FOR EACH ROW
BEGIN
    INSERT INTO logs (date, value) VALUES (
        NOW(),
        JSON_OBJECT(
            'user_id',   NEW.id,
            'action',    'CREATE',
            'entity',    'users',
            'entity_id', NEW.id,
            'result',    'success',
            'ip',        '0.0.0.0'
        )
    );
END$$

CREATE TRIGGER IF NOT EXISTS trg_after_user_update
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    INSERT INTO logs (date, value) VALUES (
        NOW(),
        JSON_OBJECT(
            'user_id',   NEW.id,
            'action',    'UPDATE',
            'entity',    'users',
            'entity_id', NEW.id,
            'result',    'success',
            'ip',        '0.0.0.0'
        )
    );
END$$

CREATE TRIGGER IF NOT EXISTS trg_after_user_delete
AFTER DELETE ON users
FOR EACH ROW
BEGIN
    INSERT INTO logs (date, value) VALUES (
        NOW(),
        JSON_OBJECT(
            'user_id',   OLD.id,
            'action',    'DELETE',
            'entity',    'users',
            'entity_id', OLD.id,
            'result',    'success',
            'ip',        '0.0.0.0'
        )
    );
END$$

CREATE TRIGGER IF NOT EXISTS trg_after_file_insert
AFTER INSERT ON files
FOR EACH ROW
BEGIN
    INSERT INTO logs (date, value) VALUES (
        NOW(),
        JSON_OBJECT(
            'user_id',   JSON_UNQUOTE(JSON_EXTRACT(NEW.value, '$.uploader_id')),
            'action',    'UPLOAD',
            'entity',    'files',
            'entity_id', NEW.id,
            'result',    'success',
            'ip',        '0.0.0.0'
        )
    );
END$$

DELIMITER ;
