import { Prisma } from '../../generated/client';
import { prisma } from '../config/db';
import { Request } from 'express';

export async function recordAuditLog(params: {
  req?: Request;
  tenantId?: string | null;
  userId?: string | null;
  action: string;
  resource: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        tenantId: params.tenantId ?? params.req?.user?.tenantId ?? null,
        userId: params.userId ?? params.req?.user?.sub ?? null,
        action: params.action,
        resource: params.resource,
        resourceId: params.resourceId,
        ipAddress: params.req?.ip,
        metadata: (params.metadata ?? {}) as Prisma.InputJsonValue,
      },
    });
  } catch {
    // Audit logging should not crash primary request path
  }
}
