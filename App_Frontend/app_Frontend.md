# Mobile App Frontend Documentation (`App_Frontend`)

**Project Name:** T.A.R.G.E.T Mobile (Tag Automated Routing and Garbage Efficiency Tech)  
**Target User Persona:** Sanitation Workers (Micro-Collectors) & Field Loaders  
**Tech Stack:** React Native (Expo Go / SDK 52), TypeScript, React Navigation Native Stack, Zustand, Expo Camera, React Native SVG  
**Design Reference:** Google Stitch Project *"Design System UI Toolkit"* (Academic Prestige Civic Theme)  

---

## 1. Executive Architecture & Scalability Overview

The T.A.R.G.E.T Mobile frontend is architected as an offline-resilient, hardware-light field operations client for municipal waste micro-collection. Built to scale from a single pilot ward to thousands of wards across a metropolitan area, the architecture establishes:
- **Hierarchical Geo-Spatial Data Structure:** `Division -> Ward -> Sector Mesh -> Cluster Path -> Household Nodes`.
- **Atomic Proof-of-Work Telemetry:** Every household collection binds an ISO-8601 atomic timestamp, GPS coordinates (geofenced to ±1.8m accuracy), segregated waste state, and photographic visual evidence.
- **Offline Sync Queue (FIFO):** In cellular dead zones, state mutations and image proofs are queued locally in the Zustand municipal store with cryptographic status (`QUEUED` -> `SYNCED`).
- **Dynamic Quota Math:** Client-side quota evaluation engine recalculating coverage percentage, verified houses, collected homes, absent gates, and remaining targets in $O(1)$ time.

---

## 2. Directory & Component Architecture

```
App_Frontend/
├── App.tsx                     # Top-level application shell with SafeAreaProvider & NavigationContainer
├── app.json                    # Expo manifest (Camera permissions, orientation, bundle config)
├── package.json                # React Native & Expo SDK 52 dependencies
├── tsconfig.json               # TypeScript path alias and compiler settings
├── index.js                    # Entry point registering root component
└── src/
    ├── constants/
    │   ├── theme.ts            # Stitch color tokens, typography scales, shadows & elevations
    │   └── assets.ts           # Government emblems, T.A.R.G.E.T brand marks, mission logos
    ├── types/
    │   └── index.ts            # Strict domain types (HouseholdNode, WorkerProfile, WardStats, etc.)
    ├── store/
    │   └── useMunicipalStore.ts# Municipal state machine with offline queue & real-time quota engine
    ├── components/
    │   ├── CivicHeader.tsx     # Reusable top masthead (Floating and Civic Teal variants)
    │   ├── CivicDockNav.tsx    # Universal persistent bottom dock with animated squircle Scan QR
    │   ├── AmbientBackdrop.tsx # Cinematic urban telemetry backdrop, SVG mesh & rotating radar sweep
    │   └── TacticalMap.tsx     # Simulated vector GIS cluster path with connected waypoint nodes
    ├── screens/
    │   ├── Login1Screen.tsx    # Initial landing screen with seamless card-rise layout animation
    │   ├── Login2Screen.tsx    # Dedicated authentication screen with permit & PIN validation
    │   ├── HomeScreen.tsx      # Municipal dashboard (Quota card, GIS HUD, History, Heatmap)
    │   ├── QRScannerScreen.tsx # High-contrast camera viewfinder with HUD reticle & sweeping laser
    │   ├── HouseScreen.tsx     # Household 18 verification dossier with binary state logging triggers
    │   └── CamScreen.tsx       # Final visual proof-of-work camera interface with shutter & bags stepper
    └── navigation/
        └── RootNavigator.tsx   # Native stack navigator connecting all 6 municipal routes
```

---

## 3. UI Components & Screen Specifications

### 3.1. `CivicHeader` (`src/components/CivicHeader.tsx`)
- **Purpose:** Official government authority masthead present across all field screens.
- **Variants:**
  - `floating`: Used on `Login1` and `Login2`. Features translucent white pills (`bg-white/95`) floating over the dark atmospheric mesh:
    - Left: State Emblem of India (`Satyameva Jayate`).
    - Right: Adjacent Swachh Bharat Mission and Azadi Ka Amrit Mahotsav logos.
  - `civicTeal`: Used on `Home`, `QRScanner`, `House`, and `Cam`. Full-width Academic Teal banner (`#004D43` to `#006B5E`) with crisp white rounded pills for the Emblem, central primary T.A.R.G.E.T logo, and national program marks.

### 3.2. `CivicDockNav` (`src/components/CivicDockNav.tsx`)
- **Purpose:** Universal bottom navigation dock providing one-tap access to primary operational routes.
- **Visual Design:** Translucent backdrop (`rgba(255, 255, 255, 0.96)`) with subtle sand border (`#DFC0B4`), elevated to 64px height.
- **Interactive Elements:**
  - **Home Tab:** Home icon (`material-icons/home`) in Terracotta Deep (`#A03C00`) when active.
  - **Elevated Squircle "Scan QR":** Centered squircle floating -16px above the dock, featuring continuous 1.8s vertical laser sweep animation (`Animated.timing`) and 1.2s breathing scale halo (`scale: [1, 1.05, 1]`). Tapping navigates directly to `QRScanner`.
  - **Navigate Tab:** Navigation arrow icon (`material-community/navigation`) with teal active state.

### 3.3. `AmbientBackdrop` (`src/components/AmbientBackdrop.tsx`)
- **Purpose:** Cinematic atmospheric backdrop deployed on the authentication portal.
- **Visual Design:** Deep urban teal-charcoal gradient (`#021A16`), radial illumination cones (`#006B5E/28` and `#A03C00/16`), SVG coordinate grid pattern (`36px x 36px` with `#9CEFDE` node dots), concentric breathing pulse rings, and continuous 8.0s 360° radar sweep beam.

### 3.4. `TacticalMap` (`src/components/TacticalMap.tsx`)
- **Purpose:** In-dashboard GIS route HUD visualizing the day's optimized cluster path.
- **Visual Design:** SVG coordinate canvas (`#E4ECE8`) with `#CAD5CE` grid pattern, completed trajectory in Academic Teal (`#006B5E`, stroke width 3.5), pending trajectory in Taupe (`#DEC0B5`, stroke width 5), waypoint nodes (Villa 14 -> Gate 42), centered "NAVIGATE ROUTE" CTA, and live ETA overlay (`ETA: 3 mins (240m)`).

---

## 4. Page Routes & Interaction Logic

| Route Name | Screen File | Initial? | Description & Transition Logic |
| :--- | :--- | :--- | :--- |
| `Login1` | `Login1Screen.tsx` | **Yes** | **Landing Portal:** Displays the T.A.R.G.E.T acronym explanation, initiative badge, and "CONTINUE TO MISSION" CTA. Pressing this CTA activates a spring layout animation (`Animated.spring`), smoothly translating the central brand logo upward while raising the bottom card from 340px to 510px, revealing the `Login2` authentication form. |
| `Login2` | `Login2Screen.tsx` | No | **Worker Authentication:** Accepts Work Permit ID (`U-PH-8842`) and Terminal PIN (`••••••••`). Tapping "Login & Begin Shift" triggers a loading spinner ("Authenticating Route Permit...") followed by a green success badge ("Shift Initiated") and navigates to `Home`. |
| `Home` | `HomeScreen.tsx` | No | **Municipal Command Dashboard:** Displays active worker telemetry (`Flkha Hingh`, `#SO-8842`), radical quota bar (47.7% verified, 18 collected, 3 absent, 23 pending), expandable collection history ledger, September 2026 attendance streak heatmap, and monthly pickups breakdown. Tapping either the **"COLLECT TRASH"** button or bottom dock **"Scan QR"** navigates to `QRScanner`. |
| `QRScanner` | `QRScannerScreen.tsx` | No | **Doorstep QR Scanner:** Viewfinder viewport featuring real `CameraView` with fallback HUD simulation, corner reticle brackets (`#00E5C8`), translucent QR silhouette, sweeping laser line, torch toggle, and "AI QR OPTICS LIVE" pinging badge. Auto-detects gate QR or triggers upon tap, transitioning directly to `House` dossier. Also provides manual ID fallback. |
| `House` | `HouseScreen.tsx` | No | **Household 18 Dossier:** Displays comprehensive verified specifications for House 18 (UID: `H32D23A`, Zone: `Thulluru`, Address, Centre Code `MS-04`, Avg Waste `3 kgs/day`, Compliance `95% Segregated`, Geofence ±1.8m accuracy). Provides binary action triggers: tapping **"COLLECT"** navigates to `Cam` in collection mode; tapping **"Mark Absent"** navigates to `Cam` in absent evidence mode. |
| `Cam` | `CamScreen.tsx` | No | **Visual Proof-of-Work:** Live camera capture viewport with reticle crosshairs, flash toggle, and tactile circular shutter button with haptic flash feedback. Includes interactive **"No. Of Bins / Bags"** stepper control (- / +) and full-width **"SUBMIT VERIFICATION"** CTA. On submit, commits encrypted geotag payload to the municipal store, recalculates ward quota metrics, and returns to `Home`. |

---

## 5. Municipal State Management Architecture (`zustand`)

Managed via `src/store/useMunicipalStore.ts`:

### 5.1. State Model
```typescript
interface MunicipalState {
  isAuthenticated: boolean;
  worker: WorkerProfile;
  telemetry: WardSectorTelemetry;
  attendanceStreak: DailyAttendanceDay[];
  households: HouseholdNode[];
  activeHouseholdId: string;
  collectionHistory: CollectionHistoryItem[];
  offlineQueue: OfflineProofPayload[];
  isTorchOn: boolean;
  isScanning: boolean;
  
  // Actions
  loginWorker: (userId: string, pin: string, remember: boolean) => Promise<boolean>;
  logoutWorker: () => void;
  toggleTorch: () => void;
  setActiveHousehold: (id: string) => void;
  submitCollectionProof: (
    householdId: string,
    action: 'COLLECT' | 'ABSENT',
    bags: number,
    photoUri?: string
  ) => Promise<boolean>;
}
```

### 5.2. Quota Recalculation Engine
When a worker submits proof for a household on the `Cam` screen:
1. Household status mutates from `PENDING` to `COLLECTED` or `ABSENT`.
2. `verifiedCount` is incremented by 1; `pendingCount` decreases by 1.
3. `coveragePercentage` is dynamically recomputed: $\frac{\text{verifiedCount}}{\text{totalHouses}} \times 100$.
4. New audit record is prepended to `collectionHistory` and `offlineQueue`.
5. `totalPickupsMonth` is incremented by 1.

---

## 6. Placeholders & Simulated Defaults

The following mock values are seeded for demonstration:
- **Active Worker Permit:** `U-PH-8842` (Name: *Flkha Hingh*, Code: *#SO-8842*, Role: *Active Ground Unit*).
- **Assigned Zone:** *Ward 28 - Thulluru*, *Sector 4 Municipal Cluster*, Division *Div-C*.
- **Target Household:** House No. 18 (UID: `H32D23A`, Reg: `#AMR-REG-98`, Address: *52/16 Type-C, Ainavoulu residency, Amaravati, AP*).
- **Assigned Quota:** 44 houses total (21 verified, 18 collected, 3 absent, 23 pending).
- **September 2026 Duty Streak:** 18 duty days present (Score: 85%), 3 absent, 7 off-duty. Active day: *25th September*.
- **Proof-of-Work ID:** `#EV-8842`, Geofence coordinate tag `(16.5162, 80.5186)` with `±1.8m accuracy`.

---

## 7. App-to-Backend Wiring Requirements

When backend APIs are implemented, replace the mock store with the following HTTP REST endpoints:

### 7.1. Worker Authentication
- **Endpoint:** `POST /api/auth/worker/login`
- **Headers:** `Content-Type: application/json`
- **Request Payload:**
  ```json
  {
    "permitNumber": "U-PH-8842",
    "pin": "123456",
    "deviceId": "DEVICE-UUID-SECURE",
    "rememberMe": true
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "token": "jwt_token_sample",
    "worker": {
      "id": "W-8842",
      "code": "#SO-8842",
      "name": "Flkha Hingh",
      "permitNumber": "U-PH-8842",
      "sector": "Sector 4",
      "ward": "Ward 28",
      "division": "Div-C",
      "dutyState": "Active Ground Unit",
      "assignedQuota": 44
    }
  }
  ```

### 7.2. Ward Quota & Attendance Telemetry
- **Endpoint:** `GET /api/municipal/wards/28/sectors/4/telemetry`
- **Headers:** `Authorization: Bearer <jwt_token>`
- **Response (`200 OK`):**
  ```json
  {
    "ward": "Ward 28",
    "sector": "Sector 4 Municipal Cluster",
    "totalHouses": 44,
    "verifiedCount": 21,
    "collectedCount": 18,
    "absentCount": 3,
    "pendingCount": 23,
    "coveragePercentage": 47.7,
    "monthlyAttendanceScore": 85,
    "totalPickupsMonth": 627,
    "pickupHistory": [
      { "dateLabel": "25th September (Today)", "count": 134, "isToday": true },
      { "dateLabel": "24th September", "count": 132 },
      { "dateLabel": "23rd September", "count": 121 }
    ]
  }
  ```

### 7.3. Household Node Lookup by QR Code
- **Endpoint:** `GET /api/municipal/households/qr/{qrCodeHash}`
- **Headers:** `Authorization: Bearer <jwt_token>`
- **Response (`200 OK`):**
  ```json
  {
    "id": "house-18",
    "uid": "H32D23A",
    "houseNumber": "House no. 18",
    "regNumber": "#AMR-REG-98",
    "residentName": "Flkha Hingh",
    "address": "52/16 Type-C, Ainavoulu residency, Amaravati, AP",
    "zone": "Thulluru",
    "centreName": "Mandadam-South",
    "centreCode": "MS-04",
    "avgWasteKg": 3.0,
    "complianceRate": 95,
    "coordinates": { "lat": 16.5162, "lng": 80.5186 },
    "geofenceAccuracyMeters": 1.8,
    "status": "PENDING"
  }
  ```

### 7.4. Submit Geotagged Proof-of-Work
- **Endpoint:** `POST /api/telemetry/collection-proof`
- **Headers:** `Content-Type: multipart/form-data`, `Authorization: Bearer <jwt_token>`
- **Form Data Fields:**
  - `householdUid`: `"H32D23A"`
  - `workerId`: `"W-8842"`
  - `action`: `"COLLECT"` | `"ABSENT"`
  - `bags`: `2`
  - `latitude`: `16.5162`
  - `longitude`: `80.5186`
  - `atomicTimestamp`: `"2026-09-25T08:24:12.482Z"`
  - `photo`: `binary_image_file` (JPEG)
- **Response (`201 Created`):**
  ```json
  {
    "proofId": "PROOF-EV-8842",
    "verified": true,
    "aiVolumeEstimateKg": 2.94,
    "segregationScore": 0.96,
    "recordedAt": "2026-09-25T08:24:13Z"
  }
  ```

### 7.5. Batch Offline Synchronization
- **Endpoint:** `POST /api/telemetry/offline-sync`
- **Headers:** `Content-Type: application/json`, `Authorization: Bearer <jwt_token>`
- **Request Payload:**
  ```json
  {
    "workerId": "W-8842",
    "syncPayloads": [
      {
        "id": "proof-1727160000000",
        "householdUid": "H32D23A",
        "action": "COLLECT",
        "bags": 2,
        "timestamp": "2026-09-25T08:24:12Z",
        "coordinates": { "lat": 16.5162, "lng": 80.5186 }
      }
    ]
  }
  ```
- **Response (`200 OK`):**
  ```json
  {
    "syncedCount": 1,
    "unprocessed": []
  }
  ```
