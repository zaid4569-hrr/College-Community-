# Product Requirements Document (PRD) — Innovative Titans (SRPCE)

## Overview
**Innovative Titans** is the official student tech & innovation community portal for **Smt. Radhikatai Pandav College of Engineering (`srpce.ac.in`)**, Nagpur.

## Target Users
- **Guests:** Browse upcoming/past hackathons, workshops, sponsors, gallery, and community directory.
- **Members (`member`):** Sign in with Google or verified email, edit profile, register for events, download event-specific Rule Book PDFs, and present scannable QR Passes & Receipts.
- **Admins (`admin`):** Access `/titan-vault-ctrl` (Control Vault) to manage events, members, broadcasts, SOC audit logs, and scan participant QR passes via camera.

## Core Pages
- `/` Landing & Featured Events
- `/about`, `/sponsors`, `/gallery`, `/team`, `/contact`, `/privacy`
- `/events` & `/events/:id`
- `/membership` (Titan Pro+ ₹199/yr)
- `/login` (Firebase Auth + `+91` mobile signup)
- `/dashboard` (Single-row Member Dashboard + QR Pass + Receipts + Event Rule Books)
- `/titan-vault-ctrl` (Protected Admin Control Vault + Live QR Scanner)
