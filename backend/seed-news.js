// Script pour peupler les actualités
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const news = [
    {
        title: 'Nouveau barème des amendes 2024',
        summary: 'Mise à jour des montants pour les infractions routières',
        content: `Le gouvernement ivoirien a publié le nouveau barème des amendes pour 2024. Les principales modifications concernent les excès de vitesse et le non-port de la ceinture de sécurité.`,
        category: 'Législation',
        priority: 10,
        publishedAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 jours
        imageUrl: null
    },
    {
        title: 'Formation obligatoire - Module IA',
        summary: 'Tous les agents doivent compléter le module avant fin janvier',
        content: `Dans le cadre de la digitalisation des services, tous les agents de la sécurité routière doivent suivre le module de formation sur l'utilisation de l'IA dans l'application E-Constat.`,
        category: 'Formation',
        priority: 9,
        publishedAt: new Date(),
        expiresAt: new Date('2024-01-31'),
        imageUrl: null
    },
    {
        title: 'Opération spéciale week-end',
        summary: 'Contrôles renforcés ce week-end sur les axes principaux',
        content: `Une opération spéciale de contrôle sera menée ce week-end sur les principaux axes routiers d'Abidjan. Focus sur l'alcool au volant et les excès de vitesse.`,
        category: 'Opérations',
        priority: 8,
        publishedAt: new Date(),
        expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 jours
        imageUrl: null
    },
    {
        title: 'Maintenance système prévue',
        summary: 'Serveurs indisponibles dimanche 14h-16h',
        content: `Une maintenance technique est prévue dimanche prochain de 14h à 16h. Les fonctionnalités de synchronisation seront temporairement indisponibles.`,
        category: 'Technique',
        priority: 7,
        publishedAt: new Date(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 jours
        imageUrl: null
    }
];

async function main() {
    console.log('🌱 Seeding news articles...');

    for (const article of news) {
        await prisma.newsArticle.create({
            data: article
        });
        console.log(`✅ Created: ${article.title}`);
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
