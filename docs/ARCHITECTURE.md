# Architecture — Innovative Titans (SRPCE)

```text
src/
├── components/
│   ├── admin/            # Control Vault tabs + AdminQrScannerPanel (jsQR)
│   ├── unlumen-ui/       # ThemeSwitch (radial view transition)
│   ├── GravityStarsBackground.tsx
│   ├── FrameGlassArcs.tsx
│   ├── TitanAIBuddy.tsx  # Walking Echo-style AI mascot + Intruder duel
│   ├── TitanAIChatbot.tsx
│   ├── SlidingDashboardMenu.tsx
│   ├── QrCodeCanvas.tsx
│   ├── Navbar.tsx / Footer.tsx / FloatingSidebars.tsx
├── context/
│   ├── AppContext.tsx    # Global state, auth session, events, registrations
│   └── ThemeContext.tsx  # Light / Dark theme persistence
├── lib/
│   ├── firebase.ts       # Firebase Auth + Analytics
│   ├── supabase.ts       # Supabase client
│   ├── security.ts       # Zod schemas, XSS/SQLi sanitizers, CSRF, rate limiting
│   ├── rulebookPdf.ts    # Client-side jsPDF generator (general & per-event)
│   └── gsap.ts           # ScrollTrigger animations
├── pages/                # Route-level views (lazy-loaded in App.tsx)
└── services/
    ├── auth.ts           # Firebase + Supabase role sync
    └── db.ts             # Supabase + localStorage repository layer
```
