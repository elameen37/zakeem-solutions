/**
 * Zakeem Solutions — Website Feedback Submission Service
 * Reuses existing dispatch-notification infrastructure with rate limiting,
 * honeypot bot protection, input sanitization, and duplicate-submit protection.
 */

import {
  dispatchWebsiteFeedbackNotifications,
  sanitizeEmailHeaderValue,
} from "@/lib/notificationService";
import { recordAuditEvent } from "@/lib/auditTelemetry";
import { isValidEmailAddress, sanitizeInput } from "@/lib/trainingValidation";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export const FEEDBACK_CATEGORIES = [
  "General Feedback",
  "Website Experience",
  "Product Enquiry",
  "Bug Report",
  "Feature Suggestion",
  "Other",
] as const;

export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export interface FeedbackFormPayload {
  name: string;
  email: string;
  category: FeedbackCategory;
  message: string;
  pageContext?: string;
  honeypot?: string;
}

export interface FeedbackValidationErrors {
  name?: string;
  email?: string;
  category?: string;
  message?: string;
  general?: string;
}

export interface FeedbackSubmissionResult {
  success: boolean;
  referenceId?: string;
  internalDelivered?: boolean;
  acknowledgementDelivered?: boolean;
  error?: string;
}

export type FeedbackDeliveryStatus = "queued" | "delivered" | "partial" | "failed";

export interface WebsiteFeedbackRecord {
  id: string;
  referenceId: string;
  category: FeedbackCategory | string;
  pageContext: string | null;
  deliveryStatus: FeedbackDeliveryStatus;
  internalDelivered: boolean;
  acknowledgementDelivered: boolean;
  errorSummary: string | null;
  createdAt: string;
}

/**
 * Fetches website feedback delivery logs for authorized administrators.
 * Protected server-side by RLS (public.is_admin()).
 */
export async function fetchAdminFeedbackSubmissions(): Promise<{
  data: WebsiteFeedbackRecord[];
  error?: string;
}> {
  if (!isSupabaseConfigured() || !supabase) {
    return { data: [], error: "Supabase database is not configured in this environment." };
  }

  try {
    const { data, error } = await supabase
      .from("website_feedback_submissions")
      .select(
        "id, reference_id, category, page_context, delivery_status, internal_delivered, acknowledgement_delivered, error_summary, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      return { data: [], error: error.message || "Unable to load website feedback records." };
    }

    const mapped: WebsiteFeedbackRecord[] = (data || []).map((row: any) => ({
      id: row.id,
      referenceId: row.reference_id,
      category: row.category,
      pageContext: row.page_context ?? null,
      deliveryStatus: (row.delivery_status || "queued") as FeedbackDeliveryStatus,
      internalDelivered: Boolean(row.internal_delivered),
      acknowledgementDelivered: Boolean(row.acknowledgement_delivered),
      errorSummary: row.error_summary ?? null,
      createdAt: row.created_at,
    }));

    return { data: mapped };
  } catch (err: any) {
    return { data: [], error: err?.message || "Unexpected error loading feedback submissions." };
  }
}

/**
 * Updates a feedback delivery log entry directly in public.website_feedback_submissions (admin only via RLS).
 */
export async function updateAdminFeedbackSubmission(
  id: string,
  updates: {
    category?: FeedbackCategory;
    deliveryStatus?: FeedbackDeliveryStatus;
    internalDelivered?: boolean;
    acknowledgementDelivered?: boolean;
    errorSummary?: string | null;
  }
): Promise<{
  success: boolean;
  data?: WebsiteFeedbackRecord;
  error?: string;
}> {
  if (!isSupabaseConfigured() || !supabase) {
    return { success: false, error: "Supabase database is not configured." };
  }

  try {
    const dbPayload: Record<string, unknown> = {};
    if (updates.category !== undefined) dbPayload.category = updates.category;
    if (updates.deliveryStatus !== undefined) dbPayload.delivery_status = updates.deliveryStatus;
    if (updates.internalDelivered !== undefined) dbPayload.internal_delivered = updates.internalDelivered;
    if (updates.acknowledgementDelivered !== undefined) {
      dbPayload.acknowledgement_delivered = updates.acknowledgementDelivered;
    }
    if (updates.errorSummary !== undefined) {
      const cleaned = (updates.errorSummary || "").trim();
      dbPayload.error_summary = cleaned.length > 0 ? cleaned.slice(0, 240) : null;
    }

    const { data, error } = await supabase
      .from("website_feedback_submissions")
      .update(dbPayload)
      .eq("id", id)
      .select(
        "id, reference_id, category, page_context, delivery_status, internal_delivered, acknowledgement_delivered, error_summary, created_at"
      )
      .single();

    if (error || !data) {
      return { success: false, error: error?.message || "Unable to update feedback record." };
    }

    return {
      success: true,
      data: {
        id: data.id,
        referenceId: data.reference_id,
        category: data.category,
        pageContext: data.page_context ?? null,
        deliveryStatus: (data.delivery_status || "queued") as FeedbackDeliveryStatus,
        internalDelivered: Boolean(data.internal_delivered),
        acknowledgementDelivered: Boolean(data.acknowledgement_delivered),
        errorSummary: data.error_summary ?? null,
        createdAt: data.created_at,
      },
    };
  } catch (err: any) {
    return { success: false, error: err?.message || "Unexpected error updating feedback record." };
  }
}

/**
 * Removes a feedback delivery log entry (admin only via RLS).
 */
export async function deleteAdminFeedbackSubmission(id: string): Promise<{
  success: boolean;
  error?: string;
}> {
  if (!isSupabaseConfigured() || !supabase) {
    return { success: false, error: "Supabase database is not configured." };
  }

  try {
    const { error } = await supabase
      .from("website_feedback_submissions")
      .delete()
      .eq("id", id);

    if (error) {
      return { success: false, error: error.message || "Unable to delete feedback record." };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Unexpected error deleting feedback record." };
  }
}

export const FEEDBACK_MIN_MESSAGE_LENGTH = 10;
export const FEEDBACK_MAX_MESSAGE_LENGTH = 2500;
const COOLDOWN_MS = 15_000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;

let lastFeedbackSubmitAt = 0;
const recentSubmissionTimestamps: number[] = [];

export function resetFeedbackRateLimiterForTests(): void {
  lastFeedbackSubmitAt = 0;
  recentSubmissionTimestamps.length = 0;
}

export function generateFeedbackReferenceId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `ZFB-${y}${m}-${rand}`;
}

export function validateFeedbackPayload(payload: Partial<FeedbackFormPayload>): {
  isValid: boolean;
  errors: FeedbackValidationErrors;
} {
  const errors: FeedbackValidationErrors = {};
  const cleanName = sanitizeInput(payload.name || "");
  const cleanEmail = sanitizeInput(payload.email || "");
  const cleanMsg = (payload.message || "").trim();

  if (!cleanName || cleanName.length < 2 || cleanName.length > 120) {
    errors.name = "Please enter your name (2–120 characters).";
  }

  if (!cleanEmail || !isValidEmailAddress(cleanEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!payload.category || !FEEDBACK_CATEGORIES.includes(payload.category as FeedbackCategory)) {
    errors.category = "Please select a valid feedback category.";
  }

  if (!cleanMsg || cleanMsg.length < FEEDBACK_MIN_MESSAGE_LENGTH) {
    errors.message = `Please enter at least ${FEEDBACK_MIN_MESSAGE_LENGTH} characters of feedback.`;
  } else if (cleanMsg.length > FEEDBACK_MAX_MESSAGE_LENGTH) {
    errors.message = `Message cannot exceed ${FEEDBACK_MAX_MESSAGE_LENGTH} characters.`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates, rate-limits, and dispatches website feedback to info@zakeemsolutions.com
 * plus automatic acknowledgement to the sender via existing dispatch-notification infrastructure.
 */
export async function submitWebsiteFeedback(
  payload: FeedbackFormPayload
): Promise<FeedbackSubmissionResult> {
  // 1. Honeypot anti-bot guard
  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    return {
      success: false,
      error: "Automated submission rejected.",
    };
  }

  // 2. Input validation
  const validation = validateFeedbackPayload(payload);
  if (!validation.isValid) {
    return {
      success: false,
      error: Object.values(validation.errors)[0] || "Please check all required fields.",
    };
  }

  // 3. Rate limiting (cooldown + sliding window)
  const now = Date.now();
  if (now - lastFeedbackSubmitAt < COOLDOWN_MS) {
    return {
      success: false,
      error: "Please wait a few seconds before submitting another feedback message.",
    };
  }

  while (recentSubmissionTimestamps.length > 0 && now - recentSubmissionTimestamps[0] > WINDOW_MS) {
    recentSubmissionTimestamps.shift();
  }

  if (recentSubmissionTimestamps.length >= MAX_PER_WINDOW) {
    return {
      success: false,
      error: "Feedback submission limit reached. Please try again in a few minutes.",
    };
  }

  lastFeedbackSubmitAt = now;
  recentSubmissionTimestamps.push(now);

  const referenceId = generateFeedbackReferenceId();
  const submittedAt = new Date().toISOString();
  const cleanName = sanitizeEmailHeaderValue(payload.name).slice(0, 120);
  const cleanEmail = sanitizeEmailHeaderValue(payload.email).toLowerCase().slice(0, 254);
  const cleanCategory = payload.category;
  const cleanPageContext = sanitizeEmailHeaderValue(payload.pageContext || "/").slice(0, 200);
  const cleanMessage = payload.message.replace(/\r\n/g, "\n").trim().slice(0, FEEDBACK_MAX_MESSAGE_LENGTH);

  try {
    const { internalResult, acknowledgementResult } = await dispatchWebsiteFeedbackNotifications({
      referenceId,
      name: cleanName,
      email: cleanEmail,
      category: cleanCategory,
      message: cleanMessage,
      pageContext: cleanPageContext,
      submittedAt,
    });

    const delivered = internalResult.success;

    // Sanitized telemetry (never logs raw message content)
    recordAuditEvent({
      eventType: (delivered ? "feedback.submitted" : "feedback.delivery_failed") as any,
      entityType: "notification",
      entityId: referenceId,
      metadata: {
        referenceId,
        category: cleanCategory,
        pageContext: cleanPageContext,
        internalDelivered: internalResult.success,
        acknowledgementDelivered: acknowledgementResult.success,
      },
    });

    if (!delivered) {
      return {
        success: false,
        referenceId,
        internalDelivered: false,
        acknowledgementDelivered: acknowledgementResult.success,
        error:
          "We could not complete email delivery at this moment. Please try again shortly or email info@zakeemsolutions.com directly.",
      };
    }

    return {
      success: true,
      referenceId,
      internalDelivered: internalResult.success,
      acknowledgementDelivered: acknowledgementResult.success,
    };
  } catch {
    return {
      success: false,
      referenceId,
      internalDelivered: false,
      acknowledgementDelivered: false,
      error: "Unable to send feedback right now. Please try again later.",
    };
  }
}
