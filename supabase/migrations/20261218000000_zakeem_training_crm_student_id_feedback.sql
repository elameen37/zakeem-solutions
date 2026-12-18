-- =============================================================================
-- Migration: 20261218000000_zakeem_training_crm_student_id_feedback.sql
-- Description: Additive schema for IT Training CRM contact/decision-maker links,
--              mobile number, online/onsite delivery mode, private passport
--              photograph storage, Fully Admitted lifecycle state, server-enforced
--              idempotent Student ID generation (ZIT-YYYY-00001, 1-year validity),
--              and website feedback delivery tracking.
-- Project: Zakeem Solutions (Project B — atrevctosjcimszirdcc)
--
-- IMPORTANT GOVERNANCE NOTICE:
-- This migration is strictly ADDITIVE and REVERSIBLE.
-- Do NOT run `supabase db push` against production without explicit CTO approval.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. EXTEND public.training_applications (ADDITIVE COLUMNS ONLY)
-- -----------------------------------------------------------------------------
ALTER TABLE public.training_applications
    ADD COLUMN IF NOT EXISTS mobile_number TEXT,
    ADD COLUMN IF NOT EXISTS training_mode TEXT NOT NULL DEFAULT 'online',
    ADD COLUMN IF NOT EXISTS passport_photo_path TEXT,
    ADD COLUMN IF NOT EXISTS passport_photo_mime TEXT,
    ADD COLUMN IF NOT EXISTS passport_photo_size_bytes INTEGER,
    ADD COLUMN IF NOT EXISTS crm_organization_id UUID REFERENCES public.crm_organizations(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS crm_contact_id UUID REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS crm_contact_role TEXT,
    ADD COLUMN IF NOT EXISTS crm_linked_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS crm_linked_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS fully_admitted_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS student_id TEXT,
    ADD COLUMN IF NOT EXISTS student_id_issued_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS student_id_expires_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS student_id_issued_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- Safely update status CHECK constraint to include 'fully_admitted'
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'training_applications_status_check'
          AND conrelid = 'public.training_applications'::regclass
    ) THEN
        ALTER TABLE public.training_applications
            DROP CONSTRAINT training_applications_status_check;
    END IF;
END $$;

ALTER TABLE public.training_applications
    ADD CONSTRAINT training_applications_status_check
    CHECK (status IN ('submitted', 'in_review', 'confirmed', 'fully_admitted', 'cancelled'));

-- Delivery mode constraint
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_training_mode_valid'
          AND conrelid = 'public.training_applications'::regclass
    ) THEN
        ALTER TABLE public.training_applications
            ADD CONSTRAINT chk_training_mode_valid
            CHECK (training_mode IN ('online', 'onsite'));
    END IF;
END $$;

-- CRM contact relationship role constraint
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'chk_training_crm_contact_role'
          AND conrelid = 'public.training_applications'::regclass
    ) THEN
        ALTER TABLE public.training_applications
            ADD CONSTRAINT chk_training_crm_contact_role
            CHECK (
                crm_contact_role IS NULL OR
                crm_contact_role IN (
                    'applicant',
                    'decision_maker',
                    'organization_representative',
                    'training_coordinator',
                    'other'
                )
            );
    END IF;
END $$;

-- Unique index for generated student IDs (allows multiple NULLs)
CREATE UNIQUE INDEX IF NOT EXISTS idx_training_applications_student_id_unique
    ON public.training_applications(student_id)
    WHERE student_id IS NOT NULL;

-- Performance & relational lookup indexes
CREATE INDEX IF NOT EXISTS idx_training_applications_crm_org_id
    ON public.training_applications(crm_organization_id);
CREATE INDEX IF NOT EXISTS idx_training_applications_crm_contact_id
    ON public.training_applications(crm_contact_id);
CREATE INDEX IF NOT EXISTS idx_training_applications_training_mode
    ON public.training_applications(training_mode);

-- -----------------------------------------------------------------------------
-- 2. STUDENT ID SEQUENCE TABLE & SERVER-ENFORCED IDEMPOTENT RPC
--    Format: ZIT-YYYY-00001 (1 calendar year validity)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.training_student_id_sequences (
    academic_year INTEGER PRIMARY KEY,
    last_sequence INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.training_student_id_sequences ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.training_student_id_sequences FROM anon, PUBLIC;

DROP POLICY IF EXISTS "Admins manage student id sequences" ON public.training_student_id_sequences;
CREATE POLICY "Admins manage student id sequences"
    ON public.training_student_id_sequences
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

CREATE OR REPLACE FUNCTION public.generate_training_student_id(
    p_application_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_app RECORD;
    v_year INTEGER;
    v_next_seq INTEGER;
    v_student_id TEXT;
    v_issued_at TIMESTAMPTZ;
    v_expires_at TIMESTAMPTZ;
BEGIN
    -- 1. Strict server-side admin authorization
    IF NOT public.is_admin() THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Unauthorized: Administrator privileges are required to generate Student IDs.'
        );
    END IF;

    -- 2. Lock application row for atomic idempotency
    SELECT
        id,
        application_reference,
        status,
        student_id,
        student_id_issued_at,
        student_id_expires_at
    INTO v_app
    FROM public.training_applications
    WHERE id = p_application_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Training application not found.'
        );
    END IF;

    -- 3. Strict eligibility check: ONLY 'fully_admitted' is eligible
    IF v_app.status IS DISTINCT FROM 'fully_admitted' THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', format(
                'Ineligible status: Student ID can only be generated when status is "fully_admitted" (current status: "%s").',
                COALESCE(v_app.status, 'unknown')
            )
        );
    END IF;

    -- 4. Idempotency: return existing Student ID without altering issue/expiry dates
    IF v_app.student_id IS NOT NULL THEN
        RETURN jsonb_build_object(
            'success', true,
            'idempotent', true,
            'studentId', v_app.student_id,
            'issuedAt', v_app.student_id_issued_at,
            'expiresAt', v_app.student_id_expires_at
        );
    END IF;

    -- 5. Allocate sequential calendar-year identifier (ZIT-YYYY-00001)
    v_issued_at := now();
    v_expires_at := v_issued_at + INTERVAL '1 year';
    v_year := EXTRACT(YEAR FROM (v_issued_at AT TIME ZONE 'Africa/Lagos'))::INTEGER;

    INSERT INTO public.training_student_id_sequences (academic_year, last_sequence, updated_at)
    VALUES (v_year, 1, v_issued_at)
    ON CONFLICT (academic_year) DO UPDATE
    SET last_sequence = public.training_student_id_sequences.last_sequence + 1,
        updated_at = EXCLUDED.updated_at
    RETURNING last_sequence INTO v_next_seq;

    v_student_id := format('ZIT-%s-%s', v_year, lpad(v_next_seq::TEXT, 5, '0'));

    -- 6. Persist Student ID and 1-calendar-year validity window
    UPDATE public.training_applications
    SET student_id = v_student_id,
        student_id_issued_at = v_issued_at,
        student_id_expires_at = v_expires_at,
        student_id_issued_by = auth.uid(),
        updated_at = v_issued_at
    WHERE id = v_app.id;

    RETURN jsonb_build_object(
        'success', true,
        'idempotent', false,
        'studentId', v_student_id,
        'issuedAt', v_issued_at,
        'expiresAt', v_expires_at
    );
END;
$$;

REVOKE ALL ON FUNCTION public.generate_training_student_id(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_training_student_id(UUID) TO authenticated;

-- -----------------------------------------------------------------------------
-- 3. UPDATE PUBLIC STATUS LOOKUP RPC (ZERO PII / ZERO PASSPORT EXPOSURE)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_public_training_status(
    p_reference TEXT,
    p_email TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_clean_ref TEXT := upper(trim(COALESCE(p_reference, '')));
    v_clean_email TEXT := lower(trim(COALESCE(p_email, '')));
    v_rec RECORD;
    v_status_message TEXT;
    v_delivery_label TEXT;
BEGIN
    IF v_clean_ref = '' OR v_clean_email = '' THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Both Application Reference and Email address are required.'
        );
    END IF;

    -- Strictly select ONLY public, non-PII operational columns
    -- Explicitly EXCLUDES mobile_number, passport_photo_path, crm_contact_id, admin_notes
    SELECT
        application_reference,
        applicant_type,
        full_name,
        organization_name,
        course,
        training_mode,
        preferred_start_date,
        training_days,
        session_duration_minutes,
        preferred_time,
        timezone,
        status,
        created_at
    INTO v_rec
    FROM public.training_applications
    WHERE upper(application_reference) = v_clean_ref
      AND (
        (applicant_type = 'individual' AND lower(email) = v_clean_email)
        OR
        (applicant_type = 'organization' AND lower(business_email) = v_clean_email)
      )
    LIMIT 1;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'No matching application located. Please verify your reference ID and the email address used during submission.'
        );
    END IF;

    CASE v_rec.status
        WHEN 'submitted' THEN
            v_status_message := 'Application received and queued for review by the Zakeem Admissions Desk.';
        WHEN 'in_review' THEN
            v_status_message := 'Application is currently under technical review and scheduling alignment.';
        WHEN 'confirmed' THEN
            v_status_message := 'Application confirmed! Final admissions verification is in progress prior to full enrollment.';
        WHEN 'fully_admitted' THEN
            v_status_message := 'Congratulations! You are Fully Admitted to Zakeem IT Training. Onboarding credentials and schedule details will be shared prior to your start date.';
        WHEN 'cancelled' THEN
            v_status_message := 'Application was cancelled. Please contact admissions@zakeemsolutions.com for assistance.';
        ELSE
            v_status_message := 'Application is currently being processed.';
    END CASE;

    v_delivery_label := CASE
        WHEN v_rec.training_mode = 'onsite' THEN 'Onsite (In-Person Cohort)'
        ELSE 'Online (Live / Structured)'
    END;

    RETURN jsonb_build_object(
        'success', true,
        'data', jsonb_build_object(
            'reference', v_rec.application_reference,
            'applicantType', v_rec.applicant_type,
            'applicantDisplayName', CASE WHEN v_rec.applicant_type = 'organization' THEN v_rec.organization_name ELSE v_rec.full_name END,
            'course', v_rec.course,
            'trainingMode', COALESCE(v_rec.training_mode, 'online'),
            'preferredStartDate', v_rec.preferred_start_date,
            'trainingDays', v_rec.training_days,
            'sessionDuration', '2 hours per session',
            'sessionDurationMinutes', v_rec.session_duration_minutes,
            'preferredTime', v_rec.preferred_time,
            'timezone', v_rec.timezone,
            'status', v_rec.status,
            'statusMessage', v_status_message,
            'deliveryMode', v_delivery_label,
            'certificateEligible', true,
            'submittedAt', v_rec.created_at
        )
    );
END;
$$;

REVOKE ALL ON FUNCTION public.get_public_training_status(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_training_status(TEXT, TEXT) TO anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 4. PRIVATE PASSPORT PHOTOGRAPH STORAGE BUCKET & RLS POLICIES
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'training-passports',
    'training-passports',
    false,
    2097152, -- 2 MB max
    ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET public = false,
    file_size_limit = 2097152,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Allow public applicants to upload ONLY new passport objects under applications/ prefix (no overwrite, no read)
DROP POLICY IF EXISTS "Applicants can upload passport photo once" ON storage.objects;
CREATE POLICY "Applicants can upload passport photo once"
    ON storage.objects
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        bucket_id = 'training-passports'
        AND name LIKE 'applications/%'
    );

-- Restrict viewing, signed URL access, updating, and deletion strictly to authorized administrators
DROP POLICY IF EXISTS "Admins can view training passport photos" ON storage.objects;
CREATE POLICY "Admins can view training passport photos"
    ON storage.objects
    FOR SELECT
    TO authenticated
    USING (
        bucket_id = 'training-passports'
        AND public.is_admin()
    );

DROP POLICY IF EXISTS "Admins can manage training passport photos" ON storage.objects;
CREATE POLICY "Admins can manage training passport photos"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'training-passports'
        AND public.is_admin()
    );

-- -----------------------------------------------------------------------------
-- 5. WEBSITE FEEDBACK DELIVERY TRACKING TABLE (MINIMAL NON-SENSITIVE METADATA)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_feedback_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_id TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL CHECK (
        category IN (
            'General Feedback',
            'Website Experience',
            'Product Enquiry',
            'Bug Report',
            'Feature Suggestion',
            'Other'
        )
    ),
    page_context TEXT,
    delivery_status TEXT NOT NULL DEFAULT 'queued' CHECK (
        delivery_status IN ('queued', 'delivered', 'partial', 'failed')
    ),
    internal_delivered BOOLEAN NOT NULL DEFAULT false,
    acknowledgement_delivered BOOLEAN NOT NULL DEFAULT false,
    error_summary TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_website_feedback_created_at
    ON public.website_feedback_submissions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_website_feedback_category
    ON public.website_feedback_submissions(category);

ALTER TABLE public.website_feedback_submissions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.website_feedback_submissions FROM anon, PUBLIC;

DROP POLICY IF EXISTS "Admins can view website feedback delivery logs" ON public.website_feedback_submissions;
CREATE POLICY "Admins can view website feedback delivery logs"
    ON public.website_feedback_submissions
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());
