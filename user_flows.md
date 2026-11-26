# System User Flows

This document outlines the step-by-step user journeys for the primary stakeholders in the waste management system, based on the specifications provided in the `overview.docx` architecture.

## 1. Sanitation Worker App Flow (Mobile App)
*This flow covers the micro-collection process for door-to-door sanitation workers.*

1. **Shift Initialization (Clock-in):**
   - The worker arrives at the designated Garbage Processing Center.
   - Opens the Worker Mobile App.
   - Scans the center's dynamic, daily-changing QR code.
   - The app authenticates the worker and logs their status as "Active" with a GPS timestamp.
2. **Zone Allocation:**
   - The system dynamically assigns a specific zone (GeoJSON polygon) to the worker based on current workforce and historical waste density.
   - The app displays a list of target households/sources for the day.
3. **Household Collection (Micro-Collection):**
   - The worker navigates to a designated household and scans its static QR code.
   - **If trash is present:** The worker selects "Collect" -> captures a photo of the waste pile (triggering backend AI volumetric estimation) -> the source is marked "Collected."
   - **If no trash is present:** The worker selects "Absent" -> the system logs the status and the worker moves to the next house.
4. **Cart Management & Verified Dumping:**
   - Once the handcart is full, the worker presses "Full Cart" in the app.
   - Takes a photo of the overflowing cart.
   - Returns to the Garbage Processing Center.
   - The app verifies the worker's presence inside the center's geofenced area.
   - The worker submits the digital cart state, physically dumps the trash, takes a new empty cart, and resumes the zone route.

## 2. Loader / Truck Driver App Flow (Mobile App)
*This flow covers the macro-collection process for heavy compactor or small electric tipper drivers.*

1. **Shift Initialization:**
   - The driver arrives at the depot/processing center.
   - Opens the Truck Driver Navigation App.
   - Scans the Center QR code to begin their shift.
2. **Dynamic Route Generation:**
   - Instead of a static route, the app queries the routing engine.
   - The app generates and displays an optimized TSP (Traveling Salesperson Problem) route targeting *only* community bins flagged as "requires pickup" via citizen reports or transit cameras.
3. **Bin Collection:**
   - The driver navigates to the first flagged waypoint using the in-app map (Mapbox/Google Maps).
   - Upon arriving at the community bin, the driver empties it into the truck.
   - The driver selects "Collect Garbage" in the app.
   - The driver takes a photo of the newly emptied bin for visual proof-of-work and verification.
4. **End of Route / Truck Tipping:**
   - Once the truck is full or all waypoints are cleared, the driver returns to the processing center or designated landfill.
   - The app verifies the location via geofencing.
   - The driver dumps the truck and logs the submission in the app, ending the cycle.

## 3. Manager / Supervisor Website Flow (Admin Dashboard)
*This flow covers the monitoring, dispatch, and exception handling for municipal managers and ward supervisors.*

1. **System Access:**
   - The manager logs into the Municipal Dashboard website (React.js/Next.js interface) using secure credentials.
2. **Live Fleet & Workforce Tracking:**
   - The manager views the live map interface.
   - Real-time location blips (powered by Redis websockets) show the current positions of active sanitation workers and loader trucks.
3. **Monitoring Daily Progress:**
   - The dashboard displays real-time metrics: active zones, total households collected vs. absent, total volume estimated by AI, and community bins pending collection.
   - The manager views the "Neighborhood Segregation League Tables" and worker micro-bounty scores.
4. **Exception Handling & Automated Workflows:**
   - If a street goes uncollected or a worker leaves their geofenced assigned zone, an automated exception alert pops up on the dashboard.
   - The manager can click the alert to view the specific zone, dispatch a backup worker, or contact the beat supervisor directly through the portal.
5. **Auditing & Verification:**
   - The manager can click on any completed node (household or community bin) to view the time-stamped, GPS-watermarked photo proof submitted by the worker or loader.