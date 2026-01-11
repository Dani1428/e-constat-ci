const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const riskZones = [
    // Abidjan
    {
        name: 'Carrefour Solibra',
        description: 'Zone à très fort trafic, accidents fréquents.',
        latitude: 5.3023,
        longitude: -4.0089,
        radius: 300,
        riskLevel: 'CRITICAL'
    },
    {
        name: 'Autoroute du Nord - PK18',
        description: 'Zone de vitesse, traversée piétons dangereuse.',
        latitude: 5.4200,
        longitude: -4.0600,
        radius: 1000,
        riskLevel: 'HIGH'
    },
    {
        name: 'Carrefour de la Vie - Cocody',
        description: 'Intersection complexe, manque de visibilité.',
        latitude: 5.3450,
        longitude: -3.9950,
        radius: 200,
        riskLevel: 'MODERATE'
    },
    {
        name: 'Pont H. Konan Bédié (Péage)',
        description: 'Ralentissements brusques au péage.',
        latitude: 5.3280,
        longitude: -3.9800,
        radius: 400,
        riskLevel: 'HIGH'
    },

    // Yamoussoukro
    {
        name: 'Carrefour Mouton',
        description: 'Zone accidents motocyclistes.',
        latitude: 6.8200,
        longitude: -5.2750,
        radius: 200,
        riskLevel: 'HIGH'
    },

    // Route Nationale A3 (Bouaké)
    {
        name: 'Entrée Sud Bouaké',
        description: 'Rétrécissement de voie, dangers nocturnes.',
        latitude: 7.6700,
        longitude: -5.0300,
        radius: 500,
        riskLevel: 'CRITICAL'
    }
];

async function main() {
    console.log('Start seeding risk zones...');

    for (const zone of riskZones) {
        // Simple deduplication check by name
        const existing = await prisma.riskZone.findFirst({ where: { name: zone.name } });

        if (!existing) {
            await prisma.riskZone.create({ data: zone });
            console.log(`Created risk zone: ${zone.name}`);
        } else {
            console.log(`Skipped existing zone: ${zone.name}`);
        }
    }

    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
