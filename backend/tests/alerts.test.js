const request = require('supertest');
const app = require('../server');

// ─── Test Suite ──────────────────────────────────────────────────────────────

describe('Community Guardian — Alerts API', () => {

  // ── Happy path: create a valid alert ──────────────────────────────────────
  test('POST /api/alerts — creates a valid alert and returns 201', async () => {
    const payload = {
      title: 'Suspicious van circling school block',
      description: 'A white van with no plates has been slowly circling Jefferson Elementary for 30 minutes during dismissal.',
      type: 'physical',
      severity: 'high',
      location: 'Jefferson Elementary School'
    };

    const res = await request(app)
      .post('/api/alerts')
      .send(payload)
      .set('Content-Type', 'application/json');

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe(payload.title);
    expect(res.body.description).toBe(payload.description);
    expect(res.body.type).toBe('physical');
    expect(res.body.severity).toBe('high');
    expect(res.body.status).toBe('open');
    expect(res.body).toHaveProperty('date');
  });

  // ── Edge case: missing and invalid fields ──────────────────────────────────
  test('POST /api/alerts — returns 400 with details when fields are missing or invalid', async () => {
    const badPayload = {
      title: '',              // empty — should fail
      description: '',       // empty — should fail
      type: 'nuclear',       // invalid enum value
      severity: 'extreme',   // invalid enum value
      location: ''           // empty — should fail
    };

    const res = await request(app)
      .post('/api/alerts')
      .send(badPayload)
      .set('Content-Type', 'application/json');

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toBe('Validation failed');
    expect(res.body).toHaveProperty('details');
    expect(Array.isArray(res.body.details)).toBe(true);
    expect(res.body.details.length).toBeGreaterThanOrEqual(4); // all 5 fields fail
  });

  // ── Bonus: filter by severity returns only matching alerts ─────────────────
  test('GET /api/alerts?severity=high — returns only high-severity alerts', async () => {
    const res = await request(app).get('/api/alerts?severity=high');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0); // synthetic data has high-severity alerts
    res.body.forEach(alert => {
      expect(alert.severity).toBe('high');
    });
  });

  // ── Bonus: resolve an alert changes its status ─────────────────────────────
  test('PATCH /api/alerts/:id — resolves an existing alert', async () => {
    // First get an open alert to resolve
    const listRes = await request(app).get('/api/alerts?status=open');
    expect(listRes.statusCode).toBe(200);
    expect(listRes.body.length).toBeGreaterThan(0);

    const targetId = listRes.body[0].id;

    const patchRes = await request(app)
      .patch(`/api/alerts/${targetId}`)
      .send({ status: 'resolved' })
      .set('Content-Type', 'application/json');

    expect(patchRes.statusCode).toBe(200);
    expect(patchRes.body.status).toBe('resolved');
    expect(patchRes.body.id).toBe(targetId);
  });

  // ── Bonus: 404 for non-existent alert ─────────────────────────────────────
  test('GET /api/alerts/:id — returns 404 for unknown id', async () => {
    const res = await request(app).get('/api/alerts/this-id-does-not-exist');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

});