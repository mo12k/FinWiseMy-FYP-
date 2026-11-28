# FinWiseMY API

NestJS + TypeScript backend shared by the mobile app and the administrator portal.
Holds the API controllers, services (business rules) and models (database access).

```powershell
npm.cmd install
npm.cmd run start:dev   # http://localhost:3001/api/health
npm.cmd run lint
npm.cmd test
npm.cmd run test:e2e
npm.cmd run build
```

Tests use **Vitest** (the mobile app uses Jest). The reason is in `docs/class-list.md`.

Setup: copy `.env.example` to `.env` and fill it in (see `docs/setup-account.md`). Without `.env`,
`/api/health` and the tests still run. Supabase is needed only for the account endpoints.

Current status: `GET /api/health` plus the shared foundation in `src/common` (Supabase Auth gateway,
session guard, error codes, validation, login throttling). Account endpoints are added from A4.
