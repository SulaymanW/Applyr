import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";
import { getAuthSessionId } from "@convex-dev/auth/server";

/**
 * Generate an upload URL for file storage
 */
export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    const sessionId = await getAuthSessionId(ctx);
    if (!sessionId) throw new Error("Not authenticated");

    return await ctx.storage.generateUploadUrl();
  },
});

/**
 * Get all documents for the current user
 */
export const getDocuments = query({
  args: {
    type: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const sessionId = await getAuthSessionId(ctx);
    if (!sessionId) throw new Error("Not authenticated");

    const session = await ctx.db.get(sessionId);
    if (!session || !session.userId) throw new Error("Invalid session");
    const userId = session.userId;

    let documents;

    if (args.type) {
      // Filter by document type
      documents = await ctx.db
        .query("documents")
        .withIndex("by_user_and_type", (q) =>
          q.eq("userId", userId).eq("type", args.type as any)
        )
        .collect();
    } else {
      // Get all documents for user
      documents = await ctx.db
        .query("documents")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();
    }

    // Sort by most recent first
    documents.sort((a, b) => b._creationTime - a._creationTime);

    return documents;
  },
});

/**
 * Get current/active resumes for the user
 */
export const getCurrentResumes = query({
  handler: async (ctx) => {
    const sessionId = await getAuthSessionId(ctx);
    if (!sessionId) return [];

    const session = await ctx.db.get(sessionId);
    if (!session || !session.userId) return [];
    const userId = session.userId;

    const documents = await ctx.db
      .query("documents")
      .withIndex("by_user_and_current", (q) =>
        q.eq("userId", userId).eq("isCurrent", true)
      )
      .collect();

    // Filter for resumes only
    return documents.filter((doc) => doc.type === "resume");
  },
});

/**
 * Get a single document by ID
 */
export const getDocument = query({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/**
 * Get documents linked to an application
 */
export const getApplicationDocuments = query({
  args: { applicationId: v.id("applications") },
  handler: async (ctx, args) => {
    const application = await ctx.db.get(args.applicationId);
    if (!application) throw new Error("Application not found");

    if (!application.linkedDocuments || application.linkedDocuments.length === 0) {
      return [];
    }

    const documents = await Promise.all(
      application.linkedDocuments.map((docId) => ctx.db.get(docId))
    );

    return documents.filter((doc) => doc !== null);
  },
});

/**
 * Create a new document
 */
export const createDocument = mutation({
  args: {
    name: v.string(),
    type: v.union(
      v.literal("resume"),
      v.literal("cover_letter"),
      v.literal("certificate"),
      v.literal("portfolio"),
      v.literal("other")
    ),
    fileId: v.id("_storage"),
    fileSize: v.number(),
    mimeType: v.string(),
    tags: v.optional(v.array(v.string())),
    isCurrent: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const sessionId = await getAuthSessionId(ctx);
    if (!sessionId) throw new Error("Not authenticated");

    const session = await ctx.db.get(sessionId);
    if (!session || !session.userId) throw new Error("Invalid session");
    const userId = session.userId;

    // If this is a resume and marked as current, unset other current resumes
    if (args.type === "resume" && args.isCurrent) {
      const currentResumes = await ctx.db
        .query("documents")
        .withIndex("by_user_and_type", (q) =>
          q.eq("userId", userId).eq("type", "resume")
        )
        .collect();

      for (const doc of currentResumes) {
        if (doc.isCurrent) {
          await ctx.db.patch(doc._id, { isCurrent: false });
        }
      }
    }

    const documentId = await ctx.db.insert("documents", {
      userId,
      name: args.name,
      type: args.type,
      fileId: args.fileId,
      fileSize: args.fileSize,
      mimeType: args.mimeType,
      tags: args.tags || [],
      isCurrent: args.isCurrent || false,
      linkedApplications: [],
      version: 1,
    });

    // Log activity
    await ctx.db.insert("activityLog", {
      userId,
      action: "document_uploaded",
      entityType: "document",
      entityId: documentId,
      timestamp: Date.now(),
    });

    return documentId;
  },
});

/**
 * Update a document
 */
export const updateDocument = mutation({
  args: {
    id: v.id("documents"),
    updates: v.object({
      name: v.optional(v.string()),
      tags: v.optional(v.array(v.string())),
      isCurrent: v.optional(v.boolean()),
      parsedData: v.optional(v.any()),
    }),
  },
  handler: async (ctx, args) => {
    const document = await ctx.db.get(args.id);
    if (!document) throw new Error("Document not found");

    // If marking as current and it's a resume, unset other current resumes
    if (args.updates.isCurrent && document.type === "resume") {
      const currentResumes = await ctx.db
        .query("documents")
        .withIndex("by_user_and_type", (q) =>
          q.eq("userId", document.userId).eq("type", "resume")
        )
        .collect();

      for (const doc of currentResumes) {
        if (doc.isCurrent && doc._id !== args.id) {
          await ctx.db.patch(doc._id, { isCurrent: false });
        }
      }
    }

    await ctx.db.patch(args.id, args.updates);

    // Log activity
    await ctx.db.insert("activityLog", {
      userId: document.userId,
      action: "document_updated",
      entityType: "document",
      entityId: args.id,
      timestamp: Date.now(),
    });

    return args.id;
  },
});

/**
 * Delete a document
 */
export const deleteDocument = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const document = await ctx.db.get(args.id);
    if (!document) throw new Error("Document not found");

    // Remove from linked applications
    if (document.linkedApplications && document.linkedApplications.length > 0) {
      for (const appId of document.linkedApplications) {
        const app = await ctx.db.get(appId);
        if (app && app.linkedDocuments) {
          const updated = app.linkedDocuments.filter((id) => id !== args.id);
          await ctx.db.patch(appId, { linkedDocuments: updated });
        }
      }
    }

    // Delete the file from storage if it exists
    if (document.fileId) {
      await ctx.storage.delete(document.fileId);
    }

    await ctx.db.delete(args.id);

    // Log activity
    await ctx.db.insert("activityLog", {
      userId: document.userId,
      action: "document_deleted",
      entityType: "document",
      entityId: args.id,
      timestamp: Date.now(),
    });

    return args.id;
  },
});

/**
 * Link a document to an application
 */
export const linkDocumentToApplication = mutation({
  args: {
    documentId: v.id("documents"),
    applicationId: v.id("applications"),
  },
  handler: async (ctx, args) => {
    const document = await ctx.db.get(args.documentId);
    const application = await ctx.db.get(args.applicationId);

    if (!document) throw new Error("Document not found");
    if (!application) throw new Error("Application not found");

    // Add application to document's linkedApplications
    const linkedApps = [
      ...(document.linkedApplications || []),
      args.applicationId,
    ].filter((id, idx, arr) => arr.indexOf(id) === idx); // Remove duplicates

    await ctx.db.patch(args.documentId, { linkedApplications: linkedApps });

    // Add document to application's linkedDocuments
    const linkedDocs = [
      ...(application.linkedDocuments || []),
      args.documentId,
    ].filter((id, idx, arr) => arr.indexOf(id) === idx); // Remove duplicates

    await ctx.db.patch(args.applicationId, { linkedDocuments: linkedDocs });

    return { documentId: args.documentId, applicationId: args.applicationId };
  },
});

/**
 * Unlink a document from an application
 */
export const unlinkDocumentFromApplication = mutation({
  args: {
    documentId: v.id("documents"),
    applicationId: v.id("applications"),
  },
  handler: async (ctx, args) => {
    const document = await ctx.db.get(args.documentId);
    const application = await ctx.db.get(args.applicationId);

    if (!document) throw new Error("Document not found");
    if (!application) throw new Error("Application not found");

    // Remove application from document's linkedApplications
    if (document.linkedApplications) {
      const updated = document.linkedApplications.filter(
        (id) => id !== args.applicationId
      );
      await ctx.db.patch(args.documentId, { linkedApplications: updated });
    }

    // Remove document from application's linkedDocuments
    if (application.linkedDocuments) {
      const updated = application.linkedDocuments.filter(
        (id) => id !== args.documentId
      );
      await ctx.db.patch(args.applicationId, { linkedDocuments: updated });
    }

    return { documentId: args.documentId, applicationId: args.applicationId };
  },
});
