import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/**
 * Get or create user by Clerk ID
 * This is called when a user first signs in via Clerk
 */
export const getUserByClerkId = query({
    args: { clerkId: v.string() },
    handler: async (ctx, args) => {
        return await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
            .unique();
    },
});

/**
 * Create or update user from Clerk data
 */
export const upsertUser = mutation({
    args: {
        clerkId: v.string(),
        email: v.string(),
        fullName: v.optional(v.string()),
        profileImage: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db
            .query("users")
            .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
            .unique();

        if (existing) {
            // Update existing user
            await ctx.db.patch(existing._id, {
                email: args.email,
                fullName: args.fullName,
                profileImage: args.profileImage,
            });
            return existing._id;
        } else {
            // Create new user with defaults
            return await ctx.db.insert("users", {
                clerkId: args.clerkId,
                email: args.email,
                fullName: args.fullName,
                profileImage: args.profileImage,
                preferences: {
                    theme: "system",
                    emailNotifications: true,
                    pushNotifications: true,
                },
            });
        }
    },
});

/**
 * Get user profile
 */
export const getUserProfile = query({
    args: { userId: v.id("users") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.userId);
    },
});

/**
 * Update user profile
 */
export const updateUserProfile = mutation({
    args: {
        userId: v.id("users"),
        updates: v.object({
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
        }),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.userId, args.updates);
        return args.userId;
    },
});

/**
 * Update user preferences
 */
export const updateUserPreferences = mutation({
    args: {
        userId: v.id("users"),
        preferences: v.object({
            theme: v.union(v.literal("light"), v.literal("dark"), v.literal("system")),
            emailNotifications: v.boolean(),
            pushNotifications: v.boolean(),
        }),
    },
    handler: async (ctx, args) => {
        await ctx.db.patch(args.userId, {
            preferences: args.preferences,
        });
        return args.userId;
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
