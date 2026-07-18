# Network Monitor

A self-hosted network security monitoring tool. Captures live traffic on a local machine using Suricata (IDS), parses and stores DNS activity and security alerts, and displays them in a live, searchable dashboard.

Built to learn networking, intrusion detection, and full-stack development by working with real traffic instead of a tutorial dataset.

## What it does

- Captures live network traffic via [Suricata](https://suricata.io/) on a chosen network interface
- Parses Suricata's `eve.json` log in real time (tailing the file as it grows)
- Deduplicates DNS request/response pairs into single, merged records
- Detects and stores security alerts
- Tracks known devices and flags newly-seen source IPs
- Serves data via a REST API (NestJS + TypeORM + SQLite)
- Displays it in a live-refreshing, searchable/filterable React dashboard

## Architecture
- **`network-monitor-api`** — NestJS backend. Tails Suricata's log file, parses DNS and alert events, stores them in SQLite via TypeORM, exposes a `GET /events` endpoint.
- **`network-monitor-ui`** — React (Vite) frontend. Polls the API every 5 seconds, displays events in a searchable/filterable table with new-device highlighting.

## Setup

### Prerequisites

- Ubuntu (or another Linux distro) — Suricata needs a real network interface to monitor
- Node.js and npm
- Suricata installed and configured to watch your network interface, logging to `/var/log/suricata/eve.json`

### Backend

```bash
cd network-monitor-api
npm install
npm run start:dev
```

Runs on `http://localhost:3000`. On startup, it begins tailing `/var/log/suricata/eve.json` and populating `network-monitor.sqlite`.

### Frontend

```bash
cd network-monitor-ui
npm install
npm run dev
```

Runs on `http://localhost:5173`. Update the API URL in `src/App.jsx` if your backend isn't on `localhost:3000`.

## What I learned building this

- How DNS resolution actually works at the packet level (request/response pairs, record types like A/AAAA/HTTPS)
- Real-time file tailing and stream processing in Node.js
- Structuring a NestJS app with modules, services, controllers, and TypeORM entities
- The difference between monitoring your own device's traffic vs. a whole network (WiFi client visibility limitations)
- Basic intrusion detection concepts using Suricata's ruleset

## Known limitations

- Only sees traffic passing through the host machine's own network interface — not other devices on the same WiFi (would require running on the router itself, or a device in bridge/monitor mode)
- SQLite and local-only — not set up for multi-user or production deployment yet
- Dev servers only — not production-hardened (CORS wide open, no auth on the API)

## Possible next steps

- Deploy the backend/frontend so it's accessible beyond localhost
- Add authentication to the API
- Expand alerting with custom Suricata rules
- Named device labels instead of just raw IPs