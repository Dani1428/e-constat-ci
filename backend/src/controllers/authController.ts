import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { logAudit } from '../services/auditService';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-unsafe';

// Validation Schema
const loginSchema = z.object({
    matricule: z.string().min(3),
    password: z.string().min(6),
});

export const login = async (req: Request, res: Response) => {
    try {
        // 1. Validate Input
        const { matricule, password } = loginSchema.parse(req.body);

        // 2. Find User
        const user = await prisma.user.findUnique({
            where: { matricule },
        });

        if (!user || user.isActive === false) {
            return res.status(401).json({ error: 'Identifiants invalides ou compte désactivé' });
        }

        // 3. Verify Password
        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
            return res.status(401).json({ error: 'Identifiants invalides' });
        }

        // 4. Update Last Login
        await prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() },
        });

        // 5. Generate Token
        const token = jwt.sign(
            {
                id: user.id,
                matricule: user.matricule,
                role: user.role
            },
            JWT_SECRET,
            { expiresIn: (process.env.JWT_EXPIRES_IN || '8h') as jwt.SignOptions['expiresIn'] }
        );

        // Audit Log
        await logAudit(user.id, 'LOGIN_SUCCESS', undefined, undefined, req.ip, req.headers['user-agent']);

        // 6. Respond (Exclude password)
        res.json({
            message: 'Authentification réussie',
            token,
            user: {
                id: user.id,
                fullName: user.fullName,
                role: user.role,
                matricule: user.matricule
            }
        });

    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Données invalides', details: error.errors });
        }
        console.error('Login error:', error);
        res.status(500).json({ error: 'Erreur serveur interne' });
    }
};
