# Zakeem Solutions — Production Access Recovery & Read-Only Revalidation Report

**Project:** Zakeem Solutions (`C:\Users\Admin\Documents\PROJECTS\zakeem-solutions`)  
**Verified Production Supabase Project:** `atrevctosjcimszirdcc` (`zakeem_solutions`, `eu-west-1`, `ACTIVE_HEALTHY`)  
**Verified Organization ID:** `kqaanlfpyoseaxaphuyc`  
**Engineering Authority:** ZAKKY — CTO  
**Date:** 2026-12-19  
**Mode:** Strictly READ-ONLY — **ZERO production modifications, ZERO commits, ZERO pushes executed.**

---

## 1. Git State (`VERIFIED`)

- **Branch:** `main`
- **Local `HEAD`:** `c4870a6` (`fix(training): fix Student ID print preview and add front/back card sides`)
- **Remote `origin/main`:** `c4870a6` (100% synchronized)
- **Working Tree Status:**
  - Zero modified tracked files.
  - Untracked local reports only:
    - `phase-training-production-readiness-activation-report.md`
    - `phase-training-production-access-recovery-report.md` (this report)

---

## 2. Authenticated Supabase Organization, Project Reference & CLI/MCP Access Status

| Access Channel | Organization / Scope | Target Project `atrevctosjcimszirdcc` | Status |
| :--- | :--- | :--- | :--- |
| **Owner PAT via OS TLS (`Invoke-RestMethod`)** | Org ID `kqaanlfpyoseaxaphuyc` (`organizations_read` scope not included; project/DB/functions/secrets read succeeded) | `atrevctosjcimszirdcc` (`zakeem_solutions`, `eu-west-1`, `ACTIVE_HEALTHY`) | `LIVE VERIFIED` |
| **Supabase CLI (`supabase 2.116.0`)** | Existing `$env:SUPABASE_ACCESS_TOKEN` was invalid (`Invalid access token`); Bun runtime also fails TLS leaf verification (`UNABLE_TO_VERIFY_LEAF_SIGNATURE`) without Windows Root CA PEM | Local link `supabase/.temp/project-ref` = `atrevctosjcimszirdcc` | `CREDENTIALS REQUIRED` (Update env PAT + `SSL_CERT_FILE`) |
| **Supabase MCP (`supabase_mcp`)** | `zakeemsolutions-2` (`gyewkzlvgtwvubewleia`) — owns `zakeem-inventory-staging` and `ybucoels` | **DENIED** (Wrong organization) | `CREDENTIALS REQUIRED` (Reconnect MCP to org `kqaanlfpyoseaxaphuyc`) |

> **Security Hygiene Note:** Because the PAT was provided in chat for this read-only revalidation, rotate it in the Supabase Dashboard after updating your local environment and never store or log PAT values in repo files.

---

## 3. Production Migration Comparison (`LIVE VERIFIED`)

- **Local Migrations (`supabase/migrations/`):** **19 files** (`20260912000000` through `20261218000000_zakeem_training_crm_student_id_feedback.sql`).
- **Recorded in Production `supabase_migrations.schema_migrations`:** **18 entries** (`20260912000000` through `20261001200000_zakeem_training_public_status_rpc`).
- **Migration `20261218000000` Ledger vs. Actual Schema Drift:**
  - **In `schema_migrations` ledger:** **NOT RECORDED** (pending in migration history table).
  - **Actual Live Database Objects:** **100% APPLIED AND LIVE** (evidently executed directly via Supabase SQL Editor):
    - All 15 additive columns on `public.training_applications` are live (`mobile_number`, `training_mode`, `passport_photo_path`, `passport_photo_mime`, `passport_photo_size_bytes`, `crm_organization_id`, `crm_contact_id`, `crm_contact_role`, `crm_linked_at`, `crm_linked_by`, `fully_admitted_at`, `student_id`, `student_id_issued_at`, `student_id_expires_at`, `student_id_issued_by`).
    - All constraints are live: `training_applications_status_check` (`submitted`, `in_review`, `confirmed`, `fully_admitted`, `cancelled`), `chk_training_mode_valid` (`online`, `onsite`), `chk_training_crm_contact_role` (`applicant`, `decision_maker`, `organization_representative`, `training_coordinator`, `other`), and CRM foreign keys (`crm_organizations`, `crm_contacts`, `crm_leads`, `auth.users`).
    - New tables `public.training_student_id_sequences` and `public.website_feedback_submissions` are live with admin-only RLS (`is_admin()`).
    - RPCs `public.generate_training_student_id`, `public.get_public_training_status`, and `public.is_admin` are all live (`SECURITY DEFINER`).

---

## 4. Edge Function Comparison (`LIVE VERIFIED` — **DRIFT DETECTED**)

| Function | Status | Deployed Version | `verify_jwt` | Last Updated (UTC) | Parity vs. Local Source |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `dispatch-notification` | `ACTIVE` | **v8** | `false` | `2026-10-01T17:23:28Z` (`1790875408422`) | **OUT OF DATE (DRIFT)** |

### Impact of Edge Function Drift
Production `dispatch-notification` (v8, deployed `2026-10-01`) **predates commit `fc0ac74` (2026-12-18)** and does **NOT** yet include:
1. `website_feedback_internal` and `website_feedback_acknowledgement` in `ALLOWED_ANON_EVENTS` and `renderTemplate` — meaning the live **Floating Feedback Widget** will currently receive `403 Forbidden` from production `dispatch-notification` until v9 is deployed.
2. Server-enforced anti-relay override (`website_feedback_internal` → `info@zakeemsolutions.com`) and `reply_to` support in `sendViaResend`.
3. `allowCustomBody = Boolean(isAdmin)` guard and `escapeHtml` sanitization.
4. `mobileNumber` and `trainingMode` (`Online` / `Onsite`) fields in `it_training_internal_notification` and `it_training_applicant_confirmation` templates.

---

## 5. Storage (`training-passports`) & RLS Status (`LIVE VERIFIED`)

- **Bucket:** `training-passports`
  - `public`: **`false`** (Private — verified)
  - `file_size_limit`: **`2097152`** (2 MB — verified)
  - `allowed_mime_types`: **`["image/jpeg", "image/png", "image/webp"]`** (verified)
- **Live RLS Policies on `storage.objects`:**
  1. `Applicants can upload passport photo once` — `INSERT` for `{anon, authenticated}` with `WITH CHECK ((bucket_id = 'training-passports') AND (name ~~ 'applications/%'))`
  2. `Admins can view training passport photos` — `SELECT` for `{authenticated}` with `USING ((bucket_id = 'training-passports') AND is_admin())`
  3. `Admins can manage training passport photos` — `DELETE` for `{authenticated}` with `USING ((bucket_id = 'training-passports') AND is_admin())`
- **Live RLS Policies on Training Tables:**
  - `public.training_applications`: Public `INSERT`, Admin `ALL` (`is_admin()`).
  - `public.training_student_id_sequences`: Admin `ALL` (`is_admin()`).
  - `public.website_feedback_submissions`: Admin `ALL` (`is_admin()`).

---

## 6. Email Configuration Status (`LIVE VERIFIED` — Secret Names Only)

Verified present in `atrevctosjcimszirdcc` Edge Function secrets (zero secret values read or logged):
- `OUTBOUND_FROM_EMAIL` — **PRESENT**
- `RESEND_API_KEY` — **PRESENT**
- `SUPABASE_URL` — **PRESENT**
- `SUPABASE_ANON_KEY` — **PRESENT**
- `SUPABASE_SERVICE_ROLE_KEY` — **PRESENT**
- `SUPABASE_DB_URL`, `SUPABASE_JWKS`, `SUPABASE_PUBLISHABLE_KEYS`, `SUPABASE_SECRET_KEYS` — **PRESENT**

No secret changes are required.

---

## 7. Remaining Drift Summary

| # | Area | Drift Description | Severity |
| :--- | :--- | :--- | :---: |
| 1 | **Edge Function (`dispatch-notification`)** | Production is at **v8** (`2026-10-01`); local source has `fc0ac74` feedback templates, anti-relay guard, `replyTo`, and `mobileNumber`/`trainingMode` training templates. | **P1** |
| 2 | **Migration History Ledger (`schema_migrations`)** | `20261218000000` DDL is already live in production, but `20261218000000` is missing from `supabase_migrations.schema_migrations`. | **P2** |
| 3 | **Local CLI TLS & Token / MCP Org** | Local `supabase.exe` needs Windows Root CA PEM (`SSL_CERT_FILE`) + rotated PAT; `supabase_mcp` is pointed at wrong org (`zakeemsolutions-2`). | **P2** |

---

## 8. Exact Production Operations Required (Awaiting Separate Explicit CTO Authorization)

1. **Deploy Updated `dispatch-notification` Edge Function (v8 → v9):**
   - Deploy `supabase/functions/dispatch-notification/index.ts` to `atrevctosjcimszirdcc` (`--no-verify-jwt` to preserve existing `verify_jwt: false` public-anon routing with in-function `ALLOWED_ANON_EVENTS` enforcement).
2. **Synchronize Migration History Ledger (Zero DDL Risk):**
   - Mark `20261218000000` as applied in `supabase_migrations.schema_migrations` (`supabase migration repair --status applied 20261218000000`), since all DDL objects are already live and verified.
3. **Post-Deploy Controlled Smoke Test:**
   - Submit 1 controlled website feedback message → verify delivery to `info@zakeemsolutions.com` + automatic visitor acknowledgement via Resend.
   - Verify training submission email includes `mobileNumber` and `trainingMode`.

---

## 9. P0–P3 Classification

- **P0 (Blocker / Security Vulnerability / Data Loss):** **0** (Database schema, private `training-passports` bucket, RLS policies, Student ID RPC, and Resend secrets are all live and properly secured!)
- **P1 (Critical Functional Drift):** **1** — `dispatch-notification` v8 in production does not yet serve `website_feedback_*` templates or updated `mobileNumber`/`trainingMode` training emails.
- **P2 (Operational Drift):** **2** — `20261218000000` missing from `supabase_migrations.schema_migrations`; local CLI TLS CA + MCP org configuration.
- **P3 (Minor):** **0**

---

## 10. CTO Recommendation

1. **Rotate the Personal Access Token** used in this session for security hygiene.
2. **Authorize deploying `dispatch-notification` (v9)** to `atrevctosjcimszirdcc` (preserving `verify_jwt: false`) and **recording `20261218000000` in `schema_migrations`** to eliminate the remaining P1/P2 drift.
3. Run the controlled live Resend smoke test for the Floating Feedback Widget and Training emails immediately after deployment.

**STOPPED AT CTO GATE — ZERO PRODUCTION MODIFICATIONS EXECUTED.**
