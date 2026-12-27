export const COURSE_CATEGORIES = [
  "Compliance",
  "Information security",
  "Health and safety",
  "People and culture",
  "Customer service",
  "Operations",
] as const;

export const INDUSTRIES = [
  "Banking and finance",
  "Healthcare",
  "Manufacturing",
  "Retail",
  "Technology",
  "Training provider",
] as const;

export const PAGE_SIZES = [10, 20, 50] as const;

/** Files that can be attached to an activity, or handed in by a learner. */
export const UPLOAD_EXTENSIONS = [
  ".pdf", ".docx", ".pptx", ".xlsx", ".csv", ".txt", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".mp4", ".webm",
] as const;
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
