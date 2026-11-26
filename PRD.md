# Product Requirements Document (PRD)
**Project Name:** Smart Municipal Waste Management System  
**Document Version:** 1.0  

## 1. Core Purpose and Vision
The core purpose of this platform is to revolutionize municipal waste collection by replacing expensive, damage-prone IoT hardware and rigid daily routing schedules with a **hardware-light, AI-driven software ecosystem**. The system relies on dynamic micro-zoning, visual proof-of-work telemetry, AI-based waste volume estimation, and state-triggered dynamic routing. By leveraging the existing smartphones of sanitation workers and citizens, the platform aims to eliminate operational inefficiencies, stop attendance and reporting fraud, and optimize heavy-fleet logistics based on real-time, ground-truth data.

## 2. Target Users (Personas)
The platform caters to four distinct user groups, each with specialized interfaces and workflows:

*   **Sanitation Workers (Micro-Collectors):** On-ground personnel operating pushcarts, tricycles, or mini-tippers. They are responsible for door-to-door household collection and rely on offline-first mobile applications with zero-friction logging.
*   **Heavy Fleet Drivers (Macro-Collectors):** Drivers of large compactor trucks who handle aggregate waste from community bins. They need distraction-free navigation and dynamic routing to full bins.
*   **Citizens (Crowdsourced Sensors):** General public users who act as a decentralized network of hardware-free sensors, reporting overflowing bins seamlessly via their device browsers without installing new applications.
*   **Municipal Supervisors & Admins:** Back-office personnel monitoring real-time dashboards, tracking fleet telemetry, processing exceptions, and assessing automated segregation league tables.

---

## 3. Key Features & Workflows

### 3.1. Smart Worker Onboarding & Dynamic Assignment
*   **Daily Rotating Authentication:** Workers clock in by scanning a dynamically generated, time-sensitive QR code displayed at the Processing Center.
*   **Algorithmic Micro-Zoning:** 
    *   Upon check-in, the system evaluates the daily available workforce and historical waste density.
    *   Workers are dynamically assigned a specific GeoJSON polygon (zone) rather than a fixed daily route, preventing route fatigue and balancing the workload.
*   **Active Tracking:** Scanning the depot QR code updates the worker's status to "Active" in the database and begins their session.

### 3.2. Source-Level Tracking & State Logging (Household Collection)
*   **UUID Static QR Integration:** Every household or collection node is fitted with a static QR code tied to a unique UUID.
*   **Binary State Logging:** 
    *   Workers scan the household QR and select a binary state: **"Collect"** (if trash is present) or **"Absent"** (if no trash or house is locked).
*   **Visual Proof-of-Work:** 
    *   Every "Collect" action requires a photograph of the waste.
    *   The app cryptographically binds the device's atomic clock timestamp and GPS coordinates to the image payload to prevent proxy scanning ("ghost scans").

### 3.3. AI Volumetric Waste Estimation
*   **Edge-to-Cloud AI Pipeline:** The photo taken by the worker during household collection is compressed and sent to a backend Inference Engine.
*   **Image Segmentation & Heuristics:** A Convolutional Neural Network (CNN) performs semantic segmentation to isolate the waste pile, calculating visual volume and applying density heuristics to estimate the actual mass/weight.
*   **Historical Profiling:** The estimated volume is appended to the specific household's historical waste profile, enabling accurate predictive load balancing for future assignments.

### 3.4. Verified Dumping & Micro-Cart Management
*   **Capacity Reached Trigger:** When a pushcart is full, the worker manually triggers a "Full Cart" state in the app and takes a verification photograph of the overflowing cart.
*   **Geofenced Validation:** 
    *   To complete the dumping process, the worker must return to the Processing Center.
    *   The application checks the device's coordinates against a strict backend geofence polygon (using PostGIS `ST_Contains()`).
    *   If verified, the cart state is reset, and the worker is cleared to take an empty cart back into their zone.

### 3.5. Zero-IoT Crowdsourced Bin Monitoring
*   **Hardware-less Telemetry:** Replaces expensive, corrosive ultrasonic bin sensors with static, URL-parameterized QR codes placed on community dumpsters.
*   **Frictionless Citizen PWA:** 
    *   Citizens scan the bin's QR code using their native smartphone camera.
    *   A Progressive Web App (PWA) opens in the browser—no app installation required.
    *   The citizen selects "Full" and uploads a photo of the overflowing bin (multipart form data with HTML5 Geolocation).
*   **Automated State Update:** The backend instantly flags the bin's database state to `requires_pickup = true`.
*   **Spam Prevention & Deduplication:** Backend spatial-temporal clustering deduplicates multiple reports of the same bin within a specific timeframe into a single actionable ticket.

### 3.6. Dynamic Fleet Optimization & Routing
*   **State-Triggered Dispatch:** Heavy fleet compactor trucks do not follow static daily loops. They are routed *exclusively* to bins where `requires_pickup = true`.
*   **CVRP Algorithm Integration:** 
    *   The backend executes a Capacitated Vehicle Routing Problem (CVRP) algorithm factoring in truck capacity.
    *   It interfaces with mapping APIs (OSRM / Google Distance Matrix) to generate an optimized TSP (Traveling Salesperson Problem) route.
*   **Turn-by-Turn Waypoints:** The optimized, unordered coordinates are structured into an ordered array of waypoints and served directly to the driver's navigation UI (Mapbox).
*   **Macro-Collection Verification:** Drivers take a photo of the empty bin after collection to clear the dispatch ticket, followed by geofenced verification when dumping the truck at the landfill/transfer hub.

### 3.7. Offline-First Resilience
*   **Local Caching:** The worker mobile app features a local caching database (SQLite/WatermelonDB).
*   **Asynchronous Sync:** In cellular dead zones, all QR scans, timestamps, and images are stored locally and automatically pushed to the API gateway the moment network connectivity is restored, ensuring zero data loss.

---

## 4. Technical Architecture Requirements
*   **Client Interfaces:** React Native (iOS/Android for Workers/Drivers), React.js/Next.js (Admin Dashboard), HTML5/PWA (Citizen Portal).
*   **API & Middleware:** AWS API Gateway / Kong (handling JWT validation, rate limiting, and multipart image parsing).
*   **Microservices (Backend):** Node.js/Express.js (high-concurrency I/O and state logging) and Python/FastAPI (AI inference and heavy routing logic).
*   **Database (Geospatial):** PostgreSQL extended with PostGIS for complex spatial queries and polygon geofencing.
*   **Caching & Tracking:** Redis (In-memory storage for live location websockets).
*   **Object Storage:** AWS S3 or Google Cloud Storage using Pre-signed URLs for direct client-to-cloud image uploads.

---

## 5. Out of Scope (What the MVP Does NOT Include)
To ensure the rapid deployment and stability of the core software logic, the following features and hardware integrations are explicitly **excluded** from the Minimum Viable Product (MVP):

*   **Physical IoT Hardware Integrations:** The MVP strictly utilizes software-based and crowdsourced visual telemetry. Physical ultrasonic sensors, time-of-flight (ToF) pole sensors, and mechanical load-cells integrated into vehicle hydraulics are excluded.
*   **RFID and UHF Readers:** Integrating Ultra-High Frequency (UHF) tags and hardware readers onto pushcarts and heavy vehicles is out of scope. The MVP relies entirely on static QR codes scanned via smartphone cameras.
*   **Transit-Mounted Edge-AI Dashcams:** Autonomous blackspot detection using transit-mounted cameras on buses or supervisor bikes will not be part of the initial launch.
*   **Native Mobile App for Citizens:** Citizens will interact strictly via the browser-based PWA. No native iOS or Android app will be published for the general public to prevent user-acquisition friction.
*   **Civic Utility Billing Offsets:** Direct API integration with municipal property tax and water billing systems for automated financial incentives is deferred to post-MVP phases.
*   **Static Heavy Truck Routes:** The system will outright reject legacy, hardcoded daily routing loops for large compactor trucks, strictly enforcing the new dynamic, state-triggered dispatch workflow.