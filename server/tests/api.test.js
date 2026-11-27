import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { seedInitialPortfolioData } from '../src/services/seedService.js';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';

// Minimal valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

// Minimal valid PDF buffer
const TINY_PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n', 'utf8');

function extractCookieValue(setCookies, name) {
  for (const cookie of setCookies || []) {
    if (cookie.startsWith(`${name}=`)) {
      return cookie.split(';')[0].slice(name.length + 1);
    }
  }
  return '';
}

let app;
let agent;
let csrfToken = '';

test.before(async () => {
  process.env.ADMIN_EMAIL = env.adminEmail || 'raj360773@gmail.com';
  process.env.ADMIN_PASSWORD = env.adminPassword || 'RajPortfolio@2026!';
  await connectDatabase('');
  await seedInitialPortfolioData();
  app = createApp();
  agent = request.agent(app);
});

test.after(async () => {
  await disconnectDatabase();
});

test('1. Unauthorized access to admin endpoints is rejected with 401', async () => {
  const res1 = await request(app).get('/api/admin/me');
  assert.equal(res1.status, 401);

  const res2 = await request(app).get('/api/admin/overview');
  assert.equal(res2.status, 401);

  const res3 = await request(app).post('/api/admin/projects').send({
    title: 'Hack',
    shortDescription: 'Unauthorized attempt',
  });
  assert.equal(res3.status, 401);
});

test('2. Invalid login credentials are rejected with 401', async () => {
  const res = await request(app).post('/api/admin/login').send({
    email: env.adminEmail,
    password: 'WrongPassword123',
  });
  assert.equal(res.status, 401);
});

test('3. Valid admin login sets HttpOnly cookie and CSRF token', async () => {
  const res = await agent.post('/api/admin/login').send({
    email: env.adminEmail,
    password: env.adminPassword || 'RajPortfolio@2026!',
  });

  assert.equal(res.status, 200);
  assert.equal(res.body.admin.email, env.adminEmail);
  assert.ok(res.body.csrfToken);

  const setCookies = res.headers['set-cookie'] || [];
  const authCookie = setCookies.find((c) => c.startsWith('portfolio_admin_token='));
  assert.ok(authCookie);
  assert.match(authCookie, /HttpOnly/i);

  csrfToken = extractCookieValue(setCookies, 'portfolio_csrf_token') || res.body.csrfToken;
  assert.ok(csrfToken);

  const meRes = await agent.get('/api/admin/me');
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.admin.email, env.adminEmail);
});

test('4. CSRF protection blocks state-changing requests missing X-CSRF-Token', async () => {
  const res = await agent.post('/api/admin/skills').send({
    name: 'NoCSRF',
    category: 'Backend Development',
  });
  assert.equal(res.status, 403);
});

test('5. Upload validation rejects spoofed file signatures', async () => {
  const fakeBuffer = Buffer.from('not a real png image at all', 'utf8');
  const res = await agent
    .post('/api/admin/upload/image')
    .set('X-CSRF-Token', csrfToken)
    .attach('file', fakeBuffer, { filename: 'evil.png', contentType: 'image/png' });

  assert.equal(res.status, 400);
});

test('6. Project image upload, create, draft privacy, edit, delete sync with public API', async () => {
  const uploadRes = await agent
    .post('/api/admin/upload/image')
    .set('X-CSRF-Token', csrfToken)
    .field('folder', 'projects')
    .attach('file', TINY_PNG, { filename: 'thumb.png', contentType: 'image/png' });

  assert.equal(uploadRes.status, 201);
  assert.match(uploadRes.body.asset.url, /^\/uploads\/projects\/.+\.png$/);

  // Create published project
  const createPub = await agent
    .post('/api/admin/projects')
    .set('X-CSRF-Token', csrfToken)
    .send({
      title: 'Analytics Tracker',
      shortDescription: 'Real project created during integration test.',
      thumbnailUrl: uploadRes.body.asset.url,
      thumbnailPublicId: uploadRes.body.asset.publicId,
      technologies: ['React', 'Node.js'],
      status: 'In Development',
      published: true,
    });
  assert.equal(createPub.status, 201);
  const projectId = createPub.body.project._id;

  // Create draft project (must NOT appear publicly)
  const createDraft = await agent
    .post('/api/admin/projects')
    .set('X-CSRF-Token', csrfToken)
    .send({
      title: 'Secret Draft Project',
      shortDescription: 'Hidden unpublished draft project.',
      published: false,
    });
  assert.equal(createDraft.status, 201);

  const publicList = await request(app).get('/api/projects');
  assert.equal(publicList.status, 200);
  assert.ok(publicList.body.projects.some((p) => p.title === 'Analytics Tracker'));
  assert.ok(!publicList.body.projects.some((p) => p.title === 'Secret Draft Project'));

  // Edit project
  const editRes = await agent
    .put(`/api/admin/projects/${projectId}`)
    .set('X-CSRF-Token', csrfToken)
    .send({
      title: 'Analytics Tracker v2',
      shortDescription: 'Updated project description.',
      thumbnailUrl: uploadRes.body.asset.url,
      thumbnailPublicId: uploadRes.body.asset.publicId,
      technologies: ['React', 'Node.js', 'MongoDB'],
      status: 'Completed',
      published: true,
    });
  assert.equal(editRes.status, 200);
  assert.equal(editRes.body.project.title, 'Analytics Tracker v2');

  // Delete project
  const delRes = await agent
    .delete(`/api/admin/projects/${projectId}`)
    .set('X-CSRF-Token', csrfToken);
  assert.equal(delRes.status, 200);

  const afterDelPublic = await request(app).get('/api/projects');
  assert.ok(!afterDelPublic.body.projects.some((p) => p._id === projectId));
});

test('7. Certificate PDF upload, create, and public sync', async () => {
  const pdfUpload = await agent
    .post('/api/admin/upload/certificate')
    .set('X-CSRF-Token', csrfToken)
    .attach('file', TINY_PDF, { filename: 'cert.pdf', contentType: 'application/pdf' });

  assert.equal(pdfUpload.status, 201);
  assert.match(pdfUpload.body.asset.url, /^\/uploads\/certificates\/.+\.pdf$/);

  const certRes = await agent
    .post('/api/admin/certificates')
    .set('X-CSRF-Token', csrfToken)
    .send({
      title: 'Full Stack Certification',
      issuer: 'Test Org',
      date: '2026',
      pdfUrl: pdfUpload.body.asset.url,
      pdfPublicId: pdfUpload.body.asset.publicId,
      published: true,
    });
  assert.equal(certRes.status, 201);

  const publicCerts = await request(app).get('/api/certificates');
  assert.ok(publicCerts.body.certificates.some((c) => c.title === 'Full Stack Certification'));
});

test('8. Skills CRUD and public sync', async () => {
  const createRes = await agent
    .post('/api/admin/skills')
    .set('X-CSRF-Token', csrfToken)
    .send({
      name: 'Git',
      category: 'Tools & Technologies',
      icon: 'Wrench',
      proficiencyLabel: 'Intermediate',
      displayOrder: 20,
      published: true,
    });
  assert.equal(createRes.status, 201);
  const skillId = createRes.body.skill._id;

  const updateRes = await agent
    .put(`/api/admin/skills/${skillId}`)
    .set('X-CSRF-Token', csrfToken)
    .send({
      name: 'Git & GitHub',
      category: 'Tools & Technologies',
      icon: 'Wrench',
      proficiencyLabel: 'Advanced',
      displayOrder: 20,
      published: true,
    });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.skill.proficiencyLabel, 'Advanced');

  const pubSkills = await request(app).get('/api/skills');
  assert.ok(pubSkills.body.skills.some((s) => s.name === 'Git & GitHub'));

  const delSkill = await agent
    .delete(`/api/admin/skills/${skillId}`)
    .set('X-CSRF-Token', csrfToken);
  assert.equal(delSkill.status, 200);
});

test('9. Profile update and resume PDF replacement reflect on public API', async () => {
  const profUpdate = await agent
    .put('/api/admin/profile')
    .set('X-CSRF-Token', csrfToken)
    .send({
      name: 'Raj Kumar Verma',
      title: 'Web Developer | Data Analytics Enthusiast',
      email: 'raj360773@gmail.com',
      location: 'Gorakhpur, India',
      college: 'DDU Gorakhpur University',
      degree: 'B.Tech – Information Technology',
      academicYear: '3rd Year',
    });
  assert.equal(profUpdate.status, 200);
  assert.equal(profUpdate.body.profile.academicYear, '3rd Year');

  const resumeUpload = await agent
    .post('/api/admin/resume')
    .set('X-CSRF-Token', csrfToken)
    .attach('resume', TINY_PDF, { filename: 'Raj_Updated_CV.pdf', contentType: 'application/pdf' });
  assert.equal(resumeUpload.status, 200);
  assert.equal(resumeUpload.body.resume.isResumePlaceholder, false);
  assert.match(resumeUpload.body.resume.resumeUrl, /^\/uploads\/resume\/.+\.pdf$/);

  const pubResume = await request(app).get('/api/resume');
  assert.equal(pubResume.status, 200);
  assert.equal(pubResume.body.resume.resumeFileName, 'Raj_Updated_CV.pdf');
});

test('10. Contact message submission & admin overview real activity logs', async () => {
  const msgRes = await request(app).post('/api/contact').send({
    name: 'Recruiter One',
    email: 'recruiter@company.com',
    subject: 'Frontend Internship',
    message: 'We would love to interview you for our web dev internship.',
  });
  assert.equal(msgRes.status, 201);

  const overview = await agent.get('/api/admin/overview');
  assert.equal(overview.status, 200);
  assert.ok(overview.body.stats.unreadMessages >= 1);
  assert.ok(overview.body.recentActivities.length > 0);
});

test('11. Admin logout invalidates subsequent authenticated requests', async () => {
  const logoutRes = await agent
    .post('/api/admin/logout')
    .set('X-CSRF-Token', csrfToken);
  assert.equal(logoutRes.status, 200);

  const meAfterLogout = await agent.get('/api/admin/me');
  assert.equal(meAfterLogout.status, 401);
});

test('12. Login rate limiting returns 429 after repeated failed attempts', async () => {
  let hit429 = false;
  for (let i = 0; i < 12; i++) {
    const res = await request(app)
      .post('/api/admin/login')
      .set('X-Forwarded-For', '203.0.113.99')
      .send({ email: env.adminEmail, password: 'bad' });
    if (res.status === 429) {
      hit429 = true;
      break;
    }
  }
  assert.equal(hit429, true);
});
