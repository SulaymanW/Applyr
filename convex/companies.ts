import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

/**
 * Search for companies by name
 */
export const searchCompanies = query({
  args: {
    query: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;
    const searchQuery = args.query.toLowerCase();

    const companies = await ctx.db
      .query("companies")
      .withIndex("by_name", (q) => q.eq("name", args.query))
      .collect();

    // If exact match not found, do a partial search
    if (companies.length === 0) {
      const allCompanies = await ctx.db.query("companies").collect();
      return allCompanies
        .filter(
          (company) =>
            company.name.toLowerCase().includes(searchQuery) ||
            company.domain?.toLowerCase().includes(searchQuery)
        )
        .slice(0, limit);
    }

    return companies.slice(0, limit);
  },
});

/**
 * Get company by domain
 */
export const getCompanyByDomain = query({
  args: { domain: v.string() },
  handler: async (ctx, args) => {
    const companies = await ctx.db
      .query("companies")
      .withIndex("by_domain", (q) => q.eq("domain", args.domain))
      .collect();

    return companies.length > 0 ? companies[0] : null;
  },
});

/**
 * Get company by ID
 */
export const getCompany = query({
  args: { id: v.id("companies") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/**
 * Get or create company by name
 * This is useful when a company is mentioned in an application
 */
export const getOrCreateCompany = mutation({
  args: {
    name: v.string(),
    domain: v.optional(v.string()),
    logo: v.optional(v.string()),
    industry: v.optional(v.string()),
    size: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Try to find existing company by name
    const existing = await ctx.db
      .query("companies")
      .withIndex("by_name", (q) => q.eq("name", args.name))
      .collect();

    if (existing.length > 0) {
      return existing[0]._id;
    }

    // Try to find by domain if provided
    if (args.domain) {
      const byDomain = await ctx.db
        .query("companies")
        .withIndex("by_domain", (q) => q.eq("domain", args.domain))
        .collect();

      if (byDomain.length > 0) {
        return byDomain[0]._id;
      }
    }

    // Create new company
    const companyId = await ctx.db.insert("companies", {
      name: args.name,
      domain: args.domain,
      logo: args.logo,
      industry: args.industry,
      size: args.size,
    });

    return companyId;
  },
});

/**
 * Create a new company
 */
export const createCompany = mutation({
  args: {
    name: v.string(),
    domain: v.optional(v.string()),
    logo: v.optional(v.string()),
    industry: v.optional(v.string()),
    size: v.optional(v.string()),
    founded: v.optional(v.number()),
    headquarters: v.optional(v.string()),
    description: v.optional(v.string()),
    glassdoorRating: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const companyId = await ctx.db.insert("companies", {
      name: args.name,
      domain: args.domain,
      logo: args.logo,
      industry: args.industry,
      size: args.size,
      founded: args.founded,
      headquarters: args.headquarters,
      description: args.description,
      glassdoorRating: args.glassdoorRating,
    });

    return companyId;
  },
});

/**
 * Update company information
 */
export const updateCompany = mutation({
  args: {
    id: v.id("companies"),
    updates: v.object({
      name: v.optional(v.string()),
      domain: v.optional(v.string()),
      logo: v.optional(v.string()),
      industry: v.optional(v.string()),
      size: v.optional(v.string()),
      founded: v.optional(v.number()),
      headquarters: v.optional(v.string()),
      description: v.optional(v.string()),
      glassdoorRating: v.optional(v.number()),
      metadata: v.optional(v.any()),
    }),
  },
  handler: async (ctx, args) => {
    const company = await ctx.db.get(args.id);
    if (!company) throw new Error("Company not found");

    await ctx.db.patch(args.id, args.updates);

    return args.id;
  },
});

/**
 * Cache company metadata from external sources (e.g., Clearbit, Crunchbase)
 */
export const cacheCompanyMetadata = mutation({
  args: {
    id: v.id("companies"),
    metadata: v.object({
      clearbit: v.optional(v.any()),
      crunchbase: v.optional(v.any()),
      lastUpdated: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    const company = await ctx.db.get(args.id);
    if (!company) throw new Error("Company not found");

    await ctx.db.patch(args.id, {
      metadata: args.metadata,
    });

    return args.id;
  },
});

/**
 * Get companies used by user (for quick access to frequently used companies)
 */
export const getUserCompanies = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    // Get all applications for the user
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Extract unique company names
    const companyNames = [...new Set(applications.map((app) => app.companyName))];

    // Get company objects
    const companies: Array<Doc<"companies"> | null> = [];
    const seen = new Set<string>();

    for (const name of companyNames) {
      if (!seen.has(name)) {
        const company = await ctx.db
          .query("companies")
          .withIndex("by_name", (q) => q.eq("name", name))
          .collect();

        if (company.length > 0) {
          companies.push(company[0]);
          seen.add(name);
        }
      }
    }

    return companies.filter((c) => c !== null);
  },
});

/**
 * Get companies by industry
 */
export const getCompaniesByIndustry = query({
  args: { industry: v.string() },
  handler: async (ctx, args) => {
    const allCompanies = await ctx.db.query("companies").collect();
    return allCompanies.filter((company) => company.industry === args.industry);
  },
});

/**
 * Get top companies by rating (Glassdoor or internal rating)
 */
export const getTopCompanies = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;
    const allCompanies = await ctx.db.query("companies").collect();

    return allCompanies
      .filter((company) => company.glassdoorRating && company.glassdoorRating > 0)
      .sort((a, b) => (b.glassdoorRating || 0) - (a.glassdoorRating || 0))
      .slice(0, limit);
  },
});

/**
 * Bulk update company logos from Clearbit
 * This would be called by an HTTP action to refresh company logos
 */
export const updateCompanyLogos = mutation({
  args: {
    companies: v.array(
      v.object({
        id: v.id("companies"),
        logo: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const results = [];

    for (const company of args.companies) {
      await ctx.db.patch(company.id, { logo: company.logo });
      results.push(company.id);
    }

    return results;
  },
});
