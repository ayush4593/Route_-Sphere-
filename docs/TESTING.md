# Testing notes

Run `npm test` from the repository root. Run `npm run build` to verify the production frontend bundle. API smoke check: start the app and visit `http://localhost:4000/api/health`.

Recommended manual acceptance sequence:
1. Register a new account; verify a fresh starter workspace appears.
2. Sign out, sign back in, and verify the created records persist.
3. Create a shipment; search for its generated tracking code.
4. Add a driver and a vehicle; dispatch a pending shipment using both.
5. Change a shipment status and verify the dashboard counts refresh.
6. Register a second account and confirm it sees only its own workspace.
7. Attempt invalid email/password and malformed shipment fields; verify safe validation errors.
8. Try dispatching with a vehicle in maintenance; the API must reject the assignment.

The GPS map is simulated. GPS ingestion API tests should include coordinate bounds and duplicate `eventKey` submissions before claiming a live tracking integration.
