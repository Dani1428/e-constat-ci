const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');

const prisma = new PrismaClient();

const EMERGENCY_CONTACTS = [
    // National Emergency Numbers
    {
        id: uuidv4(),
        name: 'Police Secours National',
        type: 'POLICE',
        phoneNumber: '170',
        city: 'National',
        available24h: true
    },
    {
        id: uuidv4(),
        name: 'Pompiers National',
        type: 'FIRE',
        phoneNumber: '180',
        city: 'National',
        available24h: true
    },
    {
        id: uuidv4(),
        name: 'SAMU National',
        type: 'AMBULANCE',
        phoneNumber: '185',
        city: 'National',
        available24h: true
    },
    {
        id: uuidv4(),
        name: 'Gendarmerie Nationale',
        type: 'GENDARMERIE',
        phoneNumber: '111',
        city: 'National',
        available24h: true
    },

    // Abidjan - Hospitals
    {
        id: uuidv4(),
        name: 'CHU de Cocody',
        type: 'HOSPITAL',
        phoneNumber: '+225 27 22 44 13 00',
        city: 'Abidjan',
        district: 'Cocody',
        latitude: 5.3600,
        longitude: -3.9870,
        address: 'Boulevard de France, Cocody',
        available24h: true,
        specialties: 'Urgences, Chirurgie, Cardiologie'
    },
    {
        id: uuidv4(),
        name: 'CHU de Treichville',
        type: 'HOSPITAL',
        phoneNumber: '+225 27 21 24 91 00',
        city: 'Abidjan',
        district: 'Treichville',
        latitude: 5.2767,
        longitude: -4.0058,
        address: 'Boulevard de Marseille, Treichville',
        available24h: true,
        specialties: 'Urgences, Pédiatrie, Maternité'
    },
    {
        id: uuidv4(),
        name: 'CHU de Yopougon',
        type: 'HOSPITAL',
        phoneNumber: '+225 27 23 46 63 00',
        city: 'Abidjan',
        district: 'Yopougon',
        latitude: 5.3364,
        longitude: -4.0892,
        address: 'Yopougon Attié',
        available24h: true,
        specialties: 'Urgences, Traumatologie'
    },

    // Abidjan - Pharmacies de garde
    {
        id: uuidv4(),
        name: 'Pharmacie de la Riviera',
        type: 'PHARMACY',
        phoneNumber: '+225 27 22 42 00 00',
        city: 'Abidjan',
        district: 'Cocody',
        latitude: 5.3700,
        longitude: -3.9700,
        address: 'Riviera 2',
        available24h: false
    },
    {
        id: uuidv4(),
        name: 'Pharmacie du Plateau',
        type: 'PHARMACY',
        phoneNumber: '+225 27 20 21 00 00',
        city: 'Abidjan',
        district: 'Plateau',
        latitude: 5.3197,
        longitude: -4.0128,
        address: 'Avenue Franchet d\'Esperey',
        available24h: false
    },

    // Bouaké
    {
        id: uuidv4(),
        name: 'CHR de Bouaké',
        type: 'HOSPITAL',
        phoneNumber: '+225 27 31 63 00 00',
        city: 'Bouaké',
        latitude: 7.6900,
        longitude: -5.0300,
        address: 'Centre-ville Bouaké',
        available24h: true,
        specialties: 'Urgences, Chirurgie'
    },

    // Yamoussoukro
    {
        id: uuidv4(),
        name: 'CHR de Yamoussoukro',
        type: 'HOSPITAL',
        phoneNumber: '+225 27 30 64 00 00',
        city: 'Yamoussoukro',
        latitude: 6.8270,
        longitude: -5.2893,
        address: 'Centre-ville Yamoussoukro',
        available24h: true,
        specialties: 'Urgences, Médecine générale'
    },

    // San Pedro
    {
        id: uuidv4(),
        name: 'Hôpital Général de San Pedro',
        type: 'HOSPITAL',
        phoneNumber: '+225 27 34 71 00 00',
        city: 'San Pedro',
        latitude: 4.7500,
        longitude: -6.6333,
        address: 'Centre-ville San Pedro',
        available24h: true,
        specialties: 'Urgences'
    },

    // Korhogo
    {
        id: uuidv4(),
        name: 'CHR de Korhogo',
        type: 'HOSPITAL',
        phoneNumber: '+225 27 36 86 00 00',
        city: 'Korhogo',
        latitude: 9.4580,
        longitude: -5.6290,
        address: 'Centre-ville Korhogo',
        available24h: true,
        specialties: 'Urgences, Pédiatrie'
    }
];

async function main() {
    console.log('🏥 Seeding emergency contacts...');

    for (const contact of EMERGENCY_CONTACTS) {
        await prisma.$executeRawUnsafe(`
            INSERT INTO EmergencyContact (id, name, type, phoneNumber, city, district, latitude, longitude, address, available24h, specialties)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                name = VALUES(name),
                phoneNumber = VALUES(phoneNumber),
                city = VALUES(city),
                district = VALUES(district),
                latitude = VALUES(latitude),
                longitude = VALUES(longitude),
                address = VALUES(address),
                available24h = VALUES(available24h),
                specialties = VALUES(specialties)
        `,
            contact.id,
            contact.name,
            contact.type,
            contact.phoneNumber,
            contact.city || null,
            contact.district || null,
            contact.latitude || null,
            contact.longitude || null,
            contact.address || null,
            contact.available24h,
            contact.specialties || null
        );
    }

    console.log(`✅ Seeded ${EMERGENCY_CONTACTS.length} emergency contacts`);
}

main()
    .catch((e) => {
        console.error('❌ Error seeding emergency contacts:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
