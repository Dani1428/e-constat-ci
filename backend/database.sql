-- Database Initialization Script for E-Constat
-- Run this script to create the database and tables from scratch

CREATE DATABASE IF NOT EXISTS e_constat_db;
USE e_constat_db;

-- Users Table (Police Officers, Admins)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    matricule VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'OFFICER', 'VIEWER') DEFAULT 'OFFICER',
    is_active BOOLEAN DEFAULT TRUE,
    biometric_key VARCHAR(255),
    last_login DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Reports (Constats) Table
CREATE TABLE IF NOT EXISTS reports (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL, -- e.g. "882-AF"
    status ENUM('DRAFT', 'PENDING_SYNC', 'SUBMITTED', 'VALIDATED', 'ARCHIVED') DEFAULT 'DRAFT',
    officer_id VARCHAR(36) NOT NULL,
    
    -- Context
    latitude DOUBLE,
    longitude DOUBLE,
    location_name VARCHAR(255),
    weather VARCHAR(50),
    accident_date DATETIME NOT NULL,
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (officer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Vehicles Table
CREATE TABLE IF NOT EXISTS vehicles (
    id VARCHAR(36) PRIMARY KEY,
    report_id VARCHAR(36) NOT NULL,
    type VARCHAR(50), -- car, truck, moto
    
    -- Identification
    plate VARCHAR(20) NOT NULL,
    make VARCHAR(50),
    model VARCHAR(50),
    color VARCHAR(30),
    
    -- Insurance
    insurance_name VARCHAR(100),
    policy_number VARCHAR(100),
    
    -- Driver
    driver_name VARCHAR(255),
    driver_license VARCHAR(50),
    driver_phone VARCHAR(20),
    
    -- Damages (stored as JSON)
    damage_points JSON, 
    
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
);

-- Witnesses Table
CREATE TABLE IF NOT EXISTS witnesses (
    id VARCHAR(36) PRIMARY KEY,
    report_id VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(100), -- pedestrian, passenger
    phone VARCHAR(20),
    
    statement TEXT,
    audio_url VARCHAR(255),
    is_validated BOOLEAN DEFAULT FALSE,
    
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
);

-- Media Table (Photos, Sketches, Signatures)
CREATE TABLE IF NOT EXISTS media (
    id VARCHAR(36) PRIMARY KEY,
    report_id VARCHAR(36) NOT NULL,
    type ENUM('PHOTO', 'SKETCH', 'SIGNATURE_OFFICER', 'SIGNATURE_DRIVER') NOT NULL,
    url VARCHAR(500) NOT NULL,
    description VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
);

-- Infractions Table
CREATE TABLE IF NOT EXISTS infractions (
    id VARCHAR(36) PRIMARY KEY,
    report_id VARCHAR(36) NOT NULL,
    code VARCHAR(50) NOT NULL,
    label VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    is_paid BOOLEAN DEFAULT FALSE,
    
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
);

-- Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36),
    action VARCHAR(100) NOT NULL,
    resource_id VARCHAR(36),
    details TEXT,
    ip_address VARCHAR(45),
    user_agent VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for performance
CREATE INDEX idx_reports_officer ON reports(officer_id);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_vehicles_plate ON vehicles(plate);
