import { z } from "zod";

/**
 * Application Form Validation Schema
 */
export const applicationFormSchema = z.object({
    companyName: z.string().min(1, "Company name is required"),
    jobTitle: z.string().min(1, "Job title is required"),
    positionLevel: z.string().optional(),
    department: z.string().optional(),
    jobUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    applicationMethod: z.string().optional(),
    status: z.string(),
    location: z.string().optional(),
    workArrangement: z.enum(["remote", "hybrid", "onsite"]).optional(),
    salary: z
        .object({
            offered: z.number().optional(),
            currency: z.string().default("USD"),
        })
        .optional(),
    notes: z.string().optional(),
    tags: z.array(z.string()).optional(),
    priority: z.number().min(1).max(10).optional(),
    appliedAt: z.number().optional(),
});

export type ApplicationFormData = z.infer<typeof applicationFormSchema>;

/**
 * User Profile Validation Schema
 */
export const userProfileSchema = z.object({
    fullName: z.string().min(1, "Name is required"),
    bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
    location: z.string().optional(),
    phone: z.string().optional(),
    linkedIn: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    github: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    portfolio: z.string().url("Must be a valid URL").optional().or(z.literal("")),
    targetJobTitles: z.array(z.string()).optional(),
    salaryRange: z
        .object({
            min: z.number().min(0),
            max: z.number().min(0),
            currency: z.string().default("USD"),
        })
        .optional(),
});

export type UserProfileData = z.infer<typeof userProfileSchema>;

/**
 * Document Upload Validation Schema
 */
export const documentUploadSchema = z.object({
    name: z.string().min(1, "Document name is required"),
    type: z.enum(["resume", "cover_letter", "certificate", "portfolio", "other"]),
    tags: z.array(z.string()).optional(),
    isCurrent: z.boolean().optional(),
});

export type DocumentUploadData = z.infer<typeof documentUploadSchema>;

/**
 * Interview Schedule Validation Schema
 */
export const interviewScheduleSchema = z.object({
    type: z.string().min(1, "Interview type is required"),
    scheduledAt: z.number().optional(),
    notes: z.string().optional(),
    interviewers: z.array(z.string()).optional(),
});

export type InterviewScheduleData = z.infer<typeof interviewScheduleSchema>;

/**
 * Contact Information Validation Schema
 */
export const contactSchema = z.object({
    name: z.string().min(1, "Contact name is required"),
    email: z.string().email("Must be a valid email").optional().or(z.literal("")),
    role: z.string().optional(),
});

export type ContactData = z.infer<typeof contactSchema>;

/**
 * File Upload Validation
 */
export const fileUploadSchema = z.object({
    file: z
        .instanceof(File)
        .refine((file) => file.size <= 5 * 1024 * 1024, {
            message: "File size must be less than 5MB",
        })
        .refine(
            (file) =>
                [
                    "application/pdf",
                    "application/msword",
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                ].includes(file.type),
            {
                message: "File must be PDF, DOC, or DOCX",
            }
        ),
});

/**
 * Settings Form Validation Schema
 */
export const settingsSchema = z.object({
    theme: z.enum(["light", "dark", "system"]),
    emailNotifications: z.boolean(),
    pushNotifications: z.boolean(),
});

export type SettingsData = z.infer<typeof settingsSchema>;
