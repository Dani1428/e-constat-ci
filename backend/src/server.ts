import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { PrismaClient } from '@prisma/client';

const PORT = process.env.PORT || 3000;
const prisma = new PrismaClient();

async function main() {
    // Connect to DB
    try {
        // Note: Prisma connects lazily, but we can force a connection check
        await prisma.$connect();
        console.log('✅ Connected to Database successfully');

        app.listen(Number(PORT), '0.0.0.0', () => {
            console.log(`🚀 Server is running on port ${PORT}`);
            console.log(`🔒 Security headers enabled`);
        });
    } catch (error) {
        console.error('❌ Could not connect to database:', error);
        process.exit(1);
    }
}

main()
    .catch((e) => {
        throw e
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
