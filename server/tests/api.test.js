import { describe, it, expect } from 'vitest';
import request from 'supertest';

const { app } = require('../server');

const ADMIN_KEY = process.env.ADMIN_ACCESS_KEY || 'ElqyraAdmin@2026';

describe('ELQYRA TECHNOLOGIES REST API Integration Tests', () => {
  let createdInquiryId = null;
  let createdInquiryRef = null;

  it('GET /api/health returns 200 OK rapidly', async () => {
    const start = Date.now();
    const res = await request(app).get('/api/health').set('Accept-Encoding', 'gzip');
    const durationMs = Date.now() - start;

    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(typeof res.body.dbConnected).toBe('boolean');
    expect(durationMs).toBeLessThan(200);
  });

  it('POST /api/inquiries validates missing fields and invalid email', async () => {
    const missingRes = await request(app).post('/api/inquiries').send({
      fullName: 'Test Client',
      phone: '+91 85318 03653'
    });
    expect(missingRes.status).toBe(400);
    expect(missingRes.body.success).toBe(false);

    const invalidEmailRes = await request(app).post('/api/inquiries').send({
      fullName: 'Test Client',
      email: 'not-a-valid-email',
      phone: '+91 85318 03653',
      requirements: 'Need a corporate web platform.'
    });
    expect(invalidEmailRes.status).toBe(400);
    expect(invalidEmailRes.body.success).toBe(false);
  });

  it('POST /api/inquiries saves valid inquiry and returns ELQ-INQ referenceId', async () => {
    const payload = {
      fullName: 'Automated QA Client',
      organization: 'Coimbatore Precision Systems',
      email: 'elqra1407@gmail.com',
      phone: '+91 85318 03653',
      inquiryType: 'Software, Web, Mobile & AI Engineering',
      budgetOrBatch: 'Custom Web / Mobile / AI App MVP (₹25,000 – ₹60,000+)',
      requirements: 'Automated test inquiry verifying API persistence and reference generation.',
      preferredChannel: 'Direct Portal'
    };

    const res = await request(app).post('/api/inquiries').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.referenceId).toMatch(/^ELQ-INQ-\d{4}$/);
    expect(res.body.data.status).toBe('New');
    expect(res.body.data.email).toBe('elqra1407@gmail.com');

    createdInquiryId = res.body.data._id;
    createdInquiryRef = res.body.referenceId;
  });

  it('POST /api/careers validates payload and saves application', async () => {
    const invalidRes = await request(app).post('/api/careers').send({
      fullName: 'Test Applicant'
    });
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.success).toBe(false);

    const validRes = await request(app).post('/api/careers').send({
      fullName: 'Automated Candidate',
      email: 'elqra1407@gmail.com',
      phone: '+91 85318 03653',
      role: 'Full-Stack Web & React Developer',
      portfolioUrl: 'https://github.com/elqyra-test',
      coverNote: 'Built React, Node.js, and MongoDB applications.',
      preferredChannel: 'Direct Portal'
    });

    expect(validRes.status).toBe(201);
    expect(validRes.body.success).toBe(true);
    expect(validRes.body.referenceId).toMatch(/^ELQ-JOB-\d{4}$/);
    expect(validRes.body.data.status).toBe('Received');

    // Clean up created career application if running against live MongoDB or memory
    const appId = validRes.body.data._id;
    const delRes = await request(app)
      .delete(`/api/admin/careers/${appId}`)
      .set('x-admin-key', ADMIN_KEY);
    expect(delRes.status).toBe(200);
  });

  it('Admin endpoints reject unauthorized access and support CRUD lifecycle', async () => {
    const unauthRes = await request(app).get('/api/admin/inquiries');
    expect(unauthRes.status).toBe(401);

    const wrongKeyRes = await request(app)
      .get('/api/admin/inquiries')
      .set('x-admin-key', 'WrongKey@123');
    expect(wrongKeyRes.status).toBe(403);

    const listRes = await request(app)
      .get('/api/admin/inquiries')
      .set('x-admin-key', ADMIN_KEY);
    expect(listRes.status).toBe(200);
    expect(listRes.body.success).toBe(true);
    expect(Array.isArray(listRes.body.data)).toBe(true);
    expect(listRes.body.data.some((item) => item.referenceId === createdInquiryRef)).toBe(true);

    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('x-admin-key', ADMIN_KEY);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.success).toBe(true);
    expect(dashRes.body.stats).toBeDefined();

    const patchRes = await request(app)
      .patch(`/api/admin/inquiries/${createdInquiryId}`)
      .set('x-admin-key', ADMIN_KEY)
      .send({ status: 'Contacted' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('Contacted');

    const deleteRes = await request(app)
      .delete(`/api/admin/inquiries/${createdInquiryId}`)
      .set('x-admin-key', ADMIN_KEY);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.success).toBe(true);
  });
});
