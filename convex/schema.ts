import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

/**
 * Convex Database Schema for Job Application Tracker
 * 
 * This schema defines all tables and their relationships for the application.
 * Convex automatically generates TypeScript types from this schema.
 */

export default defineSchema({
  /**
   * Users Table
   * Stores user profile information and preferences
   * Authentication handled by Clerk, this stores additional profile data
   */
  users: defineTable({
    clerkId: v.string(), // Clerk user ID (unique identifier)
    email: v.string(),
    fullName: v.optional(v.string()),
    profileImage: v.optional(v.string()),
    bio: v.optional(v.string()),
    location: v.optional(v.string()),
    phone: v.optional(v.string()),
    linkedIn: v.optional(v.string()),
    github: v.optional(v.string()),
    portfolio: v.optional(v.string()),
    targetJobTitles: v.optional(v.array(v.string())),
    salaryRange: v.optional(
      v.object({
        min: v.number(),
        max: v.number(),
        currency: v.string(),
      })
    ),
    preferences: v.optional(
      v.object({
        theme: v.union(v.literal("light"), v.literal("dark"), v.literal("system")),
        emailNotifications: v.boolean(),
        pushNotifications: v.boolean(),
      })
    ),
  })
    .index("by_clerk_id", ["clerkId"]) // Fast lookup by Clerk ID
    .index("by_email", ["email"]), // Fast lookup by email

  /**
   * Companies Table
   * Stores company information with caching of external API data
   */
  companies: defineTable({
    name: v.string(),
    domain: v.optional(v.string()),
    logo: v.optional(v.string()), // URL or file storage ID
    industry: v.optional(v.string()),
    size: v.optional(v.string()), // e.g., "50-500", "5000+"
    founded: v.optional(v.number()),
    headquarters: v.optional(v.string()),
    description: v.optional(v.string()),
    glassdoorRating: v.optional(v.number()),
    metadata: v.optional(v.any()), // Additional cached data from APIs
  })
    .index("by_name", ["name"])
    .index("by_domain", ["domain"]),

  /**
   * Applications Table
   * Core table storing all job application data
   */
  applications: defineTable({
    userId: v.id("users"), // Reference to user
    companyId: v.optional(v.id("companies")), // Reference to company
    companyName: v.string(), // Denormalized for quick access
    jobTitle: v.string(),
    positionLevel: v.optional(v.string()), // Junior, Mid, Senior, etc.
    department: v.optional(v.string()), // Engineering, Product, etc.
    jobUrl: v.optional(v.string()),
    applicationMethod: v.optional(v.string()), // LinkedIn, Career Site, etc.
    
    // Status tracking
    status: v.string(), // Applied, Interview, Offer, Rejected, Accepted
    statusHistory: v.array(
      v.object({
        status: v.string(),
        timestamp: v.number(),
        note: v.optional(v.string()),
      })
    ),
    
    // Compensation
    salary: v.optional(
      v.object({
        offered: v.optional(v.number()),
        negotiated: v.optional(v.number()),
        currency: v.string(),
        equity: v.optional(v.string()),
      })
    ),
    
    // Location & Work
    location: v.optional(v.string()),
    workArrangement: v.optional(
      v.union(v.literal("remote"), v.literal("hybrid"), v.literal("onsite"))
    ),
    
    // Additional information
    notes: v.optional(v.string()), // Rich text stored as HTML or markdown
    tags: v.optional(v.array(v.string())),
    priority: v.optional(v.number()), // 1-10 scale
    
    // Contacts
    contacts: v.optional(
      v.array(
        v.object({
          name: v.string(),
          email: v.optional(v.string()),
          role: v.optional(v.string()),
        })
      )
    ),
    
    // Interviews
    interviews: v.optional(
      v.array(
        v.object({
          type: v.string(), // Phone screen, Technical, etc.
          scheduledAt: v.optional(v.number()),
          completedAt: v.optional(v.number()),
          notes: v.optional(v.string()),
          interviewers: v.optional(v.array(v.string())),
        })
      )
    ),
    
    // Documents
    linkedDocuments: v.optional(v.array(v.id("documents"))),
    
    // Timestamps
    appliedAt: v.optional(v.number()),
    
  })
    .index("by_user", ["userId"])
    .index("by_user_and_status", ["userId", "status"])
    .index("by_company", ["companyId"])
    .searchIndex("search_applications", {
      searchField: "jobTitle",
      filterFields: ["userId", "status"],
    }),

  /**
   * Documents Table
   * Stores user documents (resumes, cover letters, etc.)
   */
  documents: defineTable({
    userId: v.id("users"),
    name: v.string(),
    type: v.union(
      v.literal("resume"),
      v.literal("cover_letter"),
      v.literal("certificate"),
      v.literal("portfolio"),
      v.literal("other")
    ),
    fileId: v.optional(v.id("_storage")), // Convex file storage ID
    fileUrl: v.optional(v.string()), // External URL if not using storage
    fileSize: v.optional(v.number()),
    mimeType: v.optional(v.string()),
    version: v.optional(v.number()),
    isCurrent: v.optional(v.boolean()), // For resume versions
    tags: v.optional(v.array(v.string())),
    linkedApplications: v.optional(v.array(v.id("applications"))),
    parsedData: v.optional(v.any()), // Extracted resume data
  })
    .index("by_user", ["userId"])
    .index("by_user_and_type", ["userId", "type"])
    .index("by_user_and_current", ["userId", "isCurrent"]),

  /**
   * Email Sync Table
   * Stores email account connection information
   */
  emailSync: defineTable({
    userId: v.id("users"),
    provider: v.union(v.literal("gmail"), v.literal("outlook")),
    email: v.string(),
    // Note: Access tokens should be encrypted before storage
    accessToken: v.string(),
    refreshToken: v.optional(v.string()),
    tokenExpiresAt: v.optional(v.number()),
    lastSyncAt: v.optional(v.number()),
    syncStatus: v.union(
      v.literal("active"),
      v.literal("error"),
      v.literal("disabled")
    ),
    errorMessage: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_email", ["email"]),

  /**
   * Emails Table
   * Stores metadata of job-related emails (not full email content)
   */
  emails: defineTable({
    userId: v.id("users"),
    applicationId: v.optional(v.id("applications")),
    messageId: v.string(), // External email message ID
    from: v.string(),
    subject: v.string(),
    snippet: v.optional(v.string()), // Email preview
    receivedAt: v.number(),
    detectedStatus: v.optional(v.string()),
    sentiment: v.optional(
      v.union(v.literal("positive"), v.literal("neutral"), v.literal("negative"))
    ),
    confidence: v.optional(v.number()), // 0-1 confidence in status detection
    processed: v.boolean(),
    hasAttachment: v.optional(v.boolean()),
  })
    .index("by_user", ["userId"])
    .index("by_application", ["applicationId"])
    .index("by_message_id", ["messageId"])
    .index("by_user_and_processed", ["userId", "processed"]),

  /**
   * Activity Log Table
   * Tracks user actions for analytics and audit trail
   */
  activityLog: defineTable({
    userId: v.id("users"),
    action: v.string(), // e.g., "application_created", "status_updated"
    entityType: v.optional(v.string()), // e.g., "application", "document"
    entityId: v.optional(v.string()),
    metadata: v.optional(v.any()),
    timestamp: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_timestamp", ["userId", "timestamp"]),
});
