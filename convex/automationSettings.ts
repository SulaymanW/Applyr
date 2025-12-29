import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Get automation settings for a user
 * Returns existing settings or null if not configured
 */
export const getSettings = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("automationSettings")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();
  },
});

/**
 * Create or update automation settings for a user
 * Upserts (updates if exists, creates if not)
 */
export const upsertSettings = mutation({
  args: {
    userId: v.id("users"),
    enabled: v.boolean(),
    searchFilters: v.object({
      keywords: v.array(v.string()),
      locations: v.array(v.string()),
      workArrangements: v.array(v.string()),
      salaryMin: v.optional(v.number()),
    }),
    platforms: v.array(v.string()),
    maxApplicationsPerDay: v.number(),
    notifyOnNewJobs: v.boolean(),
  },
  handler: async (ctx, args) => {
    // Check if user already has automation settings
    const existing = await ctx.db
      .query("automationSettings")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (existing) {
      // Update existing settings
      await ctx.db.patch(existing._id, {
        enabled: args.enabled,
        searchFilters: args.searchFilters,
        platforms: args.platforms,
        maxApplicationsPerDay: args.maxApplicationsPerDay,
        notifyOnNewJobs: args.notifyOnNewJobs,
      });

      // Log activity
      await ctx.db.insert("automationLogs", {
        userId: args.userId,
        action: "settings_updated",
        status: "success",
        message: "Automation settings updated",
        metadata: {
          enabled: args.enabled,
          platforms: args.platforms,
        },
        timestamp: Date.now(),
      });

      return existing._id;
    } else {
      // Create new settings
      const id = await ctx.db.insert("automationSettings", args);

      // Log activity
      await ctx.db.insert("automationLogs", {
        userId: args.userId,
        action: "settings_created",
        status: "success",
        message: "Automation settings created",
        metadata: {
          enabled: args.enabled,
          platforms: args.platforms,
        },
        timestamp: Date.now(),
      });

      return id;
    }
  },
});

/**
 * Toggle automation on/off
 * Quick way to enable/disable without changing other settings
 */
export const toggleAutomation = mutation({
  args: {
    userId: v.id("users"),
    enabled: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("automationSettings")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        enabled: args.enabled,
      });

      // Log activity
      await ctx.db.insert("automationLogs", {
        userId: args.userId,
        action: "automation_toggled",
        status: "success",
        message: `Automation ${args.enabled ? "enabled" : "disabled"}`,
        timestamp: Date.now(),
      });

      return existing._id;
    }

    throw new Error("Automation settings not found. Please create settings first.");
  },
});

/**
 * Update only the search filters
 */
export const updateSearchFilters = mutation({
  args: {
    userId: v.id("users"),
    searchFilters: v.object({
      keywords: v.array(v.string()),
      locations: v.array(v.string()),
      workArrangements: v.array(v.string()),
      salaryMin: v.optional(v.number()),
    }),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("automationSettings")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (!existing) {
      throw new Error("Automation settings not found. Please create settings first.");
    }

    await ctx.db.patch(existing._id, {
      searchFilters: args.searchFilters,
    });

    // Log activity
    await ctx.db.insert("automationLogs", {
      userId: args.userId,
      action: "filters_updated",
      status: "success",
      message: "Search filters updated",
      metadata: args.searchFilters,
      timestamp: Date.now(),
    });

    return existing._id;
  },
});

/**
 * Update daily application limit
 */
export const updateMaxApplicationsPerDay = mutation({
  args: {
    userId: v.id("users"),
    maxApplicationsPerDay: v.number(),
  },
  handler: async (ctx, args) => {
    if (args.maxApplicationsPerDay < 1 || args.maxApplicationsPerDay > 100) {
      throw new Error("Max applications per day must be between 1 and 100");
    }

    const existing = await ctx.db
      .query("automationSettings")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (!existing) {
      throw new Error("Automation settings not found. Please create settings first.");
    }

    await ctx.db.patch(existing._id, {
      maxApplicationsPerDay: args.maxApplicationsPerDay,
    });

    // Log activity
    await ctx.db.insert("automationLogs", {
      userId: args.userId,
      action: "limit_updated",
      status: "success",
      message: `Daily limit updated to ${args.maxApplicationsPerDay}`,
      timestamp: Date.now(),
    });

    return existing._id;
  },
});
