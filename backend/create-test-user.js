// Script pour créer un utilisateur test
// Exécuter avec: node create-test-user.js

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
    // Hash du password "password123"
    const passwordHash = await bcrypt.hash('password123', 10);

    // Créer l'utilisateur
    const user = await prisma.user.create({
        data: {
            matricule: 'TEST123',
            fullName: 'Agent Test',
            email: 'test@securite-routiere.ci',
            passwordHash: passwordHash,
            role: 'OFFICER',
            isActive: true,
        },
    });

    console.log('✅ Utilisateur test créé avec succès !');
    console.log('📋 Identifiants:');
    console.log('   Matricule:', user.matricule);
    console.log('   Password: password123');
    console.log('   Nom:', user.fullName);
}

main()
    .catch((e) => {
        console.error('❌ Erreur:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
