# RouteSphere architecture notes

```text
Browser (React + Vite)
        |
        | HTTP / JSON + Bearer JWT
        v
Express REST API (Zod validation, auth middleware)
        |
        | parameterized SQL / transactions
        v
SQLite (local persistent file)
```

## Ownership
- Express owns users, shipment orders, driver/vehicle assignments, tracking event history, and activity.
- SQLite is the source of truth in this local single-instance assessment build.
- The browser stores the short-lived UI session token and never receives password hashes.

## Security boundaries
- Every protected API request verifies a JWT.
- Database reads and writes for business records include the authenticated `user_id` scope.
- Dispatch validates that the shipment, driver, and vehicle all belong to the same account. The shipment/driver/vehicle updates are committed in one SQLite transaction.
- GPS event keys are unique per account, preventing duplicate event ingestion. Coordinates are range-validated.

## Deliberate scope choices
SQLite avoids requiring Docker or a separately installed database for a learner's local run. For a multi-instance production deployment, migrate to PostgreSQL, use a shared session/revocation strategy, and add migrations/backups. The current GPS map is a visual simulation; it must not be represented as a real device feed.
