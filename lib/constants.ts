/**
 * Application Status Types
 */
export const APPLICATION_STATUSES = {
    APPLIED: "applied",
    INTERVIEW: "interview",
    OFFER: "offer",
    ACCEPTED: "accepted",
    REJECTED: "rejected",
    WITHDRAWN: "withdrawn",
} as const;

export type ApplicationStatus =
    (typeof APPLICATION_STATUSES)[keyof typeof APPLICATION_STATUSES];

/**
 * Work Arrangement Types
 */
export const WORK_ARRANGEMENTS = {
    REMOTE: "remote",
    HYBRID: "hybrid",
    ONSITE: "onsite",
} as const;

export type WorkArrangement =
    (typeof WORK_ARRANGEMENTS)[keyof typeof WORK_ARRANGEMENTS];

/**
 * Position Levels
 */
export const POSITION_LEVELS = {
    INTERN: "Intern",
    JUNIOR: "Junior",
    MID: "Mid-Level",
    SENIOR: "Senior",
    LEAD: "Lead",
    MANAGER: "Manager",
    DIRECTOR: "Director",
    VP: "VP",
    C_SUITE: "C-Suite",
} as const;

/**
 * Departments
 */
export const DEPARTMENTS = [
    "Engineering",
    "Product",
    "Design",
    "Data Science",
    "Sales",
    "Marketing",
    "Operations",
    "Finance",
    "HR",
    "Customer Success",
    "Legal",
    "Other",
] as const;

/**
 * Application Methods
 */
export const APPLICATION_METHODS = [
    "LinkedIn",
    "Company Website",
    "Job Board",
    "Recruiter",
    "Referral",
    "Email",
    "Other",
] as const;

/**
 * Document Types
 */
export const DOCUMENT_TYPES = {
    RESUME: "resume",
    COVER_LETTER: "cover_letter",
    CERTIFICATE: "certificate",
    PORTFOLIO: "portfolio",
    OTHER: "other",
} as const;

export type DocumentType =
    (typeof DOCUMENT_TYPES)[keyof typeof DOCUMENT_TYPES];

/**
 * Status Colors for UI
 */
export const STATUS_COLORS: Record<ApplicationStatus, string> = {
    applied: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    interview:
        "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
    offer: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
    accepted: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300",
    rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    withdrawn: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
};

/**
 * Status Icons (Lucide icon names)
 */
export const STATUS_ICONS: Record<ApplicationStatus, string> = {
    applied: "SendHorizontal",
    interview: "Users",
    offer: "Gift",
    accepted: "CheckCircle2",
    rejected: "XCircle",
    withdrawn: "MinusCircle",
};

/**
 * Priority Levels
 */
export const PRIORITY_LEVELS = {
    LOW: 1,
    MEDIUM: 5,
    HIGH: 8,
    URGENT: 10,
} as const;

/**
 * Theme Options
 */
export const THEMES = {
    LIGHT: "light",
    DARK: "dark",
    SYSTEM: "system",
} as const;

export type Theme = (typeof THEMES)[keyof typeof THEMES];

/**
 * Currencies
 */
export const CURRENCIES = [
    "USD",
    "EUR",
    "GBP",
    "CAD",
    "AUD",
    "JPY",
    "CNY",
    "INR",
] as const;

export type Currency = (typeof CURRENCIES)[number];
