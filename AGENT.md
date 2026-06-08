# Agent Guidelines & System Contract - "Electricity_for_all"

This contract defines the codebase standards, constraints, and architecture for AI agents working in this repository.

---

## 1. Principles of Development

### A. Harness Engineering: Environment & Scaffolding
- Make all application states queryable and inspectable.
- Document components cleanly. Use mock timers and standard interval ticks to update states so that verification is reliable.
- Keep complexity in the frontend layer (KISS & YAGNI). Do not spin up backend databases unless requested.

### B. Clean Code: DRY & SOLID
- **Single Responsibility (SRP)**: Keep UI components modular. Separate Auth, Billing, Outage Map, Complaint Tracker, and Shopping Arena into their own components.
- **Don't Repeat Yourself (DRY)**: Centralize simulated state (e.g. updating a complaint status, updating billing status, ordering parts) in [AppContext.tsx](file:///d:/Electricity%20project/src/context/AppContext.tsx).

---

## 2. Directory Structure

```
d:\Electricity project\
├── DESIGN.md           # Stitch UI Tokens
├── CONTEXT7.md         # Schema Context & API models
├── AGENT.md            # Agent System Contract (This file)
├── index.html          # HTML Entry
├── tailwind.config.js  # Style properties
├── src/
│   ├── App.tsx         # Layout Shell
│   ├── index.css       # Style Definitions
│   ├── context/
│   │   └── AppContext.tsx # Central Simulation State
│   └── components/
│       ├── Auth.tsx        # OTP Gate
│       ├── Dashboard.tsx   # Local Grid Feed
│       ├── Billing.tsx     # UPI Pay & Invoice
│       ├── Outages.tsx     # Sector Outage map
│       ├── Complaints.tsx  # SLA ticket desk & emergency dispatcher
│       ├── Connections.tsx # Connection wizard & document OCR
│       ├── AIAgent.tsx     # Chatbot dialog panel
│       ├── Marketplace.tsx # 10m Delivery Arena
│       └── Operations.tsx  # Admin telemetries and logs
```

---

## 3. Operations & Validation Commands

- **Install Packages**: `npm install`
- **Start Dev Server**: `npm run dev`
- **Verify Build Output**: `npm run build`
- **Linter Check**: `npm run lint`
