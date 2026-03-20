# Community Guardian 🛡️

**Scenario:** Community Safety & Digital Wellness  
**Candidate Name:** Richitha Reddy C  
**Estimated Time Spent:** 5.5 hours

## Quick Start

### Prerequisites

- Node.js v18+ (https://nodejs.org)
- An Anthropic API key (https://console.anthropic.com) — optional, fallback works without it

### Setup

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd community-guardian

# 2. Configure environment
cp .env.example .env
# Open .env and paste your ANTHROPIC_API_KEY

# 3. Install and start backend
cd backend
npm install
npm start

# 4. In a new terminal — install and start frontend
cd ../frontend
npm install
npm run dev

# 5. Open your browser
# http://localhost:3000
```

### Test Commands

```bash
cd backend
npm test
```

---

## AI Disclosure

**Did you use an AI assistant?** Yes — GitHub Copilot for autocomplete suggestions.

**How did you verify the suggestions?**  
All AI suggestions were tested manually by running the server and checking responses in the browser + Postman. Tests were written independently to verify behavior.

**One example of a suggestion I rejected:**  
Copilot suggested using a third-party library (`compromise`) for NLP-based keyword extraction in the fallback. I rejected this and wrote a simple keyword array map instead — keeping the fallback dependency-free and auditable.

---

## Tradeoffs & Prioritization

### What I cut to stay in the 4–6 hour window

- **User authentication** — no login/sessions. All data is shared in-memory.
- **Persistent storage** — alerts reset on server restart (in-memory only). A real app would use SQLite or PostgreSQL.
- **Real-time updates** — no WebSocket. Users must refresh filters to see new alerts from other users.
- **Geolocation filtering** — alerts have text locations, not coordinates. A map view was scoped out.

### What I would build next

1. **Database persistence** — Replace in-memory array with SQLite via better-sqlite3
2. **Real-time feed** — WebSocket (Socket.io) to push new alerts to all connected clients
3. **Geolocation map** — Leaflet.js map view with alerts pinned at coordinates
4. **Alert severity escalation** — AI detects if a pattern of alerts suggests an emerging threat
5. **Safe Circles** — Encrypted group messaging for trusted contacts during emergencies

### Known limitations

- Data resets when backend restarts (in-memory storage)
- AI prompt relies on Claude returning valid JSON — strict fallback handles parse failures
- No rate limiting on POST /api/alerts — could be spammed in production
- No authentication — any user can delete any alert

---

## Design Documentation

See [DESIGN.md](./DESIGN.md) for full architecture, tradeoffs, and responsible AI considerations.

## Video

[Link to YouTube/Vimeo demo — add before submission]
