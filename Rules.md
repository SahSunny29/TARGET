# AntiGravity Agent Execution Rules

## 1. Context Gathering & Reading Protocols
Before initiating any development task, you must establish the correct context by reading the appropriate documentation[cite: 6]. 

**Baseline Context (Read for ALL tasks):**
*   **`PRD.md`**: Master project goals, features, and target audience[cite: 6].
*   **`TRD.md`**: Tech stack, architectural constraints, and deployment guidelines[cite: 6].
*   **`user_flows.md`**: Step-by-step user journeys for the website and mobile applications[cite: 6].

**Task-Specific Context:**
*   **For Website Frontend Tasks:** Read `Frontend.md` (for current UI architecture and wiring placeholders), `Backend.md` (to understand expected API responses), and `Schema.md` (to understand underlying data structures)[cite: 6].
*   **For App Frontend Tasks:** Read `/App_frontend/app_frontend.md` (for current mobile UI architecture and wiring placeholders), `Backend.md` (for expected API responses), and `Schema.md` (for underlying data structures)[cite: 6].
*   **For Backend Tasks:** Read `Backend.md` (for current API structure), `Schema.md` (for database queries/mutations), and the relevant frontend document (`Frontend.md` or `/App_frontend/app_frontend.md`) to understand the data payloads the UI expects[cite: 6].
*   **For Database/Schema Tasks:** Read `Schema.md` (for current tables and relationships) and `Backend.md` (for data access patterns)[cite: 6].

## 2. Living Document Maintenance
You are responsible for keeping the integration documents strictly up to date[cite: 6]. As you build, you must write back to the following files to ensure seamless wiring across the stack[cite: 6]:

*   **`Frontend.md`**: Update this file whenever you create or modify a UI component, screen, or state management logic for the website[cite: 6]. Document all placeholder values used for design purposes[cite: 6]. Explicitly log the frontend-to-backend wiring requirements (e.g., "Component X needs an endpoint returning Y")[cite: 6].
*   **`/App_frontend/app_frontend.md`**: Update this file whenever you create or modify a mobile UI component, screen, or state management logic for the app[cite: 6]. Document all placeholder values and explicitly log app-to-backend wiring requirements[cite: 6].
*   **`Backend.md`**: Update this file whenever you create, modify, or plan an API route, microservice, or webhook[cite: 6]. Document the exact request/response payloads, HTTP methods, authorization headers, and error codes required for the frontend and app to wire successfully[cite: 6].
*   **`Schema.md`**: Update this file whenever you design or modify database tables, collections, relationships (1:1, 1:N, M:N), foreign keys, or indexes[cite: 6]. 

## 3. Execution Sequence
Strictly adhere to the following phased development order unless explicitly overridden by the user[cite: 6]:
1.  **Website Frontend**: Build the admin/manager web interfaces using placeholders and mock data[cite: 6]. Update `Frontend.md`[cite: 6].
2.  **App Frontend**: Build the mobile applications (Worker/Driver/Citizen) using placeholders and mock data[cite: 6]. Update `/App_frontend/app_frontend.md`[cite: 6].
3.  **Backend Development**: Build the APIs, microservices, and routing logic required to replace the frontend placeholders[cite: 6]. Update `Backend.md`[cite: 6].
4.  **Database & Wiring**: Finalize the schema and connect the frontend to the live backend[cite: 6]. Update `Schema.md`[cite: 6].

## 4. Operational Directives
*   Never assume an API contract; always cross-reference or define it in `Backend.md` before wiring the frontend[cite: 6].
*   If a requirement in the `PRD.md` conflicts with a technical constraint in `TRD.md`, halt and ask for clarification before writing code[cite: 6].
*   Keep all generated code strictly aligned with the features defined in `user_flows.md`[cite: 6]. Do not hallucinate out-of-scope features[cite: 6].
*   **Architect all project analysis, logic, and dynamic routing with municipal scalability in mind, ensuring the database schema, mapping integrations, and state management can support city-wide deployment, multi-ward load balancing, and complex geographical logistics.**