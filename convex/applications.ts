import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";
import { getAuthSessionId } from "@convex-dev/auth/server";

/**
 * Get all applications for the current user
 */
export const getApplications = query({
    args: {
        status: v.optional(v.string()),
        search: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const sessionId = await getAuthSessionId(ctx);
        if (!sessionId) throw new Error("Not authenticated");

        const session = await ctx.db.get(sessionId);
        if (!session || !session.userId) throw new Error("Invalid session");
        const userId = session.userId;

        let applications;

        if (args.status) {
            // Filter by status
            applications = await ctx.db
                .query("applications")
                .withIndex("by_user_and_status", (q) =>
                    q.eq("userId", userId).eq("status", args.status!)
                )
                .collect();
        } else {
            // Get all applications for user
            applications = await ctx.db
                .query("applications")
                .withIndex("by_user", (q) => q.eq("userId", userId))
                .collect();
        }

        // Client-side search filter (for now - can be improved with full-text search)
        if (args.search) {
            const searchLower = args.search.toLowerCase();
            applications = applications.filter(
                (app) =>
                    app.jobTitle.toLowerCase().includes(searchLower) ||
                    app.companyName.toLowerCase().includes(searchLower) ||
                    app.notes?.toLowerCase().includes(searchLower)
            );
        }

        // Sort by most recent first
        applications.sort((a, b) => b._creationTime - a._creationTime);

        return applications;
    },
});

/**
 * Get a single application by ID
 */
export const getApplication = query({
    args: { id: v.id("applications") },
    handler: async (ctx, args) => {
        return await ctx.db.get(args.id);
    },
});

/**
 * Get application statistics for dashboard
 */
export const getApplicationStats = query({
    handler: async (ctx) => {
        const sessionId = await getAuthSessionId(ctx);
        if (!sessionId) throw new Error("Not authenticated");

        const session = await ctx.db.get(sessionId);
        if (!session || !session.userId) throw new Error("Invalid session");
        const userId = session.userId;

        const applications = await ctx.db
            .query("applications")
            .withIndex("by_user", (q) => q.eq("userId", userId))
            .collect();

        const total = applications.length;
        const applied = applications.filter((app) => app.status === "applied").length;
        const interview = applications.filter((app) => app.status === "interview").length;
        const offer = applications.filter((app) => app.status === "offer").length;
        const accepted = applications.filter((app) => app.status === "accepted").length;
        const rejected = applications.filter((app) => app.status === "rejected").length;

        // Calculate conversion rates
        const interviewRate = total > 0 ? (interview + offer + accepted) / total : 0;
        const offerRate = interview > 0 ? (offer + accepted) / interview : 0;

        return {
            total,
            applied,
            interview,
            offer,
            accepted,
            rejected,
            interviewRate: Math.round(interviewRate * 100),
            offerRate: Math.round(offerRate * 100),
        };
    },
});

/**
 * Create a new application
 */
export const createApplication = mutation({
    args: {
        companyName: v.string(),
        jobTitle: v.string(),
        positionLevel: v.optional(v.string()),
        department: v.optional(v.string()),
        jobUrl: v.optional(v.string()),
        applicationMethod: v.optional(v.string()),
        status: v.string(),
        location: v.optional(v.string()),
        workArrangement: v.optional(
            v.union(v.literal("remote"), v.literal("hybrid"), v.literal("onsite"))
        ),
        salary: v.optional(
            v.object({
                offered: v.optional(v.number()),
                currency: v.string(),
            })
        ),
        notes: v.optional(v.string()),
        tags: v.optional(v.array(v.string())),
        priority: v.optional(v.number()),
        appliedAt: v.optional(v.number()),
    },
    handler: async (ctx, args) => {
        const sessionId = await getAuthSessionId(ctx);
        if (!sessionId) throw new Error("Not authenticated");

        // Get the actual user ID from the session
        const session = await ctx.db.get(sessionId);
        if (!session || !session.userId) throw new Error("Invalid session");
        const userId = session.userId;

        const now = Date.now();

        const applicationId = await ctx.db.insert("applications", {
            userId,
            ...args,
            statusHistory: [
                {
                    status: args.status,
                    timestamp: now,
                },
            ],
            contacts: [],
            interviews: [],
            linkedDocuments: [],
        });

        // Log activity
        await ctx.db.insert("activityLog", {
            userId,
            action: "application_created",
            entityType: "application",
            entityId: applicationId,
            timestamp: now,
        });

        return applicationId;
    },
});

/**
 * Update an application
 */
export const updateApplication = mutation({
    args: {
        id: v.id("applications"),
        updates: v.object({
            companyName: v.optional(v.string()),
            jobTitle: v.optional(v.string()),
            positionLevel: v.optional(v.string()),
            department: v.optional(v.string()),
            jobUrl: v.optional(v.string()),
            applicationMethod: v.optional(v.string()),
            status: v.optional(v.string()),
            location: v.optional(v.string()),
            workArrangement: v.optional(
                v.union(v.literal("remote"), v.literal("hybrid"), v.literal("onsite"))
            ),
            salary: v.optional(
                v.object({
                    offered: v.optional(v.number()),
                    negotiated: v.optional(v.number()),
                    currency: v.string(),
                })
            ),
            notes: v.optional(v.string()),
            tags: v.optional(v.array(v.string())),
            priority: v.optional(v.number()),
        }),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db.get(args.id);
        if (!existing) throw new Error("Application not found");

        const updates: Partial<Doc<"applications">> = { ...args.updates };

        // If status is being updated, add to history
        if (args.updates.status && args.updates.status !== existing.status) {
            const statusHistory = [
                ...existing.statusHistory,
                {
                    status: args.updates.status,
                    timestamp: Date.now(),
                },
            ];
            updates.statusHistory = statusHistory;
        }

        await ctx.db.patch(args.id, updates);

        // Log activity
        await ctx.db.insert("activityLog", {
            userId: existing.userId,
            action: "application_updated",
            entityType: "application",
            entityId: args.id,
            timestamp: Date.now(),
        });

        return args.id;
    },
});

/**
 * Delete an application
 */
export const deleteApplication = mutation({
    args: { id: v.id("applications") },
    handler: async (ctx, args) => {
        const application = await ctx.db.get(args.id);
        if (!application) throw new Error("Application not found");

        await ctx.db.delete(args.id);

        // Log activity
        await ctx.db.insert("activityLog", {
            userId: application.userId,
            action: "application_deleted",
            entityType: "application",
            entityId: args.id,
            timestamp: Date.now(),
        });

        return args.id;
    },
});

/**
 * Update application status only
 */
export const updateApplicationStatus = mutation({
    args: {
        id: v.id("applications"),
        status: v.string(),
        note: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const existing = await ctx.db.get(args.id);
        if (!existing) throw new Error("Application not found");

        const statusHistory = [
            ...existing.statusHistory,
            {
                status: args.status,
                timestamp: Date.now(),
                note: args.note,
            },
        ];

        await ctx.db.patch(args.id, {
            status: args.status,
            statusHistory,
        });

        return args.id;
    },
});

/**
 * Add interview to application
 */
export const addInterview = mutation({
    args: {
        applicationId: v.id("applications"),
        interview: v.object({
            type: v.string(),
            scheduledAt: v.optional(v.number()),
            notes: v.optional(v.string()),
            interviewers: v.optional(v.array(v.string())),
        }),
    },
    handler: async (ctx, args) => {
        const application = await ctx.db.get(args.applicationId);
        if (!application) throw new Error("Application not found");

        const interviews = [
            ...(application.interviews || []),
            {
                ...args.interview,
                completedAt: undefined,
            },
        ];

        await ctx.db.patch(args.applicationId, { interviews });
        return args.applicationId;
    },
});

/**
 * Add contact to application
 */
export const addContact = mutation({
    args: {
        applicationId: v.id("applications"),
        contact: v.object({
            name: v.string(),
            email: v.optional(v.string()),
            role: v.optional(v.string()),
        }),
    },
    handler: async (ctx, args) => {
        const application = await ctx.db.get(args.applicationId);
        if (!application) throw new Error("Application not found");

        const contacts = [...(application.contacts || []), args.contact];

        await ctx.db.patch(args.applicationId, { contacts });
        return args.applicationId;
    },
});
