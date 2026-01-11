// Script pour peupler les modules de formation
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const modules = [
    {
        title: 'Base Légale',
        description: `Le nouveau Code de la Route 2024 introduit plusieurs changements majeurs...
    
• Limitation de vitesse à 50km/h en agglomération.
• Vidéo-verbalisation étendue.
• Nouveau barème de retrait de points.`,
        durationMinutes: 45,
        category: 'Législation',
        orderIndex: 1,
        videoUrl: null,
        thumbnailUrl: null
    },
    {
        title: "Utilisation de l'IA",
        description: `L'application E-Constat utilise l'IA pour accélérer vos saisies...

• Assurez-vous d'avoir un bon éclairage.
• Cadrez bien le véhicule pour la détection.
• Vérifiez les données extraites.`,
        durationMinutes: 30,
        category: 'Technologie',
        orderIndex: 2,
        videoUrl: null,
        thumbnailUrl: null
    },
    {
        title: 'Gestion des Conflits',
        description: `Lors d'un constat, les tensions peuvent être vives...

• Séparez les conducteurs agressifs.
• Utilisez l'enregistrement audio.
• Restez neutre et calme.`,
        durationMinutes: 60,
        category: 'Comportement',
        orderIndex: 3,
        videoUrl: null,
        thumbnailUrl: null
    },
    {
        title: 'Procédures de Constatation',
        description: `Guide complet pour remplir un constat d'accident correctement.

• Sécuriser la zone
• Identifier les témoins
• Photographier la scène
• Recueillir les déclarations`,
        durationMinutes: 90,
        category: 'Procédures',
        orderIndex: 4,
        videoUrl: null,
        thumbnailUrl: null
    }
];

async function main() {
    console.log('🌱 Seeding training modules...');

    for (const module of modules) {
        await prisma.trainingModule.create({
            data: module
        });
        console.log(`✅ Created: ${module.title}`);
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
