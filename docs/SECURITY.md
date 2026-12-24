# Security Checklist — Innovative Titans (SRPCE)

- **RBAC:** `MemberRoute` and `AdminRoute` in `src/components/RouteGuards.tsx`. `/admin` redirects to `/`; Control Vault lives at `/titan-vault-ctrl`.
- **Zero Hardcoded Secrets:** Firebase & Supabase config read exclusively from `import.meta.env.VITE_*`. Admin privileges come from Supabase `public.users.role = 'admin'` or optional `VITE_ADMIN_EMAIL_SHA256`.
- **Input Sanitization:** `sanitizeText`, `detectSqlInjection`, and `sanitizeStrictInput` in `src/lib/security.ts`.
- **Validation & Rate Limiting:** Zod schemas (`signInSchema`, `signUpSchema`, `eventRegistrationSchema`, `contactSchema`) + `checkRateLimit` on auth, password reset, and registration actions.
- **Transport & Headers:** Configured in `vercel.json` (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `CSP`).
