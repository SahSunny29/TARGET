# Frontend Documentation

## UI Components & Screens
- **Login Screen (`src/pages/Login.tsx`)**: Replicates the "MRF Login Screen" (Stitch ID: `5834438233165167572`).
  - *Strict Viewport Locking:* Strictly locked to `fixed inset-0 w-screen h-screen max-h-screen overflow-hidden` with calibrated responsive padding (`p-4` to `p-8`), compact forms, and video background. Zero root-level overflow or scrolling permitted.
  - *Motion:* Includes Framer Motion staggered entrances, scanline sweeps, and continuous ambient button halo states.
- **Landing Screen (`src/pages/Landing.tsx`)**: Exact programmatic re-build (1:1 visual fidelity) of the "Monumental Telemetry HUD" (Stitch ID: `5038775902915550550`).
  - *Layout Translation:* Built from raw Stitch layout tokens (`w-[60vw]`, flex configurations) with clean section separation.
  - *Section Boundary Rectification:* Section 2 (Attendance & Logistics) sits cleanly above Section 3 with dedicated chart container bounds (`min-h-[190px] max-h-[320px]`), preventing underflow or collision at standard 100% display zoom.
  - *Scroll-Linked Sticky Navbar:* Automatically slides into view when the exclusive top navbar reaches 50% exit from the viewport (`rect.top + rect.height * 0.5 <= 0`).
  - *Continuous Ambient Motion:* "AUDIT CYCLE" and "Show Login QR" buttons feature infinite 2.8s dual-ring halo glow and breathing scale loops (`scale: [1, 1.018, 1]`).
  - *Map:* Exact static telemetry SVG map layout matching prototype specifications.
- **Attendance Chart (`src/components/AttendanceChart.tsx`)**:
  - Interactive line chart powered by **Chart.js** & **react-chartjs-2**.
  - Styled to the "Academic Prestige Civic" theme: Academic Teal (`#006B5E`) stroke with smooth vertical gradient fill, Terracotta active marker for Today (`#A03C00`), red dashed threshold line at 75 staff (`#BA1A1A`), and custom HTML-styled tooltip with threshold delta and capacity percentage.
- **Animated Counter (`src/components/AnimatedCounter.tsx`)**:
  - Viewport-triggered numerical counters for Section 5 (Center's Efficiency).
  - Follows exact Stitch cubic ease-out pacing (`1 - Math.pow(1 - progress, 3)`) over a 2000ms duration.

## Motion & Animation Logic
- **Global Scrollbar Eradication (`src/index.css`)**: App-wide scrollbar removal (`*::-webkit-scrollbar { display: none !important }`, `* { scrollbar-width: none !important }`) while preserving smooth native mousewheel, trackpad, and touch scrolling.
- **50% Navbar Scroll Trigger**: Dynamically calculates top header bounding client rect: `rect.top + (rect.height * 0.5) <= 0` to transition from exclusive header to the sticky universal HUD navbar.
- **Ambient Button Glows**: Keyframes `@keyframes halo-glow`, `@keyframes halo-teal`, and `.ambient-live-button` looping indefinitely without requiring user hover or focus.
- **Dynamic Counters**: Eased progress `1 - Math.pow(1 - progress, 3)` over 2000ms triggered via Framer Motion `whileInView` detection.

## Tech Stack
- **Framework**: React 19 + Vite (TypeScript)
- **Styling**: Tailwind CSS
- **Data Visualization / Charts**: Chart.js (`chart.js` v4.5.1) + `react-chartjs-2` (v5.3.1)
- **State Management**: Zustand (`useAppStore.ts`)
- **Maps**: Mapbox GL JS (`react-map-gl`)
- **Animations**: Framer Motion + Custom Keyframe CSS in `index.css`

## Wiring Payloads (Frontend-to-Backend)
_Note: Backend is not yet implemented. These are mock payloads that will be expected._

### 1. User Authentication (Login)
**Endpoint:** `POST /api/auth/login`
**Payload:**
```json
{
  "userId": "MRF-SUP-4821",
  "password": "securepassword123",
  "rememberMe": true
}
```

### 2. Fetch Map Hotspots (Pile Ups Radar)
**Endpoint:** `GET /api/telemetry/hotspots`
**Response:**
```json
{
  "hotspots": [
    {
      "id": "BIN-4819",
      "location": "Ward 12, Main Market",
      "status": "CRITICAL",
      "coordinates": { "lat": 28.61, "lng": 77.2 },
      "lastUpdated": "12m ago"
    }
  ]
}
```

## Placeholders
- **Mapbox Token**: Set as `pk.placeholder.token` in `Landing.tsx`. Needs to be replaced with a valid Mapbox GL JS API key.
- **Videos**: Linked to Mixkit public URLs in `Login.tsx`.
