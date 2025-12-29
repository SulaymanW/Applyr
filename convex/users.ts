import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthSessionId } from "@convex-dev/auth/server";

/**
 * Get current authenticated user
 * Uses Convex built-in auth
 */
export const getCurrentUser = query({
  handler: async (ctx) => {
    const sessionId = await getAuthSessionId(ctx);
    if (!sessionId) return null;

    // Get the session to extract the userId
    const session = await ctx.db.get(sessionId);
    if (!session || !session.userId) return null;

    // Return the actual user document
    return await ctx.db.get(session.userId);
  },
});

/**
 * Get user profile by Convex user ID
 */
export const getUserProfile = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user_id", (q) => q.eq("userId", args.userId))
      .first();

    return profile;
  },
});

/**
 * Get or create user profile
 * Called when user first signs in
 */
export const getOrCreateUserProfile = mutation({
  args: {
    email: v.string(),
    fullName: v.optional(v.string()),
    profileImage: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const sessionId = await getAuthSessionId(ctx);
    if (!sessionId) throw new Error("Not authenticated");

    // Get actual user ID from session
    const session = await ctx.db.get(sessionId);
    if (!session || !session.userId) throw new Error("Invalid session");
    const userId = session.userId;

    // Check if profile exists
    const existing = await ctx.db
      .query("userProfiles")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();

    if (existing) {
      return existing;
    }

    // Create new profile
    const profileId = await ctx.db.insert("userProfiles", {
      userId: userId,
      email: args.email,
      fullName: args.fullName,
      profileImage: args.profileImage,
    });

    return await ctx.db.get(profileId);
  },
});

/**
 * Update user profile
 */
export const updateUserProfile = mutation({
  args: {
    fullName: v.optional(v.string()),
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
  },
  handler: async (ctx, args) => {
    const sessionId = await getAuthSessionId(ctx);
    if (!sessionId) throw new Error("Not authenticated");

    // Get actual user ID from session
    const session = await ctx.db.get(sessionId);
    if (!session || !session.userId) throw new Error("Invalid session");
    const userId = session.userId;

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();

    if (!profile) throw new Error("User profile not found");

    await ctx.db.patch(profile._id, args);

    return await ctx.db.get(profile._id);
  },
});

/**
 * Update user preferences
 */
export const updateUserPreferences = mutation({
  args: {
    theme: v.union(v.literal("light"), v.literal("dark"), v.literal("system")),
    emailNotifications: v.optional(v.boolean()),
    pushNotifications: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const sessionId = await getAuthSessionId(ctx);
    if (!sessionId) throw new Error("Not authenticated");

    // Get actual user ID from session
    const session = await ctx.db.get(sessionId);
    if (!session || !session.userId) throw new Error("Invalid session");
    const userId = session.userId;

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .first();

    if (!profile) throw new Error("User profile not found");

    const preferences = {
      theme: args.theme,
      emailNotifications: args.emailNotifications ?? profile.preferences?.emailNotifications ?? true,
      pushNotifications: args.pushNotifications ?? profile.preferences?.pushNotifications ?? true,
    };

    await ctx.db.patch(profile._id, { preferences });

    return await ctx.db.get(profile._id);
  },
});

/**
 * Delete user and all associated data
 */
export const deleteUser = mutation({
    args: { userId: v.id("users") },
    handler: async (ctx, args) => {
        // Delete all applications
        const applications = await ctx.db
            .query("applications")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        for (const app of applications) {
            await ctx.db.delete(app._id);
        }

        // Delete all documents
        const documents = await ctx.db
            .query("documents")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        for (const doc of documents) {
            await ctx.db.delete(doc._id);
        }

        // Delete email sync
        const emailSyncs = await ctx.db
            .query("emailSync")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        for (const sync of emailSyncs) {
            await ctx.db.delete(sync._id);
        }

        // Delete emails
        const emails = await ctx.db
            .query("emails")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        for (const email of emails) {
            await ctx.db.delete(email._id);
        }

        // Delete activity log
        const activities = await ctx.db
            .query("activityLog")
            .withIndex("by_user", (q) => q.eq("userId", args.userId))
            .collect();

        for (const activity of activities) {
            await ctx.db.delete(activity._id);
        }

        // Finally, delete the user
        await ctx.db.delete(args.userId);

        return true;
    },
});
