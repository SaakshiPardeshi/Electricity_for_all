# Design System - "Electricity for All" (Google Stitch spec)

This file defines the visual language, design tokens, and components for the **Electricity_for_all** portal.

---

## 1. Color Tokens

Our color scheme relies on a premium, deep dark dashboard baseline representing space/night, contrasted with high-vibrancy light emitters (neon lights) representing energy, currents, and service levels.

| Category | Token Name | Hex Code | Visual Application |
|---|---|---|---|
| **Background** | `grid-dark` | `#030712` | Main viewport backgrounds |
| **Surface** | `grid-card` | `#0b0f19` | Content card panels & sidebars |
| **Stitch Lines**| `grid-border`| `#1e293b` | Borders, structural connectors |
| **Grid Power** | `energy-cyan` | `#06b6d4` | Default brand, normal grid, active states |
| **Glow Emitting**| `energy-glow` | `#22d3ee` | Text neon shadows, indicator pulses |
| **SLA/Alerts** | `energy-orange` | `#f97316` | Active technicians, dispatch timers |
| **Pending** | `energy-amber` | `#fbbf24` | Unpaid bills, warning alerts, scheduled maintenance |
| **Safe/Paid** | `energy-emerald`| `#10b981` | Completed bills, restored outages, online lines |
| **Danger** | `energy-rose` | `#f43f5e` | Active outages, emergency hazards (fallen wire) |

---

## 2. Typography

We use Google Fonts imports inside our global styles:
- **Primary Brand / Headings / Interface**: **Outfit** (Weights: 300, 400, 500, 600, 700) - For clean, tech-forward, friendly rendering.
- **Console / Status Metrics / Tables / Codes**: **JetBrains Mono** - Emphasizes telemetry precision and automated synchronization logs.

---

## 3. UI Guidelines & Glassmorphism

To present an ultra-elegant, timeless layout, apply these CSS declarations:

### A. Glassmorphic Card
```css
background: rgba(11, 15, 25, 0.75);
backdrop-filter: blur(16px);
border: 1px solid rgba(30, 41, 59, 0.6);
border-radius: 1rem;
box-shadow: 0 4px 30px rgba(0, 0, 0, 0.4);
```

### B. Energy Glowing Indicators (Pulse Animation)
We apply pulse shadows to indicate telemetry activity:
- `.indicator-active` -> cyan glow shadow + pulse.
- `.indicator-critical` -> rose glow shadow + urgent pulse.
- `.indicator-dispatched` -> orange glow shadow.

### C. Interactions & Micro-animations
- **Hover Transitions**: `transition-all duration-300 ease-in-out`
- **Hover Scale**: Card containers scale by `scale-[1.015]` on hover with border illumination.
- **Button Glows**: Active buttons expand borders and cast a soft energy aura.
