const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const cities = [
    { name: 'Abidjan', region: 'Lagunes', latitude: 5.30966, longitude: -4.01266 },
    { name: 'Bouaké', region: 'Gbêkê', latitude: 7.69385, longitude: -5.02321 },
    { name: 'Daloa', region: 'Haut-Sassandra', latitude: 6.87735, longitude: -6.45022 },
    { name: 'Yamoussoukro', region: 'Bélier', latitude: 6.82055, longitude: -5.27674 },
    { name: 'San-Pédro', region: 'San-Pédro', latitude: 4.74851, longitude: -6.6363 },
    { name: 'Korhogo', region: 'Poro', latitude: 9.45803, longitude: -5.62961 },
    { name: 'Man', region: 'Tonkpi', latitude: 7.41251, longitude: -7.55383 },
    { name: 'Gagnoa', region: 'Gô', latitude: 6.13193, longitude: -5.9506 },
    { name: 'Divo', region: 'Lôh-Djiboua', latitude: 5.83739, longitude: -5.35723 },
    { name: 'Anyama', region: 'Abidjan', latitude: 5.49462, longitude: -4.05183 },
    { name: 'Abengourou', region: 'Indénié-Djuablin', latitude: 6.72972, longitude: -3.47995 },
    { name: 'Soubré', region: 'Nawa', latitude: 5.78556, longitude: -6.60833 },
    { name: 'Grand-Bassam', region: 'Sud-Comoé', latitude: 5.2118, longitude: -3.73884 },
    { name: 'Dabou', region: 'Grands-Ponts', latitude: 5.32556, longitude: -4.37667 },
    { name: 'Agboville', region: 'Agnéby-Tiassa', latitude: 5.92806, longitude: -4.21333 },
    { name: 'Duékoué', region: 'Guémon', latitude: 6.74603, longitude: -7.34914 },
    { name: 'Bouaflé', region: 'Marahoué', latitude: 6.99041, longitude: -5.7442 },
    { name: 'Sinfra', region: 'Marahoué', latitude: 6.62103, longitude: -5.92574 },
    { name: 'Katiola', region: 'Hambol', latitude: 8.13728, longitude: -5.10095 },
    { name: 'Bingerville', region: 'Abidjan', latitude: 5.35583, longitude: -3.88528 },
    { name: 'Adzopé', region: 'La Mé', latitude: 6.10417, longitude: -3.86167 },
    { name: 'Séguéla', region: 'Worodougou', latitude: 7.96111, longitude: -6.67306 },
    { name: 'Bondoukou', region: 'Gontougo', latitude: 8.03293, longitude: -2.80003 },
    { name: 'Oumé', region: 'Gô', latitude: 6.38309, longitude: -5.41759 },
    { name: 'Ferkessédougou', region: 'Tchologo', latitude: 9.60012, longitude: -5.20092 },
    { name: 'Dimbokro', region: "N'Zi", latitude: 6.64336, longitude: -4.70836 },
    { name: 'Odienné', region: 'Kabadougou', latitude: 9.51005, longitude: -7.56921 },
    { name: 'Aboisso', region: 'Sud-Comoé', latitude: 5.46779, longitude: -3.20711 },
    { name: 'Bongouanou', region: 'Moronou', latitude: 6.64833, longitude: -4.19917 },
    { name: 'Issia', region: 'Haut-Sassandra', latitude: 6.49224, longitude: -6.58558 },
    { name: 'Guiglo', region: 'Cavally', latitude: 6.54568, longitude: -7.49678 },
    { name: 'Tingréla', region: 'Bagoué', latitude: 10.4828, longitude: -6.38423 },
    { name: 'Mankono', region: 'Béré', latitude: 8.06667, longitude: -6.18333 },
    { name: 'Vavoua', region: 'Haut-Sassandra', latitude: 7.38194, longitude: -6.47778 },
    { name: 'Akoupé', region: 'La Mé', latitude: 6.38423, longitude: -3.88759 },
    { name: 'Daoukro', region: 'Iffou', latitude: 7.0591, longitude: -3.9631 },
    { name: 'Sassandra', region: 'Gbôklé', latitude: 4.95384, longitude: -6.08531 }
];

async function main() {
    console.log('Start seeding simplified cities list...');

    for (const city of cities) {
        // Update or create to ensure coordinates are added to existing entries
        await prisma.city.upsert({
            where: { name: city.name },
            update: {
                region: city.region,
                latitude: city.latitude,
                longitude: city.longitude
            },
            create: city,
        });
        console.log(`Upserted city: ${city.name} (${city.latitude}, ${city.longitude})`);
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
