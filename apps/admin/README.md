# FinWiseMY Administrator Portal

Next.js + TypeScript web portal for administrators (FR-33 to FR-38). Browser only.

```powershell
npm.cmd install
npm.cmd run dev     # http://localhost:3000/admin/login
npm.cmd run lint
npm.cmd run build
```

Current status: clickable prototype using in-memory demo data (`src/components/AdminDemoStore.tsx`)
and a demo sign-in. Supabase Auth and the NestJS API are not connected yet.
