# RouteSphere — Logistics Command Center

A responsive logistics operations dashboard with account registration/login, shipment management, driver and fleet records, dispatch assignment, a clearly labelled sample route preview, analytics and a persistent SQLite database. This build runs locally without Docker.

## Requirements
- Node.js 20 LTS or newer (Node 22 recommended)
- npm 10+

## Run on Windows (PowerShell)
1. Extract the ZIP.
2. Open PowerShell in the extracted `RouteSphere` folder.
3. Install dependencies:
   ```powershell
   npm install
   ```
4. Create the server environment file:
   ```powershell
   Copy-Item server/.env.example server/.env
   ```
5. Open `server/.env` and replace `JWT_SECRET` with a long random value. For a local demo, the placeholder still works, but do not use it in production.
6. Start frontend and backend together:
   ```powershell
   npm run dev
   ```
7. Open **http://localhost:5173**.

The API runs at `http://localhost:4000`. SQLite is created automatically at `server/data/routesphere.sqlite` on first start. No Docker, external database, map key or paid API key is required.

## First use
- Select **Create an account** and register with your name, email and a password of at least 8 characters.
- Each newly registered account receives its own starter workspace with sample shipments, drivers, vehicles and activity.
- Sign out from the profile menu or sidebar. Log in again with the same credentials to see your saved data.
- Data is scoped by account on the API. A user cannot fetch another user's shipments, drivers or vehicles by changing record IDs.

## Features
- Overview dashboard with shipment metrics, activity and fleet availability.
- Shipments: create, search, filter, update status and delete.
- Dispatch: assign an available driver and vehicle; the API rejects busy resources and non-pending shipments, and related records update together in a database transaction. Completing/cancelling a shipment releases assigned resources when they are no longer in use.
- Drivers and fleet: add records and view availability.
- Warehouse queue, maintenance list and shipment analytics.
- Live tracking presentation is a sample route preview, not a live GPS map. The GPS event API validates coordinates and ignores duplicate event keys; real device ingestion is not configured.
- Responsive desktop/tablet/mobile layouts.

## Useful commands
```powershell
npm run dev                 # frontend + API
npm run build               # production frontend build
npm run start               # API server only
npm test                    # server tests
```

For a production-like local run, build the frontend with `npm run build`, then host `client/dist` on a static web server and run the API separately. Set `CLIENT_ORIGIN` to the actual frontend origin.

## API overview
All protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health |
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Current account |
| GET | `/api/dashboard` | Workspace summary |
| GET/POST | `/api/shipments` | List/create shipments |
| PATCH | `/api/shipments/:id/status` | Update shipment status |
| DELETE | `/api/shipments/:id` | Delete shipment |
| GET/POST | `/api/drivers` | List/add drivers |
| GET/POST | `/api/vehicles` | List/add vehicles |
| POST | `/api/dispatch/:id` | Assign driver and vehicle |
| GET/POST | `/api/tracking/:id` | Read/add GPS events |
| GET | `/api/analytics` | Status breakdown |
| GET | `/api/maintenance` | Vehicles marked for maintenance |

## Project structure
```
RouteSphere/
  client/                 React + Vite UI (JSX)
  server/
    src/index.js           Express REST API and validation
    src/auth.js            JWT authentication middleware
    src/db.js              SQLite schema and per-user starter data
    test/                  Node test suite
  package.json             Root scripts
  README.md
```

## Implementation boundaries
This is a runnable local project foundation, not a claim that every enterprise assessment integration is production-complete. The map/GPS display is simulated; there is no real carrier, geocoding, push notification, cloud hosting, FastAPI route optimizer, Redis queue, AI model provider, webhook partner, or CI deployment configured. Those require additional services/credentials and should be implemented and tested as separate milestones. The project keeps these boundaries explicit rather than pretending a mock is a live integration.

## Security notes
- Passwords are hashed with bcrypt.
- API sessions use signed JWTs with an expiry.
- Protected endpoints apply account-scoped database queries.
- Inputs are validated on the server with Zod.
- Helmet and auth rate limiting are enabled.
- Never commit `.env`, production secrets, or real customer data.
