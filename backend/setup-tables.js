const mysql = require('mysql2/promise');
require('dotenv').config();

async function executeSQLFile() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'e_constat_db',
        multipleStatements: true
    });

    console.log('📦 Connected to MySQL database');

    const sql = `
-- Emergency Contacts Table
CREATE TABLE IF NOT EXISTS EmergencyContact (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('POLICE', 'FIRE', 'AMBULANCE', 'HOSPITAL', 'PHARMACY', 'GENDARMERIE') NOT NULL,
    phoneNumber VARCHAR(20) NOT NULL,
    city VARCHAR(100),
    district VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    address TEXT,
    available24h BOOLEAN DEFAULT false,
    specialties TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Community Alerts Table
CREATE TABLE IF NOT EXISTS CommunityAlert (
    id VARCHAR(36) PRIMARY KEY,
    userId VARCHAR(36) NOT NULL,
    type ENUM('ACCIDENT', 'POLICE_CONTROL', 'POTHOLE', 'TRAFFIC', 'FLOOD', 'ANIMAL', 'OTHER') NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    severity ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') DEFAULT 'MEDIUM',
    verified BOOLEAN DEFAULT false,
    verificationCount INT DEFAULT 0,
    expiresAt DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
);

-- Agent Statistics Table
CREATE TABLE IF NOT EXISTS AgentStats (
    id VARCHAR(36) PRIMARY KEY,
    userId VARCHAR(36) NOT NULL UNIQUE,
    totalReports INT DEFAULT 0,
    validatedReports INT DEFAULT 0,
    averageProcessingTime INT DEFAULT 0,
    points INT DEFAULT 0,
    rank VARCHAR(50) DEFAULT 'DEBUTANT',
    badges TEXT,
    monthlyGoal INT DEFAULT 50,
    currentMonthReports INT DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
);

-- Sync Queue Table (for offline mode)
CREATE TABLE IF NOT EXISTS SyncQueue (
    id VARCHAR(36) PRIMARY KEY,
    userId VARCHAR(36) NOT NULL,
    entityType VARCHAR(50) NOT NULL,
    entityId VARCHAR(36),
    action ENUM('CREATE', 'UPDATE', 'DELETE') NOT NULL,
    data JSON NOT NULL,
    status ENUM('PENDING', 'SYNCING', 'COMPLETED', 'FAILED') DEFAULT 'PENDING',
    retryCount INT DEFAULT 0,
    lastError TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    syncedAt DATETIME,
    FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
);

-- Auto Services Table (Marketplace)
CREATE TABLE IF NOT EXISTS AutoService (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('GARAGE', 'INSURANCE', 'PARTS', 'INSPECTION', 'CARWASH', 'TOWING') NOT NULL,
    phoneNumber VARCHAR(20),
    city VARCHAR(100),
    district VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    address TEXT,
    rating DECIMAL(3, 2) DEFAULT 0.00,
    priceRange VARCHAR(50),
    services TEXT,
    openingHours TEXT,
    verified BOOLEAN DEFAULT false,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
    `;

    try {
        await connection.query(sql);
        console.log('✅ Tables created successfully!');
        console.log('   - EmergencyContact');
        console.log('   - CommunityAlert');
        console.log('   - AgentStats');
        console.log('   - SyncQueue');
        console.log('   - AutoService');
    } catch (error) {
        console.error('❌ Error creating tables:', error);
        throw error;
    } finally {
        await connection.end();
    }
}

executeSQLFile()
    .then(() => {
        console.log('\n🎉 Database setup complete!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('\n💥 Setup failed:', error);
        process.exit(1);
    });
