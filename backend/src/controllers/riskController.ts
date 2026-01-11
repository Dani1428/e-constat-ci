import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get all risk zones
export const getAllRiskZones = async (req: Request, res: Response) => {
    try {
        const zones = await prisma.riskZone.findMany({
            orderBy: { riskLevel: 'asc' } // CRITICAL first ideally, but string sort
        });
        res.json(zones);
    } catch (error) {
        console.error('Error fetching risk zones:', error);
        res.status(500).json({ error: 'Erreur lors de la récupération des zones à risque' });
    }
};

// Get nearby risk zones
export const getNearbyRisks = async (req: Request, res: Response) => {
    try {
        const { lat, lng, radius = 20 } = req.query; // Radius in km (larger for risks)

        if (!lat || !lng) {
            return res.status(400).json({ error: 'Latitude et Longitude requises' });
        }

        const userLat = parseFloat(String(lat));
        const userLng = parseFloat(String(lng));

        const zones = await prisma.riskZone.findMany();

        const nearby = zones.filter(zone => {
            const distance = getDistanceFromLatLonInKm(userLat, userLng, zone.latitude, zone.longitude);
            return distance <= Number(radius);
        });

        res.json(nearby);
    } catch (error) {
        console.error('Error fetching nearby risks:', error);
        res.status(500).json({ error: 'Erreur lors de la recherche des risques à proximité' });
    }
};

// Haversine Helper (Duplicated to avoid complex imports for this MVP)
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
    var R = 6371;
    var dLat = deg2rad(lat2 - lat1);
    var dLon = deg2rad(lon2 - lon1);
    var a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2)
        ;
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    var d = R * c;
    return d;
}

function deg2rad(deg: number) {
    return deg * (Math.PI / 180)
}
