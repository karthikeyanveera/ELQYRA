import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import request from 'supertest';
import { startLocalPostgres, LocalPgInstance } from '../src/scripts/pglite-helper';

let pg: LocalPgInstance;
let app: ReturnType<typeof import('../src/app').createApp>;
let prisma: typeof import('../src/config/db').prisma;

function runCmd(cmd: string, args: string[], envVars: NodeJS.ProcessEnv): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: 'pipe', shell: true, env: envVars });
    let stderr = '';
    child.stderr.on('data', (d) => (stderr += d.toString()));
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} failed (${code}): ${stderr}`));
    });
  });
}

describe('Phase 1: Foundation, Auth, RBAC & Multi-Tenant Isolation', () => {
  before(async () => {
    process.env.NODE_ENV = 'test';
    pg = await startLocalPostgres({ port: 54331 });
    process.env.DATABASE_URL = pg.databaseUrl;

    await runCmd('npx', ['prisma', 'db', 'push', '--skip-generate'], {
      ...process.env,
      DATABASE_URL: pg.databaseUrl,
    });

    const dbMod = await import('../src/config/db');
    prisma = dbMod.prisma;
    const seedMod = await import('../prisma/seed');
    await seedMod.seedDatabase();
    const appMod = await import('../src/app');
    app = appMod.createApp();
  });

  after(async () => {
    await prisma?.$disconnect();
    await pg?.stop();
  });

  it('serves health check and public college directory', async () => {
    const health = await request(app).get('/api/v1/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    const dir = await request(app).get('/api/v1/colleges/directory');
    assert.equal(dir.status, 200);
    assert.ok(dir.body.colleges.length >= 2);
  });

  it('registers a student, verifies email, logs in, rotates refresh token, and logs out', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      email: 'newstudent@mit.elqyra.edu',
      password: 'Password123',
      fullName: 'Karthik Tester',
      role: 'STUDENT',
      collegeCode: 'ELQ-MIT',
      departmentCode: 'CSE',
      graduationYear: 2027,
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.accessToken);
    assert.ok(reg.body.refreshToken);
    assert.ok(reg.body.emailVerificationTokenPreview);

    const verify = await request(app)
      .post('/api/v1/auth/verify-email')
      .send({ token: reg.body.emailVerificationTokenPreview });
    assert.equal(verify.status, 200);

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${reg.body.accessToken}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.isEmailVerified, true);

    const refreshed = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: reg.body.refreshToken });
    assert.equal(refreshed.status, 200);
    assert.ok(refreshed.body.accessToken);

    const logout = await request(app)
      .post('/api/v1/auth/logout')
      .send({ refreshToken: refreshed.body.refreshToken });
    assert.equal(logout.status, 200);

    const reuseAfterLogout = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: refreshed.body.refreshToken });
    assert.equal(reuseAfterLogout.status, 401);
  });

  it('enforces RBAC and strict multi-tenant college isolation', async () => {
    const studentLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'student@mit.elqyra.edu',
      password: 'Elqyra@2026',
    });
    assert.equal(studentLogin.status, 200);

    const forbiddenColleges = await request(app)
      .get('/api/v1/colleges')
      .set('Authorization', `Bearer ${studentLogin.body.accessToken}`);
    assert.equal(forbiddenColleges.status, 403);
    assert.ok(forbiddenColleges.body.error);
    assert.ok(forbiddenColleges.body.message);

    const mitAdminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@mit.elqyra.edu',
      password: 'Elqyra@2026',
    });
    assert.equal(mitAdminLogin.status, 200);

    const dir = await request(app).get('/api/v1/colleges/directory');
    const psg = dir.body.colleges.find((c: { code: string }) => c.code === 'ELQ-PSG');
    assert.ok(psg);

    const crossTenant = await request(app)
      .get(`/api/v1/users?tenantId=${psg.id}`)
      .set('Authorization', `Bearer ${mitAdminLogin.body.accessToken}`);
    assert.equal(crossTenant.status, 403);
    assert.ok(crossTenant.body.message);

    const notFoundRoute = await request(app).get('/api/v1/nonexistent-route');
    assert.equal(notFoundRoute.status, 404);
    assert.ok(notFoundRoute.body.error);
    assert.ok(notFoundRoute.body.message);

    const ownUsers = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${mitAdminLogin.body.accessToken}`);
    assert.equal(ownUsers.status, 200);
    assert.ok(
      ownUsers.body.users.every(
        (u: { tenantId: string }) => u.tenantId === mitAdminLogin.body.user.tenantId
      )
    );
  });

  it('allows Super Admin to onboard a new college tenant', async () => {
    const saLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'superadmin@elqyra.edu',
      password: 'Elqyra@2026',
    });
    assert.equal(saLogin.status, 200);

    const onboard = await request(app)
      .post('/api/v1/colleges/onboard')
      .set('Authorization', `Bearer ${saLogin.body.accessToken}`)
      .send({
        name: 'Anna University CEG Campus',
        code: 'ELQ-CEG',
        city: 'Chennai',
        state: 'Tamil Nadu',
        adminEmail: 'admin@ceg.elqyra.edu',
        adminName: 'Dr. Ramesh Babu',
        adminPassword: 'Password123',
      });
    assert.equal(onboard.status, 201);
    assert.equal(onboard.body.college.code, 'ELQ-CEG');

    const newAdminLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@ceg.elqyra.edu',
      password: 'Password123',
      collegeCode: 'ELQ-CEG',
    });
    assert.equal(newAdminLogin.status, 200);
    assert.equal(newAdminLogin.body.user.role, 'COLLEGE_ADMIN');
  });
});
