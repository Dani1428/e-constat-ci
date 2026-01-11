import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

// Get all active infractions
export const getAllInfractions = async (req: Request, res: Response) => {
    try {
        const infractions = await prisma.infractionCatalog.findMany({
            where: { isActive: true },
            orderBy: { code: 'asc' }
        });
        res.json(infractions);
    } catch (error) {
        console.error('Get Infractions Error:', error);
        res.status(500).json({ error: 'Erreur récupération infractions' });
    }
};

// Get infraction by ID
export const getInfractionById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const infraction = await prisma.infractionCatalog.findUnique({
            where: { id }
        });

        if (!infraction) {
            return res.status(404).json({ error: 'Infraction non trouvée' });
        }

        res.json(infraction);
    } catch (error) {
        res.status(500).json({ error: 'Erreur récupération infraction' });
    }
};

// Get all training modules
export const getAllTrainingModules = async (req: Request, res: Response) => {
    try {
        const modules = await prisma.trainingModule.findMany({
            where: { isPublished: true },
            orderBy: { orderIndex: 'asc' }
        });
        res.json(modules);
    } catch (error) {
        res.status(500).json({ error: 'Erreur récupération modules' });
    }
};

// Get all active news
export const getAllNews = async (req: Request, res: Response) => {
    try {
        const now = new Date();
        const news = await prisma.newsArticle.findMany({
            where: {
                isActive: true,
                publishedAt: { lte: now },
                OR: [
                    { expiresAt: null },
                    { expiresAt: { gte: now } }
                ]
            },
            orderBy: [
                { priority: 'desc' },
                { publishedAt: 'desc' }
            ]
        });
        res.json(news);
    } catch (error) {
        res.status(500).json({ error: 'Erreur récupération actualités' });
    }
};

// Get all accident zones
export const getAllZones = async (req: Request, res: Response) => {
    try {
        const zones = await prisma.accidentZone.findMany({
            where: { isActive: true },
            orderBy: { accidentCount: 'desc' }
        });
        res.json(zones);
    } catch (error) {
        res.status(500).json({ error: 'Erreur récupération zones' });
    }
};
