const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const towingCompanies = [
    // Abidjan (Approx Center: 5.34, -4.03)
    { name: 'SOS Remorquage Abidjan', phone: '+225 0707070701', address: 'Cocody, Abidjan', latitude: 5.348, longitude: -3.985, city: 'Abidjan' },
    { name: 'Abidjan Dépannage Express', phone: '+225 0505050502', address: 'Yopougon, Abidjan', latitude: 5.340, longitude: -4.080, city: 'Abidjan' },
    { name: 'Assistance Auto 24/7', phone: '+225 0101010103', address: 'Marcory, Abidjan', latitude: 5.300, longitude: -3.970, city: 'Abidjan' },
    { name: 'Remorquage Ivoirien', phone: '+225 0708091011', address: 'Adjamé, Abidjan', latitude: 5.360, longitude: -4.020, city: 'Abidjan' },

    // Bouaké (Approx Center: 7.69, -5.03)
    { name: 'Bouaké Assistance', phone: '+225 0747474747', address: 'Commerce, Bouaké', latitude: 7.690, longitude: -5.030, city: 'Bouaké' },
    { name: 'Nord Auto Secours', phone: '+225 0565656565', address: 'Air France, Bouaké', latitude: 7.700, longitude: -5.010, city: 'Bouaké' },

    // Yamoussoukro (Approx Center: 6.82, -5.27)
    { name: 'Yakro Dépannage', phone: '+225 0102030405', address: 'Quartier Lacs, Yamoussoukro', latitude: 6.820, longitude: -5.270, city: 'Yamoussoukro' },

    // San-Pédro (Approx Center: 4.75, -6.64)
    { name: 'San-Pédro Remorque', phone: '+225 0700000001', address: 'Port, San-Pédro', latitude: 4.750, longitude: -6.640, city: 'San-Pédro' },

    // Korhogo
    { name: 'Savane Secours', phone: '+225 0500112233', address: 'Centre, Korhogo', latitude: 9.458, longitude: -5.630, city: 'Korhogo' },
];

async function main() {
    console.log('Start seeding towing companies...');

    for (const company of towingCompanies) {
        const city = await prisma.city.findUnique({
            where: { name: company.city }
        });

        if (city) {
            await prisma.towingCompany.create({
                data: {
                    name: company.name,
                    phone: company.phone,
                    address: company.address,
                    latitude: company.latitude,
                    longitude: company.longitude,
                    cityId: city.id
                }
            });
            console.log(`Created company: ${company.name} in ${company.city}`);
        } else {
            console.warn(`City not found: ${company.city}, skipping ${company.name}`);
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
