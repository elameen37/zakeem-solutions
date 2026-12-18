/**
 * Zakeem Solutions — IT Training Application Validation & Sanitization
 * Enforces applicant biodata, international mobile number normalization (Nigeria-friendly +234),
 * authoritative course catalogue validation, online/onsite mode, and passport photograph guardrails.
 */

import {
  TRAINING_COURSES,
  TRAINING_DAYS,
  TRAINING_MODES,
  TrainingApplicationPayload,
  TrainingCourse,
  TrainingDay,
  TrainingMode,
} from "@/types/training";

export interface TrainingValidationErrors {
  applicantType?: string;
  fullName?: string;
  email?: string;
  organizationName?: string;
  businessEmail?: string;
  mobileNumber?: string;
  course?: string;
  trainingMode?: string;
  customTrainingRequest?: string;
  preferredStartDate?: string;
  trainingDays?: string;
  preferredTime?: string;
  passportPhoto?: string;
  acknowledgementAccepted?: string;
  general?: string;
}

export const PASSPORT_ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const PASSPORT_ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;
export const PASSPORT_MAX_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const PASSPORT_MIN_DIMENSION_PX = 150;
export const PASSPORT_MAX_DIMENSION_PX = 4000;

export function sanitizeInput(val: string): string {
  if (!val || typeof val !== "string") return "";
  return val.replace(/[\r\n\t]+/g, " ").replace(/%0[ad]/gi, " ").trim();
}

export function isValidEmailAddress(email: string): boolean {
  if (!email || typeof email !== "string") return false;
  const clean = sanitizeInput(email);
  if (clean.length < 5 || clean.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
}

/**
 * Normalizes a phone number into E.164-like format.
 * Nigeria-friendly default: local 11-digit numbers starting with 0 (e.g. 08031234567)
 * or 10-digit numbers starting with 7/8/9 are normalized to +234XXXXXXXXXX.
 * International numbers with + or 00 prefix are preserved as +<digits>.
 */
export function normalizeMobileNumber(raw: string, defaultCountryCode = "+234"): string {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = sanitizeInput(raw);
  if (!trimmed) return "";

  const hasPlus = trimmed.startsWith("+");
  const startsWithDoubleZero = trimmed.startsWith("00");
  const digitsOnly = trimmed.replace(/\D/g, "");

  if (!digitsOnly) return "";

  if (hasPlus) {
    return `+${digitsOnly}`;
  }

  if (startsWithDoubleZero && digitsOnly.length > 4) {
    return `+${digitsOnly.slice(2)}`;
  }

  // Nigeria-friendly normalization when defaultCountryCode is +234
  const cleanPrefix = defaultCountryCode.replace(/\D/g, "") || "234";

  if (cleanPrefix === "234") {
    // 08031234567 -> +2348031234567
    if (digitsOnly.length === 11 && digitsOnly.startsWith("0")) {
      return `+234${digitsOnly.slice(1)}`;
    }
    // 8031234567 -> +2348031234567
    if (digitsOnly.length === 10 && /^[789]/.test(digitsOnly)) {
      return `+234${digitsOnly}`;
    }
    // 2348031234567 -> +2348031234567
    if (digitsOnly.length === 13 && digitsOnly.startsWith("234")) {
      return `+${digitsOnly}`;
    }
  }

  // Already includes default country code without +
  if (digitsOnly.startsWith(cleanPrefix) && digitsOnly.length >= cleanPrefix.length + 7) {
    return `+${digitsOnly}`;
  }

  // Strip leading 0 and prepend default country code
  const localDigits = digitsOnly.startsWith("0") ? digitsOnly.slice(1) : digitsOnly;
  return `+${cleanPrefix}${localDigits}`;
}

/**
 * Validates normalized international mobile numbers (E.164: + followed by 8–15 digits).
 */
export function isValidMobileNumber(raw: string, defaultCountryCode = "+234"): boolean {
  const normalized = normalizeMobileNumber(raw, defaultCountryCode);
  if (!normalized) return false;
  // Standard ITU-T E.164 length is 8 to 15 digits after '+'
  if (!/^\+[1-9]\d{7,14}$/.test(normalized)) return false;
  // Extra guard for Nigerian numbers: +234 followed by 10 digits (total 13 digits)
  if (normalized.startsWith("+234") && normalized.length !== 14) {
    return false;
  }
  return true;
}

/**
 * Validates a passport photograph file metadata (MIME type, extension, size).
 */
export function validatePassportPhotoMeta(meta: {
  name: string;
  type: string;
  size: number;
  width?: number;
  height?: number;
}): { isValid: boolean; error?: string } {
  const lowerName = (meta.name || "").toLowerCase().trim();
  const hasValidExt = PASSPORT_ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasValidExt) {
    return {
      isValid: false,
      error: "Unsupported file extension. Please upload a JPEG, PNG, or WebP passport photograph.",
    };
  }

  if (!PASSPORT_ALLOWED_MIME_TYPES.includes(meta.type as (typeof PASSPORT_ALLOWED_MIME_TYPES)[number])) {
    return {
      isValid: false,
      error: "Invalid image format. Only JPEG, PNG, and WebP photographs are accepted.",
    };
  }

  if (typeof meta.size !== "number" || meta.size <= 0) {
    return {
      isValid: false,
      error: "Selected photograph appears to be empty.",
    };
  }

  if (meta.size > PASSPORT_MAX_SIZE_BYTES) {
    return {
      isValid: false,
      error: "Passport photograph exceeds the 2 MB maximum file size limit.",
    };
  }

  if (typeof meta.width === "number" && typeof meta.height === "number") {
    if (meta.width < PASSPORT_MIN_DIMENSION_PX || meta.height < PASSPORT_MIN_DIMENSION_PX) {
      return {
        isValid: false,
        error: `Photograph resolution is too low (minimum ${PASSPORT_MIN_DIMENSION_PX}×${PASSPORT_MIN_DIMENSION_PX}px).`,
      };
    }
    if (meta.width > PASSPORT_MAX_DIMENSION_PX || meta.height > PASSPORT_MAX_DIMENSION_PX) {
      return {
        isValid: false,
        error: `Photograph resolution is too large (maximum ${PASSPORT_MAX_DIMENSION_PX}×${PASSPORT_MAX_DIMENSION_PX}px).`,
      };
    }
  }

  return { isValid: true };
}

export function getLagosTodayIsoDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function generateTrainingReferenceId(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const randomSeg = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ZIT-${year}${month}-${randomSeg}`;
}

/**
 * Adds exactly 1 calendar year to an ISO date/timestamp without assuming 365 days.
 * Handles leap day (Feb 29 -> Feb 28 of following year) deterministically.
 */
export function addOneCalendarYear(issueDate: Date): Date {
  const year = issueDate.getUTCFullYear();
  const month = issueDate.getUTCMonth();
  const day = issueDate.getUTCDate();
  const hours = issueDate.getUTCHours();
  const minutes = issueDate.getUTCMinutes();
  const seconds = issueDate.getUTCSeconds();
  const ms = issueDate.getUTCMilliseconds();

  const targetYear = year + 1;
  // Last day of target month in targetYear
  const lastDayOfMonth = new Date(Date.UTC(targetYear, month + 1, 0)).getUTCDate();
  const clampedDay = Math.min(day, lastDayOfMonth);

  return new Date(Date.UTC(targetYear, month, clampedDay, hours, minutes, seconds, ms));
}

export function validateTrainingApplication(
  data: Partial<TrainingApplicationPayload>
): {
  isValid: boolean;
  errors: TrainingValidationErrors;
} {
  const errors: TrainingValidationErrors = {};

  // 1. Participant Type
  if (!data.applicantType || !["individual", "organization"].includes(data.applicantType)) {
    errors.applicantType = "Please select whether you are applying as an Individual or an Organization.";
  }

  // 2. Biodata
  if (data.applicantType === "individual") {
    const cleanName = sanitizeInput(data.fullName || "");
    if (!cleanName || cleanName.length < 2) {
      errors.fullName = "Full name is required (minimum 2 characters).";
    }

    const cleanEmail = sanitizeInput(data.email || "");
    if (!cleanEmail || !isValidEmailAddress(cleanEmail)) {
      errors.email = "A valid email address is required.";
    }
  } else if (data.applicantType === "organization") {
    const cleanOrg = sanitizeInput(data.organizationName || "");
    if (!cleanOrg || cleanOrg.length < 2) {
      errors.organizationName = "Organization name is required (minimum 2 characters).";
    }

    const cleanBizEmail = sanitizeInput(data.businessEmail || "");
    if (!cleanBizEmail || !isValidEmailAddress(cleanBizEmail)) {
      errors.businessEmail = "A valid business email address is required.";
    }
  }

  // 2B. Mobile Number (Required for all applicants)
  const cleanMobile = sanitizeInput(data.mobileNumber || "");
  if (!cleanMobile) {
    errors.mobileNumber = "Mobile number is required.";
  } else if (!isValidMobileNumber(cleanMobile)) {
    errors.mobileNumber =
      "Please enter a valid mobile number (e.g. +234 803 123 4567 or international format with country code).";
  }

  // 3. Course Selection
  if (!data.course || !TRAINING_COURSES.includes(data.course as TrainingCourse)) {
    errors.course = "Please select a valid IT training course.";
  } else if (data.course === "Customized Training") {
    const customReq = sanitizeInput(data.customTrainingRequest || "");
    if (!customReq || customReq.length < 5) {
      errors.customTrainingRequest = "Please describe what training you or your organization needs.";
    }
  }

  // 3B. Training Mode (Online / Onsite)
  if (!data.trainingMode || !TRAINING_MODES.includes(data.trainingMode as TrainingMode)) {
    errors.trainingMode = "Please select your preferred training mode (Online or Onsite).";
  }

  // 4. Training Schedule
  if (!data.preferredStartDate) {
    errors.preferredStartDate = "Please select a preferred start date.";
  } else {
    const today = getLagosTodayIsoDate();
    if (data.preferredStartDate < today) {
      errors.preferredStartDate = "Preferred start date cannot be in the past.";
    }
  }

  // Training Days: EXACTLY 3 days per week
  if (!data.trainingDays || !Array.isArray(data.trainingDays) || data.trainingDays.length !== 3) {
    errors.trainingDays = "Please select exactly 3 training days.";
  } else {
    const allValidDays = data.trainingDays.every((d) => TRAINING_DAYS.includes(d as TrainingDay));
    if (!allValidDays) {
      errors.trainingDays = "Invalid training day selection.";
    }
  }

  // Preferred Training Time
  const cleanTime = sanitizeInput(data.preferredTime || "");
  if (!cleanTime) {
    errors.preferredTime = "Please select your preferred training time.";
  }

  // 4B. Passport Photograph (optional metadata validation if provided)
  if (data.passportPhotoFile) {
    const photoCheck = validatePassportPhotoMeta({
      name: data.passportPhotoFile.name,
      type: data.passportPhotoFile.type,
      size: data.passportPhotoFile.size,
    });
    if (!photoCheck.isValid) {
      errors.passportPhoto = photoCheck.error;
    }
  }

  // 5. Acknowledgement & Agreement
  if (data.acknowledgementAccepted !== true) {
    errors.acknowledgementAccepted = "You must acknowledge and agree to the training terms before submitting.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
