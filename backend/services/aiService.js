const Anthropic = require('@anthropic-ai/sdk');

// ─── Fallback: keyword-based categorization ─────────────────────────────────
// This runs when the AI is unavailable or returns an invalid response.
// No external calls, no API key needed.

const KEYWORD_MAP = {
  digital: [
    'phishing', 'malware', 'hack', 'breach', 'ransomware', 'password',
    'suspicious link', 'qr code', 'wifi', 'hotspot', 'popup', 'scammer email',
    'smishing', 'data leak', 'credentials', 'account takeover', 'spyware'
  ],
  physical: [
    'fire', 'flood', 'gas', 'accident', 'theft', 'vandalism', 'assault',
    'break-in', 'burglary', 'suspicious person', 'construction', 'power outage',
    'traffic', 'flooding', 'debris', 'explosion', 'drone'
  ],
  scam: [
    'robocall', 'lottery', 'prize', 'impersonation', 'fake charity',
    'gift card', 'processing fee', 'irs', 'tech support', 'urgent payment',
    'you have won', 'claim your reward', 'overdue', 'package delivery'
  ]
};

// Returns a type string based on keywords found in text
function categorizeByKeyword(text) {
  const lower = text.toLowerCase();
  for (const [type, keywords] of Object.entries(KEYWORD_MAP)) {
    if (keywords.some(kw => lower.includes(kw))) return type;
  }
  return 'other';
}

// Rule-based digest — same JSON shape as AI response
function getFallbackDigest(alerts) {
  const bySeverity = { high: 0, medium: 0, low: 0 };
  const byType = {};

  alerts.forEach(a => {
    bySeverity[a.severity] = (bySeverity[a.severity] || 0) + 1;

    // Auto-categorize alerts that are typed 'other'
    const effectiveType = a.type === 'other'
      ? categorizeByKeyword(a.title + ' ' + a.description)
      : a.type;
    byType[effectiveType] = (byType[effectiveType] || 0) + 1;
  });

  // Build context-specific action checklist
  const checklist = [];
  if (byType.digital > 0) {
    checklist.push('Do not click links in unexpected emails or texts — verify sender identity first');
    checklist.push('Change passwords for any accounts you accessed on public networks recently');
  }
  if (byType.scam > 0) {
    checklist.push('Never share personal or financial information with unsolicited callers or popups');
  }
  if (byType.physical > 0) {
    checklist.push('Stay aware of your surroundings and report suspicious activity to non-emergency police');
  }
  if (checklist.length === 0) {
    checklist.push('Stay informed and report any unusual activity through this platform or local authorities');
  }

  // Overall severity based on alert counts
  let overall_severity;
  if (bySeverity.high >= 3) overall_severity = 'high';
  else if (bySeverity.high >= 1 || bySeverity.medium >= 3) overall_severity = 'moderate';
  else overall_severity = 'low';

  // Top high-severity incidents
  const keyIncidents = alerts
    .filter(a => a.severity === 'high')
    .map(a => a.title)
    .slice(0, 3);

  // Noise = low-severity repetitive alerts
  const noiseFiltered = alerts.filter(a => a.severity === 'low').length;

  const dominantType = Object.entries(byType).sort((a, b) => b[1] - a[1])[0]?.[0] || 'general';
  const summary = `${alerts.length} active alerts detected in your area, primarily ${dominantType} in nature. ` +
    `${bySeverity.high > 0 ? bySeverity.high + ' high-severity alert(s) require prompt attention.' : 'No high-severity alerts at this time.'}`;

  return { noise_filtered: noiseFiltered, key_incidents: keyIncidents, action_checklist: checklist, overall_severity, summary };
}

// ─── AI-powered digest using Claude ─────────────────────────────────────────

async function getAIDigest(alerts) {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY not configured — cannot call AI');
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const alertsSummary = alerts
    .map(a => `[${a.severity.toUpperCase()}][${a.type}] ${a.title}: ${a.description} (${a.location})`)
    .join('\n');

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{
      role: 'user',
      content: `You are a calm, community safety analyst. Your job is to help residents feel informed and empowered — not anxious. Analyze these open safety alerts and produce a digest.

IMPORTANT: Respond ONLY with a valid JSON object. No explanation, no markdown, no code fences. Just the raw JSON.

JSON structure:
{
  "noise_filtered": <integer — how many alerts are low-priority noise>,
  "key_incidents": [<array of up to 3 strings — most important incident titles>],
  "action_checklist": [<array of 2-4 strings — specific, calm, actionable steps residents should take today>],
  "overall_severity": "<exactly one of: low | moderate | high>",
  "summary": "<exactly 2 sentences — calm, factual summary of the current situation>"
}

Active alerts to analyze:
${alertsSummary}`
    }]
  });

  const rawText = response.content[0].text.trim();
  // Strip accidental markdown code fences in case model adds them
  const clean = rawText.replace(/^```(json)?/i, '').replace(/```$/, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(clean);
  } catch (parseErr) {
    throw new Error(`AI returned invalid JSON: ${rawText.slice(0, 200)}`);
  }

  // Validate the shape before trusting it
  if (
    typeof parsed.noise_filtered !== 'number' ||
    !Array.isArray(parsed.key_incidents) ||
    !Array.isArray(parsed.action_checklist) ||
    !['low', 'moderate', 'high'].includes(parsed.overall_severity) ||
    typeof parsed.summary !== 'string'
  ) {
    throw new Error('AI returned JSON with unexpected structure — falling back');
  }

  return parsed;
}

module.exports = { getAIDigest, getFallbackDigest, categorizeByKeyword };