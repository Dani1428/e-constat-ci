import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Get all emergency contacts
 */
export const getAllEmergencyContacts = async (req: Request, res: Response) => {
    try {
        const contacts = await prisma.$queryRawUnsafe(`
            SELECT * FROM EmergencyContact
            ORDER BY type, city, name
        `);

        res.json(contacts);
    } catch (error) {
        console.error('Error fetching emergency contacts:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération des contacts d\'urgence' });
    }
};

/**
 * Get nearby emergency contacts
 */
export const getNearbyEmergencyContacts = async (req: Request, res: Response) => {
    try {
        const { lat, lng, radius = 50, type } = req.query;

        if (!lat || !lng) {
            return res.status(400).json({ error: 'Latitude et longitude requises' });
        }

        const latitude = parseFloat(lat as string);
        const longitude = parseFloat(lng as string);
        const radiusKm = parseFloat(radius as string);

        // Haversine formula for distance calculation
        let query = `
            SELECT *,
                (6371 * acos(
                    cos(radians(?)) * cos(radians(latitude)) *
                    cos(radians(longitude) - radians(?)) +
                    sin(radians(?)) * sin(radians(latitude))
                )) AS distance
            FROM EmergencyContact
            WHERE latitude IS NOT NULL AND longitude IS NOT NULL
        `;

        const params: any[] = [latitude, longitude, latitude];

        if (type) {
            query += ` AND type = ?`;
            params.push(type);
        }

        query += `
            HAVING distance < ?
            ORDER BY distance ASC
            LIMIT 20
        `;
        params.push(radiusKm);

        const contacts = await prisma.$queryRawUnsafe(query, ...params);

        res.json(contacts);
    } catch (error) {
        console.error('Error fetching nearby contacts:', error);
        res.status(500).json({ error: 'Erreur lors de la recherche de contacts à proximité' });
    }
};

/**
 * Get emergency contacts by city
 */
export const getEmergencyContactsByCity = async (req: Request, res: Response) => {
    try {
        const { city } = req.params;

        const contacts = await prisma.$queryRawUnsafe(`
            SELECT * FROM EmergencyContact
            WHERE city = ? OR city = 'National'
            ORDER BY type, name
        `, city);

        res.json(contacts);
    } catch (error) {
        console.error('Error fetching contacts by city:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération des contacts' });
    }
};
