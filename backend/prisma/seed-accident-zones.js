const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const zones = [
    {
        name: 'Abidjan - Cocody (Riviera)',
        latitude: 5.3450,
        longitude: -3.9950,
        severityLevel: 'MEDIUM',
        description: 'Zone résidentielle et commerciale dense.'
    },
    {
        name: 'Abidjan - Plateau',
        latitude: 5.3200,
        longitude: -4.0200,
        severityLevel: 'HIGH',
        description: 'Centre des affaires, fort trafic en journée.'
    },
    {
        name: 'Abidjan - Yopougon (Maroc)',
        latitude: 5.3600,
        longitude: -4.0800,
        severityLevel: 'MEDIUM',
        description: 'Zone à forte densité de population.'
    },
    {
        name: 'Abidjan - Koumassi',
        latitude: 5.3000,
        longitude: -3.9500,
        severityLevel: 'HIGH',
        description: 'Zone industrielle et carrefours majeurs.'
    },
    {
        name: 'Yamoussoukro - Centre',
        latitude: 6.8200,
        longitude: -5.2750,
        severityLevel: 'LOW',
        description: 'Capitale politique, axes larges.'
    },
    {
        name: 'Bouaké - Commerce',
        latitude: 7.6900,
        longitude: -5.0300,
        severityLevel: 'HIGH',
        description: 'Zone commerciale et gare routière.'
    },
    {
        name: 'San Pedro - Port',
        latitude: 4.7500,
        longitude: -6.6300,
        severityLevel: 'MEDIUM',
        description: 'Zone portuaire et transport de marchandises.'
    }
];

async function main() {
    console.log('🌱 Seeding Accident Zones...');

    for (const zone of zones) {
        const existing = await prisma.accidentZone.findFirst({
            where: { name: zone.name }
        });

        if (!existing) {
            await prisma.accidentZone.create({
                data: zone
            });
            console.log(`✅ Created zone: ${zone.name}`);
        } else {
            console.log(`⏩ Skipped zone (already exists): ${zone.name}`);
        }
    }

    console.log('🏁 Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
