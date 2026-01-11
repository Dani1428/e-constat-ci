import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const logAudit = async (
    userId: string | null,
    action: string,
    resourceId?: string,
    details?: object | string,
    ip?: string,
    agent?: string
) => {
    try {
        await prisma.auditLog.create({
            data: {
                userId,
                action,
                resourceId,
                details: typeof details === 'object' ? JSON.stringify(details) : details,
                ipAddress: ip,
                userAgent: agent
            }
        });
    } catch (error) {
        // Fail silently to not block the main request, but log to console
        console.error('Audit Log Failed:', error);
    }
};
