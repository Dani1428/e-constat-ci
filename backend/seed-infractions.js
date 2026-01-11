// Script pour peupler la base de données avec les infractions
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const infractions = [
    {
        code: 'V001',
        label: 'Vitesse > 20km/h',
        category: 'Vitesse',
        amount: 2000,
        description: 'Dépassement de la vitesse limite de 20km/h. 2ème classe, -2 points.'
    },
    {
        code: 'V002',
        label: 'Vitesse > 50km/h',
        category: 'Vitesse',
        amount: 5000,
        description: 'Grand excès de vitesse. 3ème classe, -4 points.'
    },
    {
        code: 'A001',
        label: "Conduite en état d'ivresse",
        category: 'Alcool',
        amount: 10000,
        description: "Taux d'alcoolémie supérieur à la limite autorisée. Délit - Tribunal, -6 points."
    },
    {
        code: 'E001',
        label: 'Défaut de ceinture',
        category: 'Équipements',
        amount: 10000,
        description: 'Non port de la ceinture de sécurité. Classe 2, -2 points.'
    },
    {
        code: 'P001',
        label: 'Défaut de permis',
        category: 'Papiers',
        amount: 15000,
        description: 'Conduite sans permis de conduire valide.'
    },
    {
        code: 'P002',
        label: 'Défaut d\'assurance',
        category: 'Papiers',
        amount: 20000,
        description: 'Véhicule non assuré ou assurance expirée.'
    },
    {
        code: 'P003',
        label: 'Défaut de carte grise',
        category: 'Papiers',
        amount: 10000,
        description: 'Absence de certificat d\'immatriculation.'
    },
    {
        code: 'T001',
        label: 'Téléphone au volant',
        category: 'Comportement',
        amount: 5000,
        description: 'Utilisation du téléphone portable en conduisant.'
    },
    {
        code: 'T002',
        label: 'Franchissement ligne continue',
        category: 'Comportement',
        amount: 3000,
        description: 'Dépassement interdit sur ligne continue.'
    },
    {
        code: 'T003',
        label: 'Non-respect du feu rouge',
        category: 'Comportement',
        amount: 5000,
        description: 'Franchissement d\'un feu rouge.'
    }
];

async function main() {
    console.log('🌱 Seeding infractions...');

    for (const infraction of infractions) {
        await prisma.infractionCatalog.create({
            data: infraction
        });
        console.log(`✅ Created: ${infraction.code} - ${infraction.label}`);
    }

    console.log('✨ Seeding completed!');
}

main()
    .catch((e) => {
        console.error('❌ Error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
