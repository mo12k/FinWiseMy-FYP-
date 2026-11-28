# FinWiseMY

FinWiseMY is a simulated intelligent e-wallet companion with expense tracking and personal-finance guidance. This repository contains three TypeScript applications:

- `apps/mobile` — React Native Android application for personal users and approved merchants.
- `apps/admin` — separate Next.js administrator portal.
- `services/api` — NestJS integration boundary for later Supabase/PostgreSQL services.

The current milestone is an honest, clickable GUI prototype. Financial data and payment actions are simulated; Module A wallet operations are integration placeholders.

## Architecture: Layered + MVC

```
View            React Native screens (apps/mobile) / Next.js pages (apps/admin)
UI controller   apps/*/src/controllers   - screen events, form checks, calls the API
API controller  services/api/src/<feature>/<feature>.controller.ts
Service         services/api/src/<feature>/<feature>.service.ts   - business rules
Model           services/api/src/<feature>/<feature>.model.ts     - database access
Database        Supabase PostgreSQL (+ Supabase Auth)
```

Controllers, services and models are being added; see `docs/` for details.

## Documentation

- `docs/FinWiseMY_Code_Review_Brief_for_Claude_Code.md`: scope (38 FRs), architecture and class names. **Main instruction file.**
- `docs/business-rules.md`: confirmed business rules.
- `docs/class-list.md`: class names per layer, and the test tools (Jest for mobile, Vitest for the backend).
- `docs/screen-map.md`: screens mapped to View names and FRs.

## Install

```powershell
npm.cmd --prefix apps/mobile install
npm.cmd --prefix apps/admin install
npm.cmd --prefix services/api install
```

## Run

```powershell
# Administrator portal and API together
npm.cmd run dev

# Terminal 1: Metro
npm.cmd run mobile:start

# Terminal 2: Android device/emulator
npm.cmd run mobile:android

# Administrator portal only (optional alternative)
npm.cmd run admin:dev

# API only (optional alternative)
npm.cmd run api:dev
```

Open the admin portal at `http://localhost:3000/admin/login` and use the labelled **Enter Demo Administrator** action. Android native builds require JDK 17, Android Studio, an Android SDK and either an emulator or USB-connected device.

## Verify

```powershell
npm.cmd run check
```
