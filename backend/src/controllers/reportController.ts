import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { AuthRequest } from '../middlewares/authMiddleware';
import { logAudit } from '../services/auditService';

const prisma = new PrismaClient();

// Validation Schema
const createReportSchema = z.object({
    code: z.string().optional(), // Can be auto-generated
    latitude: z.number(),
    longitude: z.number(),
    locationName: z.string().optional(),
    accidentDate: z.string().datetime(), // ISO Date
});

export const createReport = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.id;
        const data = createReportSchema.parse(req.body);

        // Auto-generate code if missing
        const code = data.code || `CONST-${Date.now().toString().slice(-6)}`;

        // Create Report
        const report = await prisma.report.create({
            data: {
                code,
                officerId: userId,
                latitude: data.latitude,
                longitude: data.longitude,
                locationName: data.locationName,
                accidentDate: new Date(data.accidentDate),
                status: 'DRAFT',
            },
        });

        // Audit Log
        await logAudit(userId, 'CREATE_REPORT', report.id, { code }, req.ip, req.headers['user-agent']);

        res.status(201).json(report);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Données invalides', details: error.errors });
        }
        console.error('Create Report Error:', error);
        res.status(500).json({ error: 'Erreur lors de la création du constat' });
    }
};

// Dashboard Stats
export const getDashboardStats = async (req: AuthRequest, res: Response) => {
    try {
        const now = new Date();
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        // 1. Reports in last 24h
        const reports24h = await prisma.report.count({
            where: {
                createdAt: {
                    gte: yesterday,
                },
            },
        });

        // 2. Total reports
        const totalReports = await prisma.report.count();

        // 3. Pending reports
        const pendingReports = await prisma.report.count({
            where: {
                status: 'DRAFT'
            }
        });

        // 4. Operational Rate (Active Users / Total Users)
        const totalUsers = await prisma.user.count();
        const activeUsers = await prisma.user.count({ where: { isActive: true } });
        const operationalRate = totalUsers > 0 ? Math.round((activeUsers / totalUsers) * 100) : 0;

        // 5. Processing Time (average time between creation and validation)
        const completedReports = await prisma.report.findMany({
            where: {
                status: 'VALIDATED'
            },
            select: {
                createdAt: true,
                updatedAt: true
            },
            take: 50 // Last 50 for performance
        });

        let avgProcessingTime = 15; // Default
        if (completedReports.length > 0) {
            const totalTime = completedReports.reduce((sum, report) => {
                const diff = report.updatedAt!.getTime() - report.createdAt.getTime();
                return sum + (diff / (1000 * 60)); // Convert to minutes
            }, 0);
            avgProcessingTime = Math.round(totalTime / completedReports.length);
        }

        res.json({
            reports24h,
            totalReports,
            pendingReports,
            operationalRate,
            processingTime: avgProcessingTime, // in minutes
            activeUsers
        });
    } catch (error) {
        console.error('Stats Error:', error);
        res.status(500).json({ error: 'Erreur lors du calcul des statistiques' });
    }
};

const addVehicleSchema = z.object({
    reportId: z.string().uuid(),
    type: z.string(),
    plate: z.string(),
    make: z.string().optional(),
    model: z.string().optional(),
    insuranceName: z.string().optional(),
    policyNumber: z.string().optional(),
    driverName: z.string().optional(),
    driverLicense: z.string().optional(),
});

export const addVehicle = async (req: AuthRequest, res: Response) => {
    try {
        const data = addVehicleSchema.parse(req.body);
        const vehicle = await prisma.vehicle.create({
            data: {
                reportId: data.reportId,
                type: data.type,
                plate: data.plate,
                make: data.make,
                model: data.model,
                insuranceName: data.insuranceName,
                policyNumber: data.policyNumber,
                driverName: data.driverName,
                driverLicense: data.driverLicense
            }
        });
        res.status(201).json(vehicle);
    } catch (error) {
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.errors });
        res.status(500).json({ error: "Erreur ajout véhicule" });
    }
}

const addWitnessSchema = z.object({
    reportId: z.string().uuid(),
    name: z.string(),
    phone: z.string().optional(),
    statement: z.string().optional()
});

export const addWitness = async (req: AuthRequest, res: Response) => {
    try {
        const data = addWitnessSchema.parse(req.body);
        const witness = await prisma.witness.create({
            data: {
                reportId: data.reportId,
                name: data.name,
                phone: data.phone,
                statement: data.statement
            }
        });
        res.status(201).json(witness);
    } catch (error) {
        if (error instanceof z.ZodError) return res.status(400).json({ error: error.errors });
        res.status(500).json({ error: "Erreur ajout témoin" });
    }
}

export const getMyReports = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user.id;
        const reports = await prisma.report.findMany({
            where: { officerId: userId },
            orderBy: { createdAt: 'desc' },
            include: {
                vehicles: true,
                _count: {
                    select: { media: true, witnesses: true }
                }
            }
        });
        res.json(reports);
    } catch (error) {
        res.status(500).json({ error: "Erreur récupération constats" });
    }
}

// Zone Statistics
export const getZoneStats = async (req: AuthRequest, res: Response) => {
    try {
        // 1. Fetch all predefined accident zones
        const accidentZones = await prisma.accidentZone.findMany({
            where: { isActive: true }
        });

        // 2. Fetch reports from the last 24h to calculate recent incidents
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const recentReports = await prisma.report.findMany({
            where: {
                createdAt: {
                    gte: twentyFourHoursAgo
                }
            },
            select: {
                locationName: true,
                latitude: true,
                longitude: true
            }
        });

        // 3. Get total active users for patrol distribution
        const activeUsersCount = await prisma.user.count({ where: { isActive: true } });

        // 4. Map zones with dynamic stats
        const zonesWithStats = accidentZones.map(zone => {
            // Count incidents in this zone (by name match or distance - using simple name match for now)
            const incidentsInZone = recentReports.filter(r =>
                r.locationName?.toLowerCase().includes(zone.name.toLowerCase())
            ).length;

            // Simple patrol distribution logic: Baseline + proportional to incidents
            const baselinePatrols = Math.max(1, Math.floor(activeUsersCount / accidentZones.length));
            const activePatrols = baselinePatrols + Math.floor(incidentsInZone * 1.5);

            return {
                zone: zone.name,
                activePatrols,
                recentIncidents: incidentsInZone,
                status: incidentsInZone > 5 ? 'ALERT' : 'ACTIVE'
            };
        });

        // Sort by incidents then by name
        zonesWithStats.sort((a, b) => b.recentIncidents - a.recentIncidents || a.zone.localeCompare(b.zone));

        res.json(zonesWithStats);
    } catch (error) {
        console.error('Zone Stats Error:', error);
        res.status(500).json({ error: 'Erreur lors du calcul des statistiques par zone' });
    }
};

