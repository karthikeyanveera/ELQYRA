-- PostgreSQL Row Level Security (RLS) Policies for ELQYRA Multi-Tenant Isolation
-- Applied automatically in Docker/Postgres or via `applyRlsPolicies()` in seed/setup.

ALTER TABLE "Department" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AcademicYear" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "StudentProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FacultyProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AlumniProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PlacementDrive" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "JobApplication" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_department ON "Department";
CREATE POLICY tenant_isolation_department ON "Department"
  USING (
    current_setting('app.current_role', true) = 'SUPER_ADMIN'
    OR current_setting('app.current_tenant_id', true) IS NULL
    OR current_setting('app.current_tenant_id', true) = ''
    OR "tenantId" = current_setting('app.current_tenant_id', true)
  );

DROP POLICY IF EXISTS tenant_isolation_student ON "StudentProfile";
CREATE POLICY tenant_isolation_student ON "StudentProfile"
  USING (
    current_setting('app.current_role', true) IN ('SUPER_ADMIN', 'COMPANY_RECRUITER')
    OR current_setting('app.current_tenant_id', true) IS NULL
    OR current_setting('app.current_tenant_id', true) = ''
    OR "tenantId" = current_setting('app.current_tenant_id', true)
  );

DROP POLICY IF EXISTS tenant_isolation_drive ON "PlacementDrive";
CREATE POLICY tenant_isolation_drive ON "PlacementDrive"
  USING (
    current_setting('app.current_role', true) = 'SUPER_ADMIN'
    OR current_setting('app.current_tenant_id', true) IS NULL
    OR current_setting('app.current_tenant_id', true) = ''
    OR "tenantId" = current_setting('app.current_tenant_id', true)
  );

DROP POLICY IF EXISTS tenant_isolation_audit ON "AuditLog";
CREATE POLICY tenant_isolation_audit ON "AuditLog"
  USING (
    current_setting('app.current_role', true) = 'SUPER_ADMIN'
    OR current_setting('app.current_tenant_id', true) IS NULL
    OR current_setting('app.current_tenant_id', true) = ''
    OR "tenantId" = current_setting('app.current_tenant_id', true)
  );
