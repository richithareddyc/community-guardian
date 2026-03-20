const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { getAIDigest, getFallbackDigest } = require('../services/aiService');

// ─── Load synthetic data into memory ───────────────────────────────────────
const dataPath = path.join(__dirname, '../../data/alerts.json');
let alerts = [];

try {
  alerts = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  console.log(`Loaded ${alerts.length} alerts from synthetic dataset.`);
} catch (err) {
  console.error('Could not load alerts.json:', err.message);
  alerts = [];
}

// ─── Valid enum values ──────────────────────────────────────────────────────
const VALID_TYPES = ['digital', 'physical', 'scam', 'other'];
const VALID_SEVERITIES = ['low', 'medium', 'high'];
const VALID_STATUSES = ['open', 'resolved'];

// ─── Input validator ────────────────────────────────────────────────────────
function validateAlert(body) {
  const errors = [];
  const { title, description, type, severity, location } = body;

  if (!title || typeof title !== 'string' || title.trim() === '') {
    errors.push('title is required and must be a non-empty string');
  } else if (title.trim().length > 150) {
    errors.push('title must be 150 characters or fewer');
  }

  if (!description || typeof description !== 'string' || description.trim() === '') {
    errors.push('description is required and must be a non-empty string');
  }

  if (!VALID_TYPES.includes(type)) {
    errors.push(`type must be one of: ${VALID_TYPES.join(', ')}`);
  }

  if (!VALID_SEVERITIES.includes(severity)) {
    errors.push(`severity must be one of: ${VALID_SEVERITIES.join(', ')}`);
  }

  if (!location || typeof location !== 'string' || location.trim() === '') {
    errors.push('location is required and must be a non-empty string');
  }

  return errors;
}

// ─── ROUTES ─────────────────────────────────────────────────────────────────

// IMPORTANT: /digest route must be defined BEFORE /:id to avoid Express
// treating the literal string "digest" as an :id parameter value.

// POST /api/alerts/digest  — AI-powered safety digest
router.post('/digest', async (req, res) => {
  const openAlerts = alerts.filter(a => a.status === 'open').slice(0, 10);

  if (openAlerts.length === 0) {
    return res.json({
      source: 'fallback',
      noise_filtered: 0,
      key_incidents: [],
      action_checklist: ['No active alerts. Stay alert and report anything unusual.'],
      overall_severity: 'low',
      summary: 'No open alerts at this time. Your community is all clear.'
    });
  }

  try {
    const digest = await getAIDigest(openAlerts);
    res.json({ source: 'ai', ...digest });
  } catch (err) {
    console.warn('AI digest failed, switching to rule-based fallback:', err.message);
    const digest = getFallbackDigest(openAlerts);
    res.json({ source: 'fallback', ...digest });
  }
});

// GET /api/alerts — list all alerts with optional filters
router.get('/', (req, res) => {
  let result = [...alerts];
  const { type, severity, status, q } = req.query;

  if (type) {
    if (!VALID_TYPES.includes(type)) {
      return res.status(400).json({ error: `Invalid type filter. Must be one of: ${VALID_TYPES.join(', ')}` });
    }
    result = result.filter(a => a.type === type);
  }

  if (severity) {
    if (!VALID_SEVERITIES.includes(severity)) {
      return res.status(400).json({ error: `Invalid severity filter. Must be one of: ${VALID_SEVERITIES.join(', ')}` });
    }
    result = result.filter(a => a.severity === severity);
  }

  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Invalid status filter. Must be one of: ${VALID_STATUSES.join(', ')}` });
    }
    result = result.filter(a => a.status === status);
  }

  if (q && q.trim() !== '') {
    const query = q.toLowerCase().trim();
    result = result.filter(a =>
      a.title.toLowerCase().includes(query) ||
      a.description.toLowerCase().includes(query) ||
      a.location.toLowerCase().includes(query)
    );
  }

  res.json(result);
});

// GET /api/alerts/:id — get single alert
router.get('/:id', (req, res) => {
  const alert = alerts.find(a => a.id === req.params.id);
  if (!alert) return res.status(404).json({ error: `Alert with id "${req.params.id}" not found` });
  res.json(alert);
});

// POST /api/alerts — create new alert
router.post('/', (req, res) => {
  const errors = validateAlert(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const { title, description, type, severity, location } = req.body;

  const newAlert = {
    id: 'a' + Date.now(),
    title: title.trim(),
    description: description.trim(),
    type,
    severity,
    location: location.trim(),
    date: new Date().toISOString().split('T')[0],
    status: 'open'
  };

  alerts.unshift(newAlert); // add to front so it shows first
  res.status(201).json(newAlert);
});

// PATCH /api/alerts/:id — update status (open/resolved)
router.patch('/:id', (req, res) => {
  const index = alerts.findIndex(a => a.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: `Alert with id "${req.params.id}" not found` });

  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  alerts[index] = { ...alerts[index], status };
  res.json(alerts[index]);
});

// DELETE /api/alerts/:id — delete an alert
router.delete('/:id', (req, res) => {
  const index = alerts.findIndex(a => a.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: `Alert with id "${req.params.id}" not found` });

  alerts.splice(index, 1);
  res.json({ message: 'Alert deleted successfully' });
});

module.exports = router;