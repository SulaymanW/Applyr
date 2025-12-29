import { mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Seed a test user for development
 * Creates a user in the auth users table and a corresponding profile
 */
export const seedTestUser = mutation({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Create user in Convex auth users table
    const userId = await ctx.db.insert("users", {
      email: args.email,
      emailVerificationTime: Date.now(),
      phone: undefined,
      phoneVerificationTime: undefined,
      image: undefined,
      name: args.name || "Test User",
      isAnonymous: false,
    });

    // Create user profile
    const profileId = await ctx.db.insert("userProfiles", {
      userId,
      email: args.email,
      fullName: args.name || "Test User",
    });

    return {
      userId,
      profileId,
      email: args.email,
      message: "Test user created successfully!",
    };
  },
});

/**
 * Delete test user (cleanup)
 */
export const deleteTestUser = mutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.email))
      .first();

    if (!user) {
      return { message: "User not found" };
    }

    // Delete profile
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user_id", (q) => q.eq("userId", user._id))
      .first();

    if (profile) {
      await ctx.db.delete(profile._id);
    }

    // Delete user
    await ctx.db.delete(user._id);

    return { message: "Test user deleted successfully" };
  },
});
