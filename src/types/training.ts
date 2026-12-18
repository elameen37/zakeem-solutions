/**
 * Zakeem Solutions — IT Training Application Type Definitions
 * Authoritative types consumed across public registration, printable form,
 * Admin Training Desk, CRM contact linking, and Student ID workflows.
 */

import { AUTHORITATIVE_TRAINING_COURSE_TITLES } from "@/data/trainingCourses";

export type ApplicantType = "individual" | "organization";

export const TRAINING_COURSES = AUTHORITATIVE_TRAINING_COURSE_TITLES;

export type TrainingCourse = (typeof TRAINING_COURSES)[number];

export const TRAINING_MODES = ["online", "onsite"] as const;
export type TrainingMode = (typeof TRAINING_MODES)[number];

export const TRAINING_CRM_CONTACT_ROLES = [
  "applicant",
  "decision_maker",
  "organization_representative",
  "training_coordinator",
  "other",
] as const;
export type TrainingCrmContactRole = (typeof TRAINING_CRM_CONTACT_ROLES)[number];

export const TRAINING_CRM_CONTACT_ROLE_LABELS: Record<TrainingCrmContactRole, string> = {
  applicant: "Applicant",
  decision_maker: "Decision Maker",
  organization_representative: "Organization Representative",
  training_coordinator: "Training Coordinator",
  other: "Other Contact",
};

export const TRAINING_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type TrainingDay = (typeof TRAINING_DAYS)[number];

export interface TrainingApplicationFormValues {
  applicantType: ApplicantType;
  fullName: string;
  email: string;
  organizationName: string;
  businessEmail: string;
  mobileNumber: string;
  course: TrainingCourse | "";
  trainingMode: TrainingMode | "";
  customTrainingRequest: string;
  preferredStartDate: string;
  trainingDays: TrainingDay[];
  sessionDurationMinutes: number; // Always 120 (2 hours)
  preferredTime: string; // e.g. "10:00"
  timezone: string; // "Africa/Lagos"
  acknowledgementAccepted: boolean;
  honeypot?: string;
}

export interface TrainingApplicationPayload {
  applicantType: ApplicantType;
  fullName?: string;
  email?: string;
  organizationName?: string;
  businessEmail?: string;
  mobileNumber: string;
  course: TrainingCourse;
  trainingMode: TrainingMode;
  customTrainingRequest?: string;
  preferredStartDate: string;
  trainingDays: TrainingDay[];
  sessionDurationMinutes: number;
  preferredTime: string;
  timezone: string;
  acknowledgementAccepted: boolean;
  passportPhotoPath?: string;
  passportPhotoMime?: string;
  passportPhotoSizeBytes?: number;
  passportPhotoFile?: File | null;
  applicationReference?: string;
  honeypot?: string;
}

export type TrainingApplicationStatus =
  | "submitted"
  | "in_review"
  | "confirmed"
  | "fully_admitted"
  | "cancelled";

export const VALID_TRAINING_STATUS_TRANSITIONS: Record<
  TrainingApplicationStatus,
  TrainingApplicationStatus[]
> = {
  submitted: ["in_review", "confirmed", "cancelled"],
  in_review: ["confirmed", "cancelled"],
  confirmed: ["fully_admitted", "cancelled"],
  fully_admitted: [], // Terminal — strictly required for Student ID generation
  cancelled: [], // Terminal
};

export interface TrainingApplicationRecord extends Omit<TrainingApplicationPayload, "passportPhotoFile"> {
  id: string;
  applicationReference: string;
  acknowledgementAcceptedAt: string;
  status: TrainingApplicationStatus;
  crmLeadId?: string;
  crmOrganizationId?: string;
  crmContactId?: string;
  crmContactRole?: TrainingCrmContactRole;
  crmLinkedAt?: string;
  crmLinkedBy?: string;
  cancellationReason?: string;
  adminNotes?: string;
  reviewedAt?: string;
  confirmedAt?: string;
  fullyAdmittedAt?: string;
  cancelledAt?: string;
  studentId?: string;
  studentIdIssuedAt?: string;
  studentIdExpiresAt?: string;
  studentIdIssuedBy?: string;
  createdAt: string;
  updatedAt: string;
  // CRM expansion metadata (if joined)
  crmOrganizationName?: string;
  crmContactName?: string;
  crmContactEmail?: string;
  crmContactJobTitle?: string;
  crmLeadStatus?: string;
  // Local-only preview fallback when DB storage is unavailable
  passportPhotoPreviewDataUrl?: string;
}

export interface TrainingSubmissionResult {
  success: boolean;
  applicationReference?: string;
  record?: TrainingApplicationRecord;
  error?: string;
  crmLeadId?: string;
  crmOrganizationId?: string;
  crmContactId?: string;
  internalEmailDispatched?: boolean;
  applicantEmailDispatched?: boolean;
}

export interface TrainingApplicationFilter {
  applicantType?: "all" | ApplicantType;
  status?: "all" | TrainingApplicationStatus;
  course?: "all" | TrainingCourse;
  trainingMode?: "all" | TrainingMode;
  crmStatus?: "all" | "linked" | "unlinked";
  search?: string;
  startDateFrom?: string;
  startDateTo?: string;
}

export interface TrainingKPIStats {
  totalApplications: number;
  submitted: number;
  inReview: number;
  confirmed: number;
  fullyAdmitted: number;
  cancelled: number;
  organizations: number;
  individuals: number;
}

export interface TrainingCrmCandidateMatch {
  contactId: string;
  fullName: string;
  email: string;
  phone?: string | null;
  jobTitle?: string | null;
  organizationId?: string | null;
  organizationName?: string | null;
  isPrimary?: boolean;
  matchReason: "exact_email" | "normalized_phone" | "organization_domain" | "organization_name";
}
