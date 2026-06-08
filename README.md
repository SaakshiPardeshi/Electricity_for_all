# Electricity for All (Unified Smart Grid & Hyperlocal Marketplace)

A modern, state-of-the-art Single Page Application (SPA) designed to solve the common operational bottlenecks and customer inconveniences in electricity service platforms.

This repository implements a premium dark-themed customer portal and back-office desk built using **React, TypeScript, and Tailwind CSS v4**.

---

## 🚀 Resolving Core Problems (C1 - C12)

| Problem Code & Title | Implemented Solution in Portal |
|---|---|
| **C1. Login & OTP Failures** | Secure multi-channel OTP simulation with fallbacks (Email link, Authenticator 2FA TOTP, Security prefix questions). |
| **C2. Billing Delay updates** | Real-time UPI QR scan & credit card payment simulations that instantly update the bill status to **PAID** with confetti animations and dynamic text receipt downloads. |
| **C3. Outages lack of updates** | Hyperlocal SVG sector topology outage map updating color codes (Active outage, Scheduled maintenance, Stable grid) in real-time. |
| **C4. Incorrect Complaint tracking** | Step-by-step ticket timelines showing dispatch states (Acknowledged, Callback, Dispatched, Arrived, Resolved) tracking exact SLAs with live GPS coordinates. |
| **C5. Connection paperwork delays** | Fully digitized connection & load enhancement request wizards with simulated AI OCR document scanners. |
| **C6. Visit physical offices** | Consolidated all utilities (billing, disputes, outage subscriptions, solar applications, load requests) under a single sign-on dashboard. |
| **C7. Complicated mobile layout** | Ultra-elegant, responsive glassmorphic UI utilizing HSL tailored colors and Outfit fonts. |
| **C8. State-level vs Local data** | Local Indore service areas (Vijay Nagar, Palasia, Rajendra Nagar, etc.) context selection for localized alerts. |
| **C9. Support systems lack help** | Interactive conversational AI Service Agent with prompt chips, smart diagnostics, and safety overrides. |
| **C10. Out-of-sync field workers** | Dispatch console connecting crew assignments and hardware inventories. |
| **C11. Manual data entry errors** | Real-time event ticker tracking RFID hardware logs and status changes automatically. |
| **C12. Disjointed portals** | A single unified dashboard bridging consumer operations and operations control. |

---

## ⚡ Core Features

### 1. Interactive AI Electricity Service Agent
Mounts a responsive conversational assistant drawer in the bottom right corner (and as a full portal view).
- **Diagnostics**: Answering queries like *"Why is my electricity gone?"* or *"Where is my crew?"* by inspecting active outage states and technician location markers.
- **Critical Safety Override**: Detecting emergency keywords (e.g. *"fallen wire"*, *"sparking"*, *"fire"*) instantly marks priority as **CRITICAL**, initiates emergency warnings (recommending a 10m buffer zone), and triggers dispatch alarms.

### 2. Hyperlocal Electrical Shopping Arena (Marketplace)
Allows citizens and electricians to search and compare electrical components from nearby stores.
- **Stock Index**: Compares inventories from nearby Indore stores (e.g. *Apex Electricals*, *Metro Wires*).
- **10-Minute Delivery SLA**: Placing an order triggers a delivery agent routing map and a countdown timer.
- **Contractor Bulk Deals**: A wholesale toggle instantly applies a 10% discount on orders.

### 3. Operations Control Desk (RFID Auto-Sync)
Displays warehouse inventories, RFID status syncing, and field crews coordinates, removing the reliance on manual logs.

---

## 📐 Architecture & Principles

This codebase is designed according to **Harness Engineering (KISS & YAGNI)**, **Context7**, and **Understand Anything** paradigms:
- **KISS & YAGNI**: By building a high-fidelity frontend state loop with mock APIs in [AppContext.tsx](file:///d:/Electricity%20project/src/context/AppContext.tsx), we avoid expensive Node/PostgreSQL dependencies while maintaining 100% interactive fidelity.
- **Context7 (Legibility)**: Clean definitions of schemas and flow maps are recorded in [CONTEXT7.md](file:///d:/Electricity%20project/CONTEXT7.md).
- **Understand Anything (Visuals)**: Complete structural definitions are documented in [DESIGN.md](file:///d:/Electricity%20project/DESIGN.md) and [AGENT.md](file:///d:/Electricity%20project/AGENT.md).

```mermaid
graph TD
    A[index.html / Root] --> B[main.tsx Entry]
    B --> C[AppContext.tsx Provider]
    C --> D[App.tsx Layout Shell]
    D --> E[Auth Gateway]
    D --> F[Dashboard Feed]
    D --> G[Billing & Payments]
    D --> H[Live Outage SVG Map]
    D --> I[SLA Complaint & GPS Map]
    D --> J[Connections Drop Portal]
    D --> K[Shopping Arena E-Commerce]
    D --> L[Operations Desk]
    D --> M[Conversational AI Agent Drawer]
```

---

## 🛠️ How to run locally

1. **Clone the workspace and install components**:
   ```bash
   npm install
   ```
2. **Launch the local dev server**:
   ```bash
   npm run dev
   ```
   *The console will print the local URL (e.g., `http://localhost:5173`).*
3. **Build target bundle**:
   ```bash
   npm run build
   ```
