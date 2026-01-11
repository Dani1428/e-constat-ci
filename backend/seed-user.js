const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    const matricule = 'TEST123';
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 10);

    // Schema expects: matricule, fullName, email, passwordHash, role, isActive
    const user = await prisma.user.upsert({
        where: { matricule },
        update: {
            passwordHash: hashedPassword,
            isActive: true,
        },
        create: {
            matricule,
            fullName: 'Agent Test',
            email: 'test@police.ci',
            passwordHash: hashedPassword,
            role: 'OFFICER', // Using the default enum value
            isActive: true,
        },
    });

    console.log('✅ User upserted:', user.matricule);
}

main()
    .catch((e) => {
        console.error('❌ Error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
