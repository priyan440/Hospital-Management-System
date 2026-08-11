-- Create database if not exists
CREATE DATABASE IF NOT EXISTS sp_hospitals;
USE sp_hospitals;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    hospital_id VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(255),
    role VARCHAR(50) NOT NULL,
    specialization VARCHAR(255),
    gender VARCHAR(50),
    age INT,
    address VARCHAR(255),
    qualification VARCHAR(255) DEFAULT 'MBBS, MD',
    experience VARCHAR(255) DEFAULT '10 Years Experience',
    consultation_fee DOUBLE DEFAULT 500.0,
    available_time VARCHAR(255) DEFAULT '09:00 AM - 05:00 PM',
    status_availability VARCHAR(255) DEFAULT 'Available',
    department VARCHAR(255),
    consultation_room VARCHAR(255),
    designation VARCHAR(255),
    ward_assignment VARCHAR(255),
    shift_details VARCHAR(255) DEFAULT 'Day Shift (08:00 AM - 04:00 PM)',
    profile_picture LONGTEXT,
    digital_signature LONGTEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create counters table
CREATE TABLE IF NOT EXISTS counters (
    role VARCHAR(50) PRIMARY KEY,
    last_number INT NOT NULL
);

-- Seed initial admin user if not exists
-- The password is 'password' (encrypted with BCrypt)
INSERT INTO users (hospital_id, password, full_name, email, phone, role, status)
SELECT 'ADMIN001', '$2a$10$V.EwBq0T1Bv61uD75F0vveBv6mS/n/v1NlK6vJ6.oYx48xV3zP05e', 'Super Administrator', 'admin@sphospitals.com', '+1 (555) 999-0001', 'ADMIN', 'ACTIVE'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM users WHERE hospital_id = 'ADMIN001');

-- Seed second admin user 'admin'
INSERT INTO users (hospital_id, password, full_name, email, phone, role, status)
SELECT 'admin', '$2a$10$V.EwBq0T1Bv61uD75F0vveBv6mS/n/v1NlK6vJ6.oYx48xV3zP05e', 'Super Administrator', 'admin2@sphospitals.com', '+1 (555) 999-0002', 'ADMIN', 'ACTIVE'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM users WHERE hospital_id = 'admin');

-- Seed counters
INSERT INTO counters (role, last_number)
SELECT 'ADMIN', 1 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM counters WHERE role = 'ADMIN');
INSERT INTO counters (role, last_number)
SELECT 'DOCTOR', 100 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM counters WHERE role = 'DOCTOR');
INSERT INTO counters (role, last_number)
SELECT 'PATIENT', 100 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM counters WHERE role = 'PATIENT');
INSERT INTO counters (role, last_number)
SELECT 'RECEPTIONIST', 100 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM counters WHERE role = 'RECEPTIONIST');
INSERT INTO counters (role, last_number)
SELECT 'LABORATORY', 100 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM counters WHERE role = 'LABORATORY');
INSERT INTO counters (role, last_number)
SELECT 'PHARMACIST', 100 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM counters WHERE role = 'PHARMACIST');
INSERT INTO counters (role, last_number)
SELECT 'NURSE', 100 FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM counters WHERE role = 'NURSE');
