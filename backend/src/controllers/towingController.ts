import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get all towing companies, optionally filtered by cityId
export const getTowingCompanies = async (req: Request, res: Response) => {
    try {
        const { cityId } = req.query;

        const where = cityId ? { cityId: String(cityId) } : {};

        const companies = await prisma.towingCompany.findMany({
            where,
            include: { city: true },
            orderBy: { name: 'asc' }
        });

        res.json(companies);
    } catch (error) {
        console.error('Error fetching towing companies:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération des remorqueurs' });
    }
};

// Get nearby towing companies (Simple bounding box or mocked distance for now)
// In a real app, use PostGIS or Haversine formula
export const getNearbyTowing = async (req: Request, res: Response) => {
    try {
        const { lat, lng, radius = 5 } = req.query; // Radius in km

        if (!lat || !lng) {
            return res.status(400).json({ error: 'Latitude et Longitude requises' });
        }

        const userLat = parseFloat(String(lat));
        const userLng = parseFloat(String(lng));

        // Simplification: fetching all and filtering in JS for this MVP
        // Ideal: Use raw SQL with ST_Distance_Sphere if MySQL 5.7+
        const companies = await prisma.towingCompany.findMany({
            include: { city: true }
        });

        const nearby = companies.filter(company => {
            const distance = getDistanceFromLatLonInKm(userLat, userLng, company.latitude, company.longitude);
            return distance <= Number(radius);
        });

        res.json(nearby);
    } catch (error) {
        console.error('Error fetching nearby towing:', error);
        res.status(500).json({ error: 'Erreur lors de la recherche des remorqueurs à proximité' });
    }
};

// Haversine Formula
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    var R = 6371; // Radius of the earth in km
    var dLat = deg2rad(lat2 - lat1);  // deg2rad below
    var dLon = deg2rad(lon2 - lon1);
    var a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
        ;
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    var d = R * c; // Distance in km
    return d;
}

function deg2rad(deg: number) {
    return deg * (Math.PI / 180)
}
