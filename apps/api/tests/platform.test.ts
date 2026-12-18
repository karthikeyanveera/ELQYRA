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

describe('Phases 2-6: LMS, Coding Sandbox, Assessments, AI, Placements & Analytics', () => {
  let studentToken = '';
  let facultyToken = '';
  let recruiterToken = '';

  before(async () => {
    process.env.NODE_ENV = 'test';
    pg = await startLocalPostgres({ port: 54332 });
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

    const sLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'student@mit.elqyra.edu',
      password: 'Elqyra@2026',
    });
    studentToken = sLogin.body.accessToken;

    const fLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'faculty@mit.elqyra.edu',
      password: 'Elqyra@2026',
    });
    facultyToken = fLogin.body.accessToken;

    const rLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'recruiter@techcorp.com',
      password: 'Elqyra@2026',
    });
    recruiterToken = rLogin.body.accessToken;
  });

  after(async () => {
    await prisma?.$disconnect();
    await pg?.stop();
  });

  it('completes LMS lessons and auto-issues verifiable certificate at 100%', async () => {
    const coursesRes = await request(app)
      .get('/api/v1/lms/courses')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(coursesRes.status, 200);
    const sqlCourse = coursesRes.body.courses.find((c: any) => c.slug === 'postgresql-system-design');
    assert.ok(sqlCourse);

    const lessonId = sqlCourse.lessons[0].id;
    const completeRes = await request(app)
      .post(`/api/v1/lms/courses/${sqlCourse.id}/lessons/${lessonId}/complete`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(completeRes.status, 200);
    assert.equal(completeRes.body.enrollment.progressPct, 100);
    assert.ok(completeRes.body.certificate?.verificationCode);

    const verifyRes = await request(app).get(
      `/api/v1/engagement/certificates/verify/${completeRes.body.certificate.verificationCode}`
    );
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.verified, true);
  });

  it('executes JavaScript in isolated sandbox with hidden test masking', async () => {
    const probs = await request(app)
      .get('/api/v1/coding/problems')
      .set('Authorization', `Bearer ${studentToken}`);
    const twoSum = probs.body.problems.find((p: any) => p.slug === 'two-sum-indices');
    assert.ok(twoSum);

    const detail = await request(app)
      .get(`/api/v1/coding/problems/${twoSum.id}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(detail.body.problem.testCases.length, 2);
    assert.equal(detail.body.problem.totalTestCases, 3);

    const accepted = await request(app)
      .post('/api/v1/coding/submit')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        problemId: twoSum.id,
        language: 'javascript',
        sourceCode: detail.body.problem.starterCode.javascript,
      });
    assert.equal(accepted.status, 201);
    assert.equal(accepted.body.execution.verdict, 'ACCEPTED');
    assert.equal(accepted.body.execution.passedCount, 3);
    assert.ok(accepted.body.xpAwarded > 0);
  });

  it('evaluates timed assessments with negative marking and weak-area detection', async () => {
    const list = await request(app)
      .get('/api/v1/assessments')
      .set('Authorization', `Bearer ${studentToken}`);
    const diag = list.body.assessments[0];
    assert.ok(diag);

    const take = await request(app)
      .get(`/api/v1/assessments/${diag.id}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(take.body.assessment.questions[0].correctAnswer, undefined);

    const answers: Record<string, string> = {};
    for (const q of take.body.assessment.questions) {
      answers[q.id] = q.options[0];
    }
    const submit = await request(app)
      .post(`/api/v1/assessments/${diag.id}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ answers, timeSpentSec: 120 });
    assert.equal(submit.status, 201);
    assert.ok(Array.isArray(submit.body.weakAreas));
  });

  it('runs AI Career Roadmap, AI Interview Simulator, and retention deletion', async () => {
    const roadmap = await request(app)
      .post('/api/v1/careers/roadmaps/generate')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ targetRole: 'Java Developer' });
    assert.equal(roadmap.status, 201);
    assert.ok(roadmap.body.roadmap.milestones.length >= 4);

    const startIv = await request(app)
      .post('/api/v1/ai/interviews/start')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ interviewType: 'TECHNICAL', targetRole: 'Java Developer', consentRecorded: true });
    assert.equal(startIv.status, 201);

    const evalIv = await request(app)
      .post(`/api/v1/ai/interviews/${startIv.body.session.id}/evaluate`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        answers: [
          'Use PostgreSQL indexing, Redis cache, and O(log n) queries with REST API validation.',
          'HashMap uses buckets and balanced trees in Java 8+ to avoid O(n) worst case.',
          'Added automated tests and fixed an N+1 query bottleneck.',
        ],
      });
    assert.equal(evalIv.status, 200);
    assert.ok(evalIv.body.session.technicalScore > 60);

    const delIv = await request(app)
      .delete(`/api/v1/ai/interviews/${startIv.body.session.id}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(delIv.status, 200);
  });

  it('evaluates transparent job eligibility, handles applications & exports CSV analytics', async () => {
    const jobsRes = await request(app)
      .get('/api/v1/placements/jobs')
      .set('Authorization', `Bearer ${studentToken}`);
    const zohoJob = jobsRes.body.jobs.find((j: any) => j.title.includes('Software Engineer'));
    assert.equal(zohoJob.eligibility.status, 'ELIGIBLE');

    const applyRes = await request(app)
      .post(`/api/v1/placements/jobs/${zohoJob.id}/apply`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(applyRes.status, 201);

    const appsRes = await request(app)
      .get('/api/v1/placements/applications')
      .set('Authorization', `Bearer ${recruiterToken}`);
    assert.equal(appsRes.status, 200);

    const facultyCsv = await request(app)
      .get('/api/v1/analytics/export/csv')
      .set('Authorization', `Bearer ${facultyToken}`);
    assert.equal(facultyCsv.status, 200);
    assert.ok(facultyCsv.text.includes('RollNumber,FullName'));
  });

  it('runs complete 5-question AI Interview Training flow and faculty analytics overview', async () => {
    // 1. Start training session
    const startRes = await request(app)
      .post('/api/v1/interviews/sessions')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        track: 'DSA & Problem Solving',
        difficulty: 'Intermediate',
        targetRole: 'Software Development Engineer',
        focusSkills: ['HashMaps', 'Complexity'],
      });
    assert.equal(startRes.status, 201);
    assert.ok(startRes.body.data.session.id);
    assert.equal(startRes.body.data.currentTurn.questionIndex, 1);

    const sessionId = startRes.body.data.session.id;

    // 2. Answer 5 questions sequentially
    let currentTurnId = startRes.body.data.currentTurn.id;
    for (let q = 1; q <= 5; q++) {
      const ansRes = await request(app)
        .post(`/api/v1/interviews/sessions/${sessionId}/answer`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          turnId: currentTurnId,
          answer:
            'Use a hash map to store seen complement values for O(n) time and O(n) space complexity, checking duplicates carefully before insertion.',
        });
      assert.equal(ansRes.status, 200);
      assert.ok(typeof ansRes.body.data.evaluatedTurn.score === 'number');
      assert.ok(ansRes.body.data.evaluatedTurn.strengths.length > 0);
      assert.ok(ansRes.body.data.evaluatedTurn.improvements.length > 0);
      if (q < 5) {
        assert.equal(ansRes.body.data.isCompleted, false);
        assert.equal(ansRes.body.data.nextTurn.questionIndex, q + 1);
        currentTurnId = ansRes.body.data.nextTurn.id;
      } else {
        assert.equal(ansRes.body.data.isCompleted, true);
        assert.equal(ansRes.body.data.session.status, 'COMPLETED');
        assert.ok(ansRes.body.data.session.overallScore > 0);
      }
    }

    // 3. Student lists sessions and retrieves scorecard report
    const listRes = await request(app)
      .get('/api/v1/interviews/sessions')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.data.sessions.length >= 1);

    const reportRes = await request(app)
      .get(`/api/v1/interviews/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(reportRes.status, 200);
    assert.equal(reportRes.body.data.session.turns.length, 5);

    // 4. Faculty views institutional analytics with department filter & interview readiness
    const analyticsRes = await request(app)
      .get('/api/v1/analytics/college-overview?college=ELQ-MIT&department=CSE')
      .set('Authorization', `Bearer ${facultyToken}`);
    assert.equal(analyticsRes.status, 200);
    assert.ok(analyticsRes.body.data.summary);
    assert.ok(analyticsRes.body.data.interviewMetrics.completedSessions >= 1);
    assert.equal(analyticsRes.body.meta.departmentFilter, 'CSE');

    // Cross-college analytics denied for college-scoped faculty
    const crossAnalytics = await request(app)
      .get('/api/v1/analytics/college-overview?college=ELQ-PSG')
      .set('Authorization', `Bearer ${facultyToken}`);
    assert.equal(crossAnalytics.status, 403);
    assert.ok(crossAnalytics.body.message);

    // Public contact enquiry persists to SupportTicket
    const contactRes = await request(app).post('/api/v1/contact').send({
      name: 'Meera Krishnan',
      email: 'meera@example.com',
      topic: 'Website & Software Development',
      message: 'Looking for an enterprise SaaS portal build and college training partnership.',
    });
    assert.equal(contactRes.status, 201);
    assert.equal(contactRes.body.data.status, 'OPEN');
  });
});
