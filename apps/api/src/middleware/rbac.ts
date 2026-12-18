import { Request, Response, NextFunction } from 'express';
import { hasPermission, Permission, RoleName } from '@elqyra/shared';

export function requireRoles(...roles: RoleName[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please sign in to continue.',
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Insufficient role privileges',
        message: 'Your account role does not have access to this action.',
        details: { requiredRoles: roles },
      });
    }
    return next();
  };
}

export function requirePermission(permission: Permission) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please sign in to continue.',
      });
    }
    if (!hasPermission(req.user.role, permission)) {
      return res.status(403).json({
        error: 'Permission denied',
        message: `Missing required permission: ${permission}`,
        details: { requiredPermission: permission },
      });
    }
    return next();
  };
}

/**
 * Enforces strict multi-tenant data isolation.
 * Non-Super-Admin users cannot query or mutate records belonging to another tenantId.
 */
export function enforceTenantScope(paramKey = 'tenantId') {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'Please sign in to continue.',
      });
    }
    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }
    const targetTenantId =
      req.params[paramKey] ||
      (req.query[paramKey] as string | undefined) ||
      (req.body?.[paramKey] as string | undefined);

    if (targetTenantId && targetTenantId !== req.user.tenantId) {
      return res.status(403).json({
        error: 'Tenant isolation violation: cross-college access denied',
        message: 'You cannot access records belonging to another college.',
      });
    }
    return next();
  };
}
