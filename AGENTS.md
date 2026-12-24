# AGENTS.md — Innovative Titans (SRPCE)

## Stack & Architecture
- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, GSAP, Lucide React
- **Auth:** Firebase Authentication (Email/Password + Verification + Reset + Google OAuth)
- **Database:** Supabase Postgres (`public.users`, `events`, `event_registrations`, `contact_messages`, `soc_audit_logs`) with `localStorage` fallback cache
- **Hosting:** Vercel (`vercel.json` SPA rewrites + security headers)

## Guardrails
1. Read `docs/PRD.md`, `docs/ARCHITECTURE.md`, and `docs/SECURITY.md` before structural changes.
2. **Never hardcode** API keys, admin emails, or `service_role` keys in `src/`. Use `import.meta.env.VITE_*`.
3. Sanitize all user input with `sanitizeText` / `sanitizeStrictInput` and validate with Zod schemas in `src/lib/security.ts`.
4. Keep secondary routes lazy-loaded in `src/App.tsx` and vendor chunks split in `vite.config.ts`.
5. Run `npm run build` (`tsc -b && vite build`) after every change to verify zero TypeScript or bundle errors.
