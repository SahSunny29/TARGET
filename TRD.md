    # Technical Requirements Document (TRD) - Local MVP Version (Native)

**Project:** Next-Generation Municipal Waste Management & Fleet Optimization System (MVP Demonstration)
**Objective:** A localized, zero-cost Minimum Viable Product (MVP) to demonstrate the core workflows of Zero-IoT crowdsourced telemetry, volumetric AI estimation, dynamic routing, and interactive geospatial dashboards natively on a local machine without containerization.

## 1. Executive Summary & Local Demonstration Strategy

This document outlines the technical requirements for a proof-of-concept MVP. To ensure zero operational costs, ease of demonstration, and maximum simplicity for current development, the system is designed to run entirely natively on a single developer machine (localhost) or a local area network (LAN). It leverages free tiers of necessary external APIs, open-source tools, and native background services, completely bypassing Docker or container overhead.

## 2. Local Architecture & Infrastructure Stack

The infrastructure is simplified to run directly on the host operating system without any virtualized containers.

* **Environment:** Localhost (Windows, macOS, or Linux).

* **Execution Approach:** Native local installations.
  * Node.js and Python run directly via terminal/command prompt.
  * Databases run as native background services or native applications on the OS.

* **Networking:** Local port mapping (e.g., Backend on `localhost:3000`, DB on `localhost:5432`, Frontend on `localhost:5173`). For mobile app testing, services will be exposed over the local Wi-Fi network via the host machine's local IP address (e.g., `192.168.1.X`).

## 3. Core Technology Stack (Free & Open Source)

### 3.1. Frontend: Admin Dashboard (Web)

*Focus: High interactivity and geospatial mapping using free-tier tools.*

* **Core Framework:** Vite + React.js (Lighter and faster for local dev).
* **State Management:** Zustand and React Query.
* **Styling & UI:** Tailwind CSS.
* **Animations & Interactions:** Framer Motion (Free open-source library).
* **Data Visualization & Analytics Charts:** Chart.js with `react-chartjs-2` for responsive, interactive civic telemetry and attendance graphs.
* **Geospatial & Map Integrations:**
  * **Mapbox GL JS / Deck.gl:** Using Mapbox's generous free tier (up to 50,000 loads/month) for real-time truck tracking and data visualization.

### 3.2. Frontend: Field Apps (Sanitation Workers & Truck Drivers)

*Focus: Rapid local testing and demonstration.*

* **Framework:** React Native using **Expo Go**. This allows immediate testing on physical devices by scanning a QR code over the local Wi-Fi, without needing Apple Developer accounts or complex Android Studio builds.
* **Maps (Drivers):** React Native Maps (using default Apple/Google maps) or Mapbox RN SDK (free tier).
* **Camera Integration:** Expo Camera (free, built-in) to capture and compress images locally.

### 3.3. Frontend: Citizen Web Portal (Crowdsourced Monitoring)

*Focus: Simulating the browser experience.*

* **Architecture:** Simple React web app accessible via mobile browser on the local network (e.g., `http://192.168.1.x:5174`).
* **Capabilities:** HTML5 Form with standard `<input type="file" accept="image/*" capture="environment">` for photo uploads.

### 3.4. Backend Microservices (Locally Hosted)

*Focus: Core logic execution without cloud distribution.*

* **Core API Service (Node.js / Express.js):** A single monolithic or locally split microservice handling auth, state logging, and routing citizen requests. Runs directly on the host machine via `nodemon` or `node`.
* **AI & Compute Service (Python / FastAPI):** Runs directly via a local Python virtual environment (`venv`). Handles image processing and basic routing logic. Communicates with the Node.js backend via local REST API calls.

### 3.5. Database & Storage Layer (Native)

* **Primary Relational & Geospatial DB:** PostgreSQL with the **PostGIS** extension installed natively on the host machine (e.g., via standard Windows/macOS installer or apt/brew).
* **In-Memory Cache (Optional for MVP):** Redis installed natively (or using Memurai for Windows) if WebSocket state for live truck movement is required. Alternatively, simple in-memory variables in Node.js can simulate this for the MVP.
* **Object Storage (Images):** **Local File System**. All uploaded images will be saved directly to a designated folder (e.g., `./uploads`) within the Node.js server directory, mapped to static public URLs for frontend rendering.

### 3.6. AI Waste Estimation & Image Scanning Stack

*Focus: Native, zero-cost local execution for the optical AI pipeline without heavy GPU overhead.*

* **Pre-Processing & Vision API:** OpenCV (`cv2`) in Python. Used for resizing, background subtraction, and converting standard RGB payloads into tensor blobs for the neural network.
* **Inference Runtime:** ONNX Runtime. Exporting the segmentation model to the ONNX format allows high-speed, localized inference natively on the host CPU, bypassing complex PyTorch/CUDA environmental setups.
* **Model Architecture:** YOLOv8-seg or U-Net for semantic segmentation, allowing the system to perform pixel-by-pixel categorization to isolate waste volumes from the background environment.
* **Volumetric Calculation:** A custom Python heuristic algorithm utilizing OpenCV contour mapping to calculate estimated mass based on the pixel density of the segmented waste mask.

## 4. Feature-By-Feature MVP Implementation

### 4.1. Smart Worker Onboarding & Dynamic Assignment

* **MVP Flow:** Worker scans a static QR code displayed on the computer screen. Node backend authenticates and returns a hardcoded or simple locally-generated GeoJSON zone from the native PostGIS database.

### 4.2. Source-Level Tracking & State Logging

* **MVP Flow:** Mobile app (via Expo) scans a printed QR code (acting as a household). Worker taps "Collect." The payload syncs directly to the local Node server over Wi-Fi, updating the local PostgreSQL DB.

### 4.3. Volumetric AI Waste Estimation

* **MVP Flow:** Image uploaded from the phone is saved to the local `./uploads` directory. Node triggers the local Python FastAPI service via a direct HTTP POST request. Python runs a pre-trained lightweight model (e.g., YOLOv8-seg via ONNX Runtime) locally (using the host machine's CPU) to perform semantic segmentation and returns a calculated volume/mass estimate based on pixel density.

### 4.4. Verified Dumping (Geofenced Proof-of-Work)

* **MVP Flow:** Uses the device's location to check against a mock depot polygon in the local PostGIS DB. (Note: GPS spoofing detection is bypassed for local demo purposes).

### 4.5. Dynamic Fleet Optimization

* **MVP Flow:** Instead of a complex, expensive enterprise solver, the Python backend uses the open-source **OR-Tools** library running locally to calculate a basic route based on full bins, plotting direct coordinate lines or utilizing a free-tier routing API (like OpenRouteService) for street graphs.

## 5. What the MVP Does *NOT* Include (Deferred to Enterprise Phase)

To ensure this remains a fast, free, locally runnable prototype, the following features have been explicitly excluded:

* **Containerization (Docker):** No Docker Engine, Docker Compose, or containerized databases. Everything is run natively to reduce setup complexity during early prototyping.
* **Cloud Infrastructure & Orchestration:** No AWS, GCP, Kubernetes (EKS/GKE), or Terraform.
* **High Availability & Auto-Scaling:** The MVP does not auto-scale or guarantee uptime. It relies on local server restarts if it crashes.
* **Message Brokers (Kafka/RabbitMQ):** Replaced by simple, direct HTTP REST calls between the Node.js and Python services. Asynchronous queuing is simulated with simple local background promises.
* **Advanced Security & WAF:** No Cloudflare, API Gateways (Kong), rate-limiting, DDoS protection, or SSL/TLS certificates. The system operates on unencrypted `http://localhost`.
* **CI/CD Pipelines:** No GitHub Actions or automated deployment pipelines. Code is run directly from the local repository.
* **Offline-First App Syncing:** While WatermelonDB is the ultimate goal, the MVP assumes a stable local Wi-Fi connection for simplicity and relies on standard React Native state.

## 6. Local System Requirements

To run this native MVP demonstration successfully, the demonstrator's machine should meet the following minimum specs:

* **OS:** Windows 10/11, macOS, or Linux.
* **Software:** Node.js (v18+), Python (v3.10+), PostgreSQL (with PostGIS extension installed).
* **RAM:** 8GB - 16GB (sufficient to run the DBs, Node server, Python AI service, and Vite dev server simultaneously).
* **Network:** Both the host machine and mobile testing devices must be connected to the exact same local Wi-Fi network (no VPNs blocking local traffic).
* **Free Accounts Required:** A free Mapbox account (for a public access token) and an Expo account (for the Expo Go mobile app).