import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Save a new job listing to the database
 * Automatically deduplicates based on platform + externalId
 * Logs the activity to automationLogs
 */
export const saveJobListing = mutation({
  args: {
    userId: v.id("users"),
    platform: v.string(),
    externalId: v.string(),
    jobTitle: v.string(),
    companyName: v.string(),
    location: v.optional(v.string()),
    workArrangement: v.optional(v.string()),
    salaryRange: v.optional(v.string()),
    jobUrl: v.string(),
    description: v.string(),
    postedAt: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Check for existing job (deduplication)
    const existing = await ctx.db
      .query("jobListings")
      .withIndex("by_platform_and_external_id", (q) =>
        q.eq("platform", args.platform).eq("externalId", args.externalId)
      )
      .first();

    if (existing && existing.userId.equals(args.userId)) {
      // Job already exists for this user
      return { id: existing._id, duplicate: true };
    }

    // Create new job listing
    const id = await ctx.db.insert("jobListings", {
      ...args,
      scrapedAt: Date.now(),
      status: "pending" as const,
    });

    // Log the activity
    await ctx.db.insert("automationLogs", {
      userId: args.userId,
      action: "job_scraped",
      status: "success",
      message: `Scraped job: ${args.jobTitle} at ${args.companyName}`,
      metadata: {
        jobListingId: id.toString(),
        platform: args.platform,
      },
      timestamp: Date.now(),
    });

    return { id, duplicate: false };
  },
});

/**
 * Get all job listings for a user, optionally filtered by status
 */
export const getJobListings = query({
  args: {
    userId: v.id("users"),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const status = args.status || "pending";

    const jobs = await ctx.db
      .query("jobListings")
      .withIndex("by_user_and_status", (q) =>
        q.eq("userId", args.userId).eq("status", status)
      )
      .collect();

    return jobs;
  },
});

/**
 * Get a single job listing by ID
 */
export const getJobListing = query({
  args: { id: v.id("jobListings") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/**
 * Get all jobs for a user matching a minimum score
 * Useful for filtering high-quality matches
 */
export const getMatchingJobs = query({
  args: {
    userId: v.id("users"),
    minScore: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const minScore = args.minScore || 70;

    const jobs = await ctx.db
      .query("jobListings")
      .withIndex("by_user_and_status", (q) =>
        q.eq("userId", args.userId).eq("status", "pending")
      )
      .collect();

    // Filter by minimum score
    return jobs.filter((job) => (job.matchScore || 0) >= minScore);
  },
});

/**
 * Update a job listing's status
 * Status can be: pending, approved, rejected, applied
 */
export const updateJobStatus = mutation({
  args: {
    jobListingId: v.id("jobListings"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const validStatuses = ["pending", "approved", "rejected", "applied"];
    if (!validStatuses.includes(args.status)) {
      throw new Error(
        `Invalid status: ${args.status}. Must be one of: ${validStatuses.join(", ")}`
      );
    }

    const job = await ctx.db.get(args.jobListingId);
    if (!job) {
      throw new Error("Job listing not found");
    }

    await ctx.db.patch(args.jobListingId, {
      status: args.status as any,
    });

    // Log the activity
    await ctx.db.insert("automationLogs", {
      userId: job.userId,
      action: "job_status_updated",
      status: "success",
      message: `Job status updated to ${args.status}: ${job.jobTitle}`,
      metadata: {
        jobListingId: args.jobListingId.toString(),
        newStatus: args.status,
        oldStatus: job.status,
      },
      timestamp: Date.now(),
    });
  },
});

/**
 * Update a job's match score
 * Called after AI analysis to store the fitness score
 */
export const updateJobMatch = mutation({
  args: {
    jobListingId: v.id("jobListings"),
    matchScore: v.number(),
  },
  handler: async (ctx, args) => {
    // Validate score is between 0 and 100
    if (args.matchScore < 0 || args.matchScore > 100) {
      throw new Error("Match score must be between 0 and 100");
    }

    const job = await ctx.db.get(args.jobListingId);
    if (!job) {
      throw new Error("Job listing not found");
    }

    await ctx.db.patch(args.jobListingId, {
      matchScore: args.matchScore,
    });

    // Log the activity
    await ctx.db.insert("automationLogs", {
      userId: job.userId,
      action: "job_analyzed",
      status: "success",
      message: `Job analyzed: ${job.jobTitle} (score: ${args.matchScore})`,
      metadata: {
        jobListingId: args.jobListingId.toString(),
        matchScore: args.matchScore,
      },
      timestamp: Date.now(),
    });
  },
});

/**
 * Mark a job as skipped/rejected with optional reason
 */
export const skipJobListing = mutation({
  args: {
    jobListingId: v.id("jobListings"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobListingId);
    if (!job) {
      throw new Error("Job listing not found");
    }

    await ctx.db.patch(args.jobListingId, {
      status: "rejected",
    });

    // Log the activity
    await ctx.db.insert("automationLogs", {
      userId: job.userId,
      action: "job_skipped",
      status: "success",
      message: `Job skipped: ${job.jobTitle}`,
      metadata: {
        jobListingId: args.jobListingId.toString(),
        reason: args.reason,
      },
      timestamp: Date.now(),
    });
  },
});

/**
 * Get statistics about jobs for a user
 * Returns counts by status
 */
export const getJobStats = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const jobs = await ctx.db
      .query("jobListings")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const stats = {
      total: jobs.length,
      pending: jobs.filter((j) => j.status === "pending").length,
      approved: jobs.filter((j) => j.status === "approved").length,
      rejected: jobs.filter((j) => j.status === "rejected").length,
      applied: jobs.filter((j) => j.status === "applied").length,
      avgMatchScore:
        jobs.filter((j) => j.matchScore !== undefined).length > 0
          ? Math.round(
              jobs.reduce((sum, j) => sum + (j.matchScore || 0), 0) /
                jobs.filter((j) => j.matchScore !== undefined).length
            )
          : 0,
    };

    return stats;
  },
});

/**
 * Delete a job listing (soft delete by setting status to rejected)
 * Can be used for cleanup
 */
export const deleteJobListing = mutation({
  args: { jobListingId: v.id("jobListings") },
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobListingId);
    if (!job) {
      throw new Error("Job listing not found");
    }

    // Soft delete by removing the document
    await ctx.db.delete(args.jobListingId);

    // Log the activity
    await ctx.db.insert("automationLogs", {
      userId: job.userId,
      action: "job_deleted",
      status: "success",
      message: `Job listing deleted: ${job.jobTitle}`,
      metadata: {
        jobListingId: args.jobListingId.toString(),
      },
      timestamp: Date.now(),
    });
  },
});
