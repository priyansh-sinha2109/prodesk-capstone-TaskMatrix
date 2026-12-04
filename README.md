# TaskMatrix — Enterprise Agile Project Management Platform

TaskMatrix is a proposed agile project management platform for small engineering teams and internal delivery groups. Each task has one project record shared by the backlog, Kanban board and sprint dashboard. A delivery lead can plan the next sprint from that record, a contributor can update it, and a stakeholder can follow progress with read-only access.

**Current phase:** Feature Complete sprint. The original product plan and architecture below include future capabilities.

**Designated track:** Full Stack Development (MERN)

## Code Freeze sprint

Run both services using the local setup below. Add a valid server-side `GEMINI_API_KEY` and set `GEMINI_MODEL` in the backend environment to an enabled text generation model. Restart the API after changing environment values.

Helmet applies globally. The single-instance API limits each IP to 180 API requests and 10 authentication attempts per minute. The two generation paths share a limit of six attempts per authenticated user per minute. Override these with positive integers in `API_LIMIT`, `AUTH_LIMIT` and `AI_LIMIT`. Limit violations return 429. Local connections use the socket address. Render uses the nearest forwarding hop; verify client IP separation behind the deployed ingress before release.

Winston emits structured JSON to the host console. Development also retains five rotating 1 MiB files in `backend/logs` when launched from the backend directory. Access records use route templates, request IDs, status and elapsed milliseconds. Payloads, raw URLs and headers are omitted.

Authenticated `POST /api/v1/ai/summarize` accepts a title (1–200 characters) and optional description (up to 4000 characters), and returns a JSON object with a summary of up to 480 characters. Task creation calls the same Gemini function before opening the write transaction. The server writes the original task and optional string field `aiSummary` together. Older documents require no migration. A provider failure returns 503 and the creation form remains available for retry. Reading, editing and archiving tasks do not generate summaries. Generation is limited to three concurrent calls per process with a 12-second deadline.

### Production deployment status

The frontend is deployed at https://taskmatrix-capstone-priyansh-sinhas-projects.vercel.app and the backend at https://taskmatrix-capstone-api.onrender.com. Render uses the `backend` root, `npm ci`, `node server.js`, and `/health`. The production health endpoint, browser registration and login, CORS, and Stripe test session creation passed. Stripe success and cancellation URLs use the frontend origin. Production AI generation returned 503, with provider status 400 in the logs, so task creation and end-to-end enrichment remain unverified. Production log retrieval works, but long-term retention is unverified. Render deploys are manual.

On December 4, 2026, two short health endpoint tests used four concurrent clients and 20 requests per round. Round one took 918 ms, averaged 155 ms and had a p95 of 315 ms. Round two took 605 ms, averaged 120 ms and had a p95 of 203 ms. Both had zero HTTP errors. Render reported 80,633,860 bytes before the test and 96,817,150 bytes at the next minute sample, which included other activity. A redeployment replaced the instance, so an after-settling comparison is unavailable. The short test does not establish the absence of memory leaks. P2 remains incomplete.

### Deployment

After approval to publish, deploy the published revision on a free Render Node web service from `backend`, build with `npm ci`, start with `node server.js` and set the health check to `/health`. Configure Node 24, `NODE_ENV=production`, the existing Atlas, JWT and Stripe test variables from the environment example, and both Gemini settings through Render. Allow only the service's listed outbound IP ranges in Atlas if necessary. Set `FRONTEND_ORIGIN` to the final HTTPS Vercel origin for CORS and Stripe redirects. Render supplies PORT.

Import the same revision on Vercel with root `frontend`, Vite preset, build command `npm run build`, output `dist`, and `VITE_API_ORIGIN` set to the Render HTTPS origin before building. The frontend rewrite supports direct navigation to React Router pages.

| Priority | Verification |
| --- | --- |
| P0 | Local HTTP checks passed for Helmet nosniff and all three 429 limits. Structured local logs retrieved. Production retention awaits deployment. |
| P1 | Missing JWT returned 401, invalid input returned 400. Live Gemini summary, Atlas enrichment and the task details drawer passed with gemini-3.5-flash. An earlier invalid credential returned a retryable 503. |
| P2 | Awaiting publication approval. No TaskMatrix deployment identified. Production URLs, retention and cross-origin flows are unverified. Production audit performed zero requests; CPU, RSS and restart measurements are unavailable. |

## Feature Complete sprint

Backend routes for owner-managed workspaces, projects and tasks are available under `/api/v1`. The JavaScript MERN implementation uses React, Vite, Express, Mongoose, MongoDB Atlas, JWT and Stripe. The dashboard integrates these APIs.

Use Postman to log in and attach the returned `accessToken` as a Bearer token. Create a workspace with `POST /workspaces` and a project with `POST /workspaces/:workspaceId/projects`, each with a JSON body containing `name`. Use the returned `_id` values in the task collection URL `/workspaces/:workspaceId/projects/:projectId/tasks`.

| Method and path relative to the task collection | Input |
| --- | --- |
| POST collection | `{"title":"Review scope"}` |
| GET collection or `/:taskId` | No body |
| PUT `/:taskId` | `{"title":"Review scope","description":"Updated","status":"IN_PROGRESS","version":0}` using the current task version |
| DELETE `/:taskId` | No body. Success returns 204. |

The API derives `authorId` from the verified JWT and scopes task queries by author, workspace and project. Writes update the project board version within the same transaction. DELETE archives the task and removes it from active queries. This sprint adds author ownership and PUT alongside the planned API contract.

For Stripe Test Mode, set `STRIPE_SECRET_KEY` and `STRIPE_PRICE_ID` in the ignored backend environment file. Send authenticated `POST /api/v1/payments/create-checkout-session` with no body and open the returned checkout URL. The authenticated `GET /api/v1/payments/checkout-sessions/:sessionId` reports payment status only for the user who started the session. This limited test checkout is a sprint addition to the original PRD.

For a local checkout check, start both servers, sign in at `http://localhost:5173`, and choose **Test checkout** on the dashboard. Use Stripe's test card `4242 4242 4242 4242`, a future expiry date, and any three-digit CVC. After redirect, the protected success page checks the returned session with the API. Cancel a second session to verify the dashboard shows cancellation. Sign in as a second user and request the first user's test session to check for a 404.

The board removes an archived card immediately after confirmation. If the DELETE request fails, the card returns to the same project and the UI shows the error. Atlas CRUD, two-user isolation, hosted Stripe Test Mode checkout and the payment success route were verified.

| Feature Complete priority | Status |
| --- | --- |
| P0 | Complete — workspace and project setup, protected task CRUD, persistence and author isolation. |
| P1 | Complete — browser integration, status updates and optimistic deletion. |
| P2 | Complete — Stripe Test Mode checkout and success verification. |

Invitations, role administration, task assignment, sprint planning, team collaboration and advanced analytics are planned future functionality. The product requirements and architecture below describe the wider planned system.

### Implemented endpoints

All paths use the `/api/v1` prefix. Except register and login, requests require a Bearer access token.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | Register and obtain a JWT. |
| GET | `/me` | Read the authenticated profile. |
| GET, POST | `/workspaces` | List and create workspaces. |
| GET, POST | `/workspaces/:workspaceId/projects` | List and create projects. |
| GET, POST | `/workspaces/:workspaceId/projects/:projectId/tasks` | List and create tasks. |
| GET, PUT, DELETE | `/workspaces/:workspaceId/projects/:projectId/tasks/:taskId` | Read, update and archive a task. |
| POST | `/payments/create-checkout-session` | Create a Stripe Test Mode checkout session. |
| GET | `/payments/checkout-sessions/:sessionId` | Verify the owner's checkout session. |

`PORT`, `FRONTEND_ORIGIN`, `JWT_ISSUER` and `JWT_AUDIENCE` have local defaults. Set `MONGODB_URI` and `JWT_SIGNING_KEY` in `backend/.env`. Set `STRIPE_SECRET_KEY` and `STRIPE_PRICE_ID` for test checkout. The optional frontend `VITE_API_ORIGIN` defaults to `http://localhost:5000`. The API uses the `taskmatrix` database. Both one-time and recurring Stripe test prices are supported.

## Sprint 2 setup

Use Node.js 24 and npm. Sprint 2 runs directly as JavaScript with Express and React JSX. The API listens on port 5000 and the React client on port 5173. In two terminals, start from the repository root.

**Backend**

```powershell
cd backend
npm ci
# First setup only, if .env does not exist:
node -e "const fs=require('fs'); fs.writeFileSync('.env', fs.readFileSync('.env.example','utf8').replace('JWT_SIGNING_KEY=', 'JWT_SIGNING_KEY='+require('crypto').randomBytes(48).toString('hex')), {flag:'wx'})"
npm run dev
```

Set the Atlas URI in the ignored `backend/.env`. Mongoose explicitly selects the `taskmatrix` database, and startup waits for the connection and the unique email index. Keep the signing key on the server. Use `npm start` to run without nodemon.

**Frontend**

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173/register`, create an account, then log in. The dashboard verifies the token with the API before showing the user's name and email. Run `npm run build` in the frontend directory for a production build.

### Postman verification

Set `baseUrl` to `http://localhost:5000/api/v1`. Use Body → raw → JSON for both POST requests.

| Request | Body or authorization | Expected result |
| --- | --- | --- |
| POST `{{baseUrl}}/auth/register` | `{"displayName":"Sprint Reviewer","email":"reviewer@example.test","password":"ExampleOnly123!"}` | 201 with id, displayName and email. Repeat the request for 409. |
| POST `{{baseUrl}}/auth/login` | `{"email":"reviewer@example.test","password":"ExampleOnly123!"}` | 200 with accessToken. A wrong password returns 401. |
| GET `{{baseUrl}}/me` | Authorization → Bearer Token → paste accessToken | 200 with the safe user profile. No token, an altered token or the token after 15 minutes returns 401. |

An invalid email or a password shorter than eight characters returns 400. Passwords must fit 72 UTF-8 bytes. Registration uses the database schema's 80-character displayName limit (the planning OpenAPI gives 100). In MongoDB Compass inspect the reviewer's document in `taskmatrix.users`: passwordHash should be a bcrypt hash, and there should be no password field.

### Sprint verification status

| Priority | Implemented | Verification |
| --- | --- | --- |
| P0 | JavaScript React/Express setup, Mongoose user model, salted bcryptjs hashing | Complete. The owner verified Atlas connectivity and stored bcrypt hashes. |
| P1 | Registration, duplicate handling, login, signed 15-minute JWT and React forms | Complete. The owner verified registration, login and JWT persistence. |
| P2 | Bearer middleware, protected profile and dashboard guard | Complete. The owner verified protected endpoints and automatic redirection to login. |

Sprint 2 temporarily stores the access JWT in localStorage as required. JavaScript running on the same origin can read it, so an XSS vulnerability could expose the token until expiry. The approved long-term design uses an in-memory access token and a rotating HttpOnly refresh cookie. This sprint returns only accessToken on login and requires a new login at expiry. The PRD and OpenAPI below continue to describe the broader planned system.

## Table of contents

- [Product objectives](#product-objectives) and [success measures](#success-measures-and-non-functional-requirements)
- [Core features](#core-features) and [prioritized feature matrix](#prioritized-feature-matrix)
- [Workspace permissions](#workspace-permissions) and [core journeys](#core-journeys)
- [Technology stack](#technology-stack) and [architecture diagrams](#architecture-diagrams)
- [API contract](#api-contract) and [UI/UX design](#uiux-design)
- [Delivery plan](#delivery-plan) and [sprint submission checklist](#sprint-submission-checklist)

## Product objectives

- Reduce the time leads spend reconciling task ownership and sprint progress across spreadsheets and chat.
- Make unfinished work visible when a sprint closes so it can be considered during the next planning session.
- Let multiple teams use the same platform with independent workspace membership, permissions and project data.

## Success measures and non-functional requirements

Proposed release targets: four of five pilot users complete the invite-to-first-task flow unaided within five minutes. Every accepted task move survives a reload. All tenant-isolation tests pass. At 20 concurrent users on a seeded 1,000-task project, target p95 below 500 ms for paginated board reads, measured from the API boundary. Test keyboard operation, visible focus and screen-reader names on all core actions. No baseline has been measured.

## Core features

| Capability | What the team can do in the proposed MVP |
| --- | --- |
| Workspace access | An Owner creates a workspace, invites colleagues and delegates access through workspace roles. |
| Project and task management | Leads organize projects. Contributors create, assign and archive tasks, with one record shared across planning views. |
| Board and backlog | Contributors order work within each status and see which unfinished tasks still need a sprint. |
| Sprint planning and reporting | Leads start and close sprints. Viewers can inspect current task counts by project and status. |

## Prioritized feature matrix

P0 defines the minimum product for the four-week capstone. P1 adds collaboration, reporting and usability improvements once the core journey passes. P2 depends on remaining capacity.

| ID | Priority | User story and acceptance criterion |
| --- | --- | --- |
| FR-01 | P0 | As a new user I can register, sign in and sign out. A revoked session cannot refresh. |
| FR-02 | P0 | As a lead I can create a workspace. Its creation also creates my Owner membership. |
| FR-03 | P0 | As an Admin I can invite a colleague. Only the signed-in recipient with the matching email can redeem the invitation once. |
| FR-04 | P0 | As an Owner I can change a colleague’s role. The next protected request uses the new role. |
| FR-05 | P0 | As a lead I can create, rename and archive projects. Archived projects are read-only. |
| FR-06 | P0 | As a Member I can create, edit, assign and archive tasks. Assignment accepts a current workspace member with write access. |
| FR-07 | P0 | As a contributor I can move a task across board columns. Reload preserves its position and stale moves return a conflict. |
| FR-08 | P0 | As a planner I can see unarchived, unfinished tasks without a sprint in the project backlog. |
| FR-09 | P0 | As a lead I can plan, start and complete a sprint. Completion returns unfinished items to backlog and keeps finished items in sprint history. |
| FR-10 | P0 | As a Viewer I can see current project counts by status. Counts exclude archived tasks. |
| FR-11 | P1 | As a lead I can combine search, status and assignee filters and sort the resulting list. |
| FR-12 | P1 | As a Member I can post a comment and see it after reload. |
| FR-13 | P1 | As a lead I can trace a task change to an actor and timestamp. |
| FR-14 | P1 | As a planner I can see project status totals and open tasks per assignee including an unassigned bucket. |
| FR-15 | P1 | As an assignee I can see and acknowledge my own assignment notification. |
| FR-16 | P1 | As a keyboard or mobile user I can change task status through a menu and recover focus after closing a dialog. |
| FR-17 | P2 | As a lead I can inspect daily remaining work and compare completed work across sprints if historical snapshots are available. |
| FR-18 | P2 | As a collaborator I can see another user’s saved change without refreshing if live updates are enabled. |
| FR-19 | P2 | As a user I can select a dark theme that preserves readable contrast. |

## Workspace permissions

| Action | Owner | Admin | Member | Viewer |
| --- | --- | --- | --- | --- |
| Read workspace, projects, boards and reports | Yes | Yes | Yes | Yes |
| Create, edit, assign, move or archive tasks and add comments | Yes | Yes | Yes | — |
| Manage projects and sprints, invite or manage Members and Viewers | Yes | Yes | — | — |
| Manage Admins and workspace settings | Yes | — | — | — |
| Read or acknowledge own notifications | Yes | Yes | Yes | Yes |

One Owner per workspace in the capstone. Ownership is fixed. Admins cannot change themselves, other Admins or the Owner. Membership removal clears assignments in that workspace.

## Core journeys

1. Owner registers, creates a workspace and invites a colleague. The recipient signs in and accepts before expiry.
2. Admin creates a project and planned sprint. Members add tasks from the backlog. Admin starts the sprint.
3. Member assigns a task and moves it through TODO, IN_PROGRESS, IN_REVIEW and DONE. Viewer checks totals. Admin completes the sprint and reviews returned work.

## Technology stack

| Layer | Proposed choice and reason |
| --- | --- |
| Interface | React.js and JavaScript/JSX for views, Vite for builds, React Router for scoped pages. Tailwind CSS, shadcn/ui and Lucide Icons remain planned for later work. |
| Interaction and data | Redux Toolkit for shared UI state, RTK Query for server data, dnd-kit for board movement and Recharts for analytics. |
| API | Node.js, Express.js and JavaScript in a modular monolith. Authentication controllers validate with Zod and use Mongoose. Other domain modules remain planned. |
| Persistence | MongoDB Atlas for indexed tenant-scoped queries and multi-document transactions. Memberships link users to workspaces. |
| Security | bcrypt password hashes, JWT access tokens in memory, rotated refresh tokens in secure HttpOnly cookies, CSRF checks, rate limiting and membership-based authorization. |
| Verification and hosting | Vitest for unit tests, Supertest for API integration and Playwright for user journeys. Proposed hosts are Vercel, Render and Atlas. |

## Architecture diagrams

### System architecture

![Proposed system and hosting boundaries](docs/diagrams/system-architecture.svg)

[System architecture](docs/system-architecture.md) · [Editable diagram](docs/diagrams/system-architecture.drawio)

### MongoDB reference model

![MongoDB collections and reference cardinalities](docs/diagrams/mongodb-erd.svg)

[Database schema and transaction rules](docs/database-schema.md) · [Editable ERD](docs/diagrams/mongodb-erd.drawio)

### Frontend state ownership

![Redux state and cache ownership](docs/diagrams/frontend-state-tree.svg)

[Frontend architecture](docs/frontend-architecture.md) · [Editable state tree](docs/diagrams/frontend-state-tree.drawio)

## API contract

The mock REST API uses `/api/v1`. Authentication establishes a session, workspace routes establish membership context, and nested project routes scope tasks and sprints. Board writes carry a version so two editors cannot silently overwrite a move. [Endpoint examples](docs/api-specification.md) · [OpenAPI contract](docs/openapi.yaml)

## UI/UX design

[TaskMatrix interactive prototype · Figma Make V2](https://www.figma.com/make/N8iFs7N6oWDtJYdBBl5mgf/Agile-Project-Management?t=idRCiG4NRHRbJ1Pp-1)

The interactive prototype uses simulated authentication and workspace data. The owner’s source review confirmed ten design views. Login and registration lead into the main dashboard and project management. A project brings together the Kanban board, sprint planning and backlog, task details, and analytics dashboard. Team management and settings cover workspace administration. The design system documents shared interface patterns.

[Design views and planned routes](docs/ui-ux.md) · [Detailed product rules](docs/product-requirements.md)

## Delivery plan

Week 1 establishes contracts and design. Week 2 delivers identity, workspaces and projects. Week 3 connects tasks, board, backlog and sprints. Week 4 gates deployment on access-control tests and end-to-end journeys. Analytics and enhancements depend on remaining capacity. [Roadmap and release gates](docs/development-roadmap.md) · [Security and testing](docs/security-and-testing.md) · [Decision records](docs/adr/)

Scope assumes a four-week team capstone and one active sprint per project. Reordering contention is handled by version checks and retries. Cross-site cookie restrictions require a same-site deployment test before release. Advanced integrations, AI assistants, billing and microservices are outside initial scope.

## Sprint submission checklist

| Submission priority | Deliverable | Status |
| --- | --- | --- |
| P0 | Public repository and primary PRD | Complete. The primary PRD is published on GitHub. |
| P1 | Public Figma design | Complete. The project owner verified public, signed-out access to Figma Make V2. |
| P2 | Database, system and frontend state architecture | Complete. Three editable Draw.io files and their verified SVG exports are included. |

Submission priorities measure planning artifacts. Product priorities above determine implementation order.
