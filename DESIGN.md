# Design Documentation — Community Guardian

## Problem Statement

Individuals and community groups struggle to stay informed about local safety threats without
being overwhelmed by noise, misinformation, or anxiety-inducing content. Information is scattered
across social media, news sites, and neighborhood apps — with no unified, calm signal.

## Solution

Community Guardian is a lightweight alert platform that:

1. Lets anyone report a local safety alert (digital threat, physical hazard, scam)
2. Organizes and filters those alerts by type, severity, and status
3. Uses AI to produce a calm, actionable daily digest — filtering noise and surfacing only what matters

## Tech Stack

| Layer       | Technology                                  | Why                                                           |
| ----------- | ------------------------------------------- | ------------------------------------------------------------- |
| Backend     | Node.js + Express                           | Fast setup, excellent JSON API support, large ecosystem       |
| Frontend    | React + Vite                                | Component-based UI, fast dev server with HMR                  |
| AI          | Anthropic Claude (claude-sonnet-4-20250514) | Strong JSON instruction-following, nuanced summarization      |
| HTTP client | Axios                                       | Clean promise-based API calls from frontend                   |
| Testing     | Jest + Supertest                            | Lightweight, integrates with Express apps without extra setup |
| Data        | In-memory array seeded from JSON            | Keeps scope tight — no DB setup required for a prototype      |

## Architecture

```
Browser (React/Vite :3000)
    │
    │  HTTP via Vite proxy
    ▼
Express Server (:5000)
    ├── GET  /api/alerts          — list with filters
    ├── POST /api/alerts          — create alert (+ validation)
    ├── PATCH /api/alerts/:id     — update status
    ├── DELETE /api/alerts/:id    — delete
    └── POST /api/alerts/digest   ─→ aiService.getAIDigest()
                                         │ success → return AI JSON
                                         │ failure → aiService.getFallbackDigest()
                                         └──────────────────────────────────────
```

## AI Integration Details

**Where AI is used:** POST /api/alerts/digest
**Model:** claude-sonnet-4-20250514
**Prompt strategy:** Structured output — model is instructed to return ONLY a raw JSON object with a specific schema. No markdown, no preamble.
**Response validation:** The returned JSON is parsed and schema-validated in code. If any field is missing or malformed, the error is caught and fallback activates.

## Fallback Strategy

The fallback is a pure JavaScript function — no external calls, no API key needed:

1. Iterates alerts and groups by type + severity
2. Uses a keyword array map to detect alert categories
3. Builds a checklist based on which types are present
4. Returns the identical JSON shape as the AI response

The frontend shows a clear badge: "Rule-based fallback (AI unavailable)" so users understand the source.

## Responsible AI Considerations

- **No real data:** Only synthetic, fictional alert data is included. No real names, addresses, or personal information.
- **Transparent sourcing:** Every digest response includes a `source` field (`"ai"` or `"fallback"`) displayed in the UI.
- **AI is advisory, not authoritative:** The digest is labeled as an analysis aid. Users are directed to contact local authorities for real emergencies.
- **Fallback for all AI failures:** Network errors, API timeouts, malformed responses, and missing API keys all gracefully fall back to rule-based logic.
- **No scraping:** All data is synthetic and bundled in the repo.
- **No PII storage:** The system stores only alert content and metadata — no user accounts, locations, or identifying information.
- **Prompt injection awareness:** Alert descriptions are inserted into the AI prompt but sanitized (trimmed, no special formatting). The model is instructed to respond only in JSON format, reducing prompt injection risk.

## Evaluation Criteria Mapping

| Criterion             | How this submission addresses it                                                                           |
| --------------------- | ---------------------------------------------------------------------------------------------------------- |
| Problem Understanding | Targets noise reduction, anxiety reduction, and actionable output — exactly the scenario's success metrics |
| Technical Rigor       | Full CRUD, input validation with detailed errors, edge case handling, 5 tests                              |
| Creativity            | AI digest with calm framing, fallback transparency badge, severity-based alert coloring                    |
| Prototype Quality     | Both servers run independently, proxy configured, all flows tested                                         |
| Responsible AI        | Fallback, transparency badge, no real data, advisory framing, schema validation                            |
