# Zakeem Solutions — Phase Report
## Training Platform Production Readiness & Controlled Activation (Read-Only Audit)

**Project:** Zakeem Solutions (`C:\Users\Admin\Documents\PROJECTS\zakeem-solutions`)  
**Branch:** `main`  
**Verified Commit on `origin/main`:** `fc0ac74` (`feat(training): enhance admissions CRM and student experience`)  
**Linked Supabase Project Ref:** `atrevctosjcimszirdcc` (from `supabase/.temp/project-ref`)  
**Engineering Authority:** ZAKKY — CTO  
**Date:** 2026-12-18  
**Production Changes Executed:** **ZERO** (Strictly Read-Only Audit)

---

## 1. Executive Summary & Activation Gate Status

Commit `fc0ac74` was cleanly committed and pushed to `origin/main` (`0b6153c..fc0ac74`), with a clean working tree prior to generating this report.

During the read-only production audit against `atrevctosjcimszirdcc`, **live remote inspection was blocked by two environment/credential prerequisites**:
1. **Supabase MCP Account Mismatch:** The active `supabase_mcp` session is authenticated to organization `gyewkzlvgtwvubewleia` (projects `zakeem-inventory-staging` and `ybucoels`) and returns `You do not have permission to perform this action` for `atrevctosjcimszirdcc`.
2. **Supabase CLI Transport Error:** Local `supabase.exe` (`migration list`, `functions list`, `secrets list`) returned `TransportError` when contacting the Supabase Management API from this host.

Per CTO governance, **no production migrations were pushed, no Edge Functions were deployed, no Storage policies were altered, and no live verification was fabricated.**

| Audit Dimension | Local / Codebase Status | Live Production (`atrevctosjcimszirdcc`) Status |
| :--- | :--- | :--- |
| Git & Frontend Build (`fc0ac74` on `origin/main`) | `CODE VERIFIED` | Vercel auto-deploy on `main` push (`NOT VERIFIED` live HTTP) |
| Production Database Schema & Migration Ledger | `CODE VERIFIED` (19 local migrations; 1 pending activation) | `CREDENTIALS REQUIRED` / `NOT VERIFIED` |
| Private Passport Storage Bucket (`training-passports`) & RLS | `CODE VERIFIED` (DDL ready in `20261218000000`) | `CREDENTIALS REQUIRED` / `NOT VERIFIED` |
| `generate_training_student_id` & `get_public_training_status` RPCs | `CODE VERIFIED` (DDL ready in `20261218000000`) | `CREDENTIALS REQUIRED` / `NOT VERIFIED` |
| Transactional Email (`dispatch-notification` + Resend) | `CODE VERIFIED` (Anti-relay + templates ready locally) | `CREDENTIALS REQUIRED` / `NOT VERIFIED` |
| Project A (`zakeem-realty-erp`) & Project C (`zakeem-inventory-invoice`) | **UNTOUCHED** | **UNTOUCHED** |

---

## 2. Migration Ledger & Schema Readiness Audit

### Local Migration Inventory (`supabase/migrations/`, 19 files total)
- **Prior Baseline Migrations (18):** `20260912000000` through `20261001200000_zakeem_training_public_status_rpc.sql`.
- **Pending Additive Activation Migration (1):**
  - `20261218000000_zakeem_training_crm_student_id_feedback.sql`

### Additive Production Changes Queued in `20261218000000`
1. **`public.training_applications`:**
   - Adds nullable columns: `mobile_number`, `passport_photo_path`, `passport_photo_mime`, `passport_photo_size_bytes`, `crm_organization_id`, `crm_contact_id`, `crm_contact_role`, `crm_linked_at`, `crm_linked_by`, `fully_admitted_at`, `student_id`, `student_id_issued_at`, `student_id_expires_at`, `student_id_issued_by`.
   - Adds `training_mode TEXT NOT NULL DEFAULT 'online'` (`CHECK (training_mode IN ('online', 'onsite'))`) — safe non-blocking default for existing rows.
   - Updates `training_applications_status_check` to `('submitted', 'in_review', 'confirmed', 'fully_admitted', 'cancelled')`.
   - Adds partial unique index `idx_training_applications_student_id_unique` (`WHERE student_id IS NOT NULL`) and relational lookup indexes.
2. **`public.training_student_id_sequences` + `public.generate_training_student_id(UUID)`:**
   - Enforces `public.is_admin()`, row-level `FOR UPDATE` lock, strict `status = 'fully_admitted'` gate, idempotent return if already issued, sequential `ZIT-YYYY-00001` format, and exact `INTERVAL '1 year'` calendar-year expiry.
3. **`public.get_public_training_status(TEXT, TEXT)`:**
   - Adds `'fully_admitted'` status message and `trainingMode` output while strictly excluding `mobile_number`, `passport_photo_path`, and internal CRM IDs.
4. **`public.website_feedback_submissions`:**
   - Minimal non-sensitive delivery tracking table with admin-only RLS (`public.is_admin()`).

### Pre-Activation Compatibility Note
- Because `fc0ac74` is now pushed to `origin/main` (which triggers Vercel deployment), existing frontend code in `trainingService.ts` already degrades gracefully to local fallback if new DB columns are not yet present in production, **however**:
  - Live persistence of `mobile_number`, `training_mode`, `passport_photo_path`, CRM contact links, and server-enforced `ZIT-YYYY-00001` Student IDs **requires** applying `20261218000000_zakeem_training_crm_student_id_feedback.sql` to `atrevctosjcimszirdcc`.
  - Live passport uploads require the private `training-passports` bucket created by that migration.

---

## 3. Storage Policies Readiness Audit

- **Target Bucket:** `training-passports` (`public = false`, `file_size_limit = 2097152` [2 MB], `allowed_mime_types = ['image/jpeg', 'image/png', 'image/webp']`).
- **RLS Policies Ready in Migration:**
  - `INSERT` (`anon, authenticated`): restricted to `bucket_id = 'training-passports' AND name LIKE 'applications/%'`. Combined with client `upsert: false` and UUID object paths, applicants cannot overwrite existing files.
  - `SELECT` (`authenticated`): strictly restricted to `public.is_admin()` (admin viewing via 5-minute signed URLs).
  - `DELETE` (`authenticated`): strictly restricted to `public.is_admin()`.
- **Remote Verification Status:** `CREDENTIALS REQUIRED` / `NOT VERIFIED`.

---

## 4. Transactional Email & Edge Function Readiness Audit

- **Function:** `supabase/functions/dispatch-notification/index.ts`
- **Local Updates Ready for Deployment:**
  - `website_feedback_internal` (hardcoded server-side recipient `info@zakeemsolutions.com`, sanitized `reply_to`, HTML-escaped body).
  - `website_feedback_acknowledgement` (verified sender `info@zakeemsolutions.com`, professional acknowledgement copy).
  - Anonymous callers restricted strictly to verified templates (`allowCustomBody = Boolean(isAdmin)`).
  - `it_training_internal_notification` and `it_training_applicant_confirmation` updated with `mobileNumber` and `trainingMode`.
- **Required Production Secrets (Names Only — Do Not Modify Without CTO Approval):**
  - `RESEND_API_KEY`
  - `OUTBOUND_FROM_EMAIL` (expected `info@zakeemsolutions.com`)
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **Remote Verification Status:** `CREDENTIALS REQUIRED` / `NOT VERIFIED` (live `dispatch-notification` on `atrevctosjcimszirdcc` does NOT yet have the new `website_feedback_*` events in `ALLOWED_ANON_EVENTS` until deployed!).

---

## 5. Deployment State Audit

- **GitHub `origin/main`:** Up to date at `fc0ac74` (`feat(training): enhance admissions CRM and student experience`).
- **Vercel SPA Routing (`vercel.json`):** Verified clean SPA catch-all rewrite to `/index.html` excluding `/assets/*`, `/api/*`, and static file extensions.
- **GitHub Actions (`.github/workflows/native-build.yml`):** Tag-gated native build workflow untouched.
- **Client Environment Keys (`.env`):** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_GA_MEASUREMENT_ID` present (zero secret values logged).

---

## 6. Controlled Production Activation Runbook (Awaiting Explicit CTO Authorization)

Once ZAKKY CTO reconnects/authorizes Supabase access for `atrevctosjcimszirdcc`, execute in this exact order:

1. **Step 1 — Read-Only Pre-Flight Verification on `atrevctosjcimszirdcc`:**
   - Run `supabase migration list` and confirm `20261001200000` is applied and `20261218000000` is the sole pending migration.
   - Run `supabase secrets list` and confirm `RESEND_API_KEY` and `OUTBOUND_FROM_EMAIL` are present.
2. **Step 2 — Apply Additive Migration:**
   - `supabase db push` (applies `20261218000000_zakeem_training_crm_student_id_feedback.sql` only).
   - Verify `training_applications` new columns, `training-passports` bucket (`public = false`), and `generate_training_student_id` RPC.
3. **Step 3 — Deploy Updated `dispatch-notification` Edge Function:**
   - `supabase functions deploy dispatch-notification --project-ref atrevctosjcimszirdcc`
4. **Step 4 — Controlled Live Smoke Verification:**
   - Verify `dispatch-notification` health check via Admin Email Control Center.
   - Submit 1 controlled website feedback test → verify receipt at `info@zakeemsolutions.com` + visitor acknowledgement + zero relay.
   - Submit 1 controlled training test (with mobile, mode, passport photo) → verify private signed URL in Admin Desk, transition `confirmed -> fully_admitted`, verify `ZIT-YYYY-00001` idempotency and 1-year expiry, and verify `get_public_training_status` excludes mobile & passport photo.

---

## 7. CTO Gate Decision Required

Standing by at the CTO Gate. To proceed with live activation on `atrevctosjcimszirdcc`:
1. Confirm/restore Supabase CLI or MCP credentials for project `atrevctosjcimszirdcc`.
2. Explicitly authorize **Step 2 (`supabase db push`)** and **Step 3 (`supabase functions deploy dispatch-notification`)**.
