import { v } from "convex/values";
import { query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

/**
 * Get detailed analytics for applications over time
 * Returns data for charting applications by date
 */
export const getApplicationsOverTime = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Group by date applied
    const byDate: Record<string, number> = {};

    for (const app of applications) {
      if (app.appliedAt) {
        const date = new Date(app.appliedAt).toISOString().split("T")[0];
        byDate[date] = (byDate[date] || 0) + 1;
      }
    }

    // Convert to sorted array
    const data = Object.entries(byDate)
      .map(([date, count]) => ({
        date,
        count,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return data;
  },
});

/**
 * Get applications grouped by company
 */
export const getApplicationsByCompany = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const byCompany: Record<string, { total: number; statuses: Record<string, number> }> = {};

    for (const app of applications) {
      if (!byCompany[app.companyName]) {
        byCompany[app.companyName] = { total: 0, statuses: {} };
      }

      byCompany[app.companyName].total += 1;
      byCompany[app.companyName].statuses[app.status] =
        (byCompany[app.companyName].statuses[app.status] || 0) + 1;
    }

    // Convert to array and sort by count
    const data = Object.entries(byCompany)
      .map(([company, info]) => ({
        company,
        ...info,
      }))
      .sort((a, b) => b.total - a.total);

    return data;
  },
});

/**
 * Get applications grouped by location
 */
export const getApplicationsByLocation = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const byLocation: Record<string, { total: number; statuses: Record<string, number> }> = {};

    for (const app of applications) {
      const location = app.location || "Not specified";
      if (!byLocation[location]) {
        byLocation[location] = { total: 0, statuses: {} };
      }

      byLocation[location].total += 1;
      byLocation[location].statuses[app.status] =
        (byLocation[location].statuses[app.status] || 0) + 1;
    }

    // Convert to array and sort by count
    const data = Object.entries(byLocation)
      .map(([location, info]) => ({
        location,
        ...info,
      }))
      .sort((a, b) => b.total - a.total);

    return data;
  },
});

/**
 * Get applications grouped by work arrangement
 */
export const getApplicationsByWorkArrangement = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const byArrangement: Record<string, { total: number; statuses: Record<string, number> }> = {};

    for (const app of applications) {
      const arrangement = app.workArrangement || "Not specified";
      if (!byArrangement[arrangement]) {
        byArrangement[arrangement] = { total: 0, statuses: {} };
      }

      byArrangement[arrangement].total += 1;
      byArrangement[arrangement].statuses[app.status] =
        (byArrangement[arrangement].statuses[app.status] || 0) + 1;
    }

    // Convert to array
    const data = Object.entries(byArrangement).map(([arrangement, info]) => ({
      arrangement,
      ...info,
    }));

    return data;
  },
});

/**
 * Get applications grouped by position level
 */
export const getApplicationsByLevel = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const byLevel: Record<string, { total: number; statuses: Record<string, number> }> = {};

    for (const app of applications) {
      const level = app.positionLevel || "Not specified";
      if (!byLevel[level]) {
        byLevel[level] = { total: 0, statuses: {} };
      }

      byLevel[level].total += 1;
      byLevel[level].statuses[app.status] = (byLevel[level].statuses[app.status] || 0) + 1;
    }

    // Convert to array
    const data = Object.entries(byLevel).map(([level, info]) => ({
      level,
      ...info,
    }));

    return data;
  },
});

/**
 * Get salary statistics
 */
export const getSalaryStatistics = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const salaries = applications
      .filter((app) => app.salary?.offered && app.salary.offered > 0)
      .map((app) => ({
        salary: app.salary!.offered!,
        currency: app.salary!.currency || "USD",
        company: app.companyName,
        title: app.jobTitle,
        status: app.status,
      }));

    if (salaries.length === 0) {
      return {
        count: 0,
        average: 0,
        min: 0,
        max: 0,
        median: 0,
        byStatus: {},
      };
    }

    // Calculate statistics (assuming all salaries are in same currency)
    const sorted = salaries.sort((a, b) => a.salary - b.salary);
    const median = sorted[Math.floor(sorted.length / 2)].salary;
    const average = Math.round(
      salaries.reduce((sum, s) => sum + s.salary, 0) / salaries.length
    );

    // By status
    const byStatus: Record<string, { count: number; average: number }> = {};
    for (const salary of salaries) {
      if (!byStatus[salary.status]) {
        byStatus[salary.status] = { count: 0, average: 0 };
      }
      byStatus[salary.status].count += 1;
      byStatus[salary.status].average += salary.salary;
    }

    // Calculate averages
    for (const status in byStatus) {
      byStatus[status].average = Math.round(byStatus[status].average / byStatus[status].count);
    }

    return {
      count: salaries.length,
      average,
      min: sorted[0].salary,
      max: sorted[sorted.length - 1].salary,
      median,
      byStatus,
      topOffers: sorted.slice(-5).reverse(),
    };
  },
});

/**
 * Get application progress metrics
 */
export const getProgressMetrics = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const now = Date.now();
    const last7Days = now - 7 * 24 * 60 * 60 * 1000;
    const last30Days = now - 30 * 24 * 60 * 60 * 1000;

    // Count applications by time period
    const last7 = applications.filter((app) => app.appliedAt && app.appliedAt > last7Days);
    const last30 = applications.filter((app) => app.appliedAt && app.appliedAt > last30Days);

    // Calculate success rates
    const total = applications.length;
    const interviews = applications.filter((app) =>
      ["interview", "offer", "accepted"].includes(app.status)
    ).length;
    const offers = applications.filter((app) => ["offer", "accepted"].includes(app.status))
      .length;
    const accepted = applications.filter((app) => app.status === "accepted").length;

    return {
      total,
      last7Days: last7.length,
      last30Days: last30.length,
      interviews,
      offers,
      accepted,
      interviewRate: total > 0 ? Math.round((interviews / total) * 100) : 0,
      offerRate: interviews > 0 ? Math.round((offers / interviews) * 100) : 0,
      acceptanceRate: offers > 0 ? Math.round((accepted / offers) * 100) : 0,
    };
  },
});

/**
 * Get activity metrics
 */
export const getActivityMetrics = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const activities = await ctx.db
      .query("activityLog")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Group by action type
    const byAction: Record<string, number> = {};
    for (const activity of activities) {
      byAction[activity.action] = (byAction[activity.action] || 0) + 1;
    }

    // Get recent activities
    const recent = activities
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 20);

    return {
      totalActivities: activities.length,
      byAction,
      recent,
    };
  },
});

/**
 * Get high-priority applications
 */
export const getHighPriorityApplications = query({
  args: { userId: v.id("users"), minPriority: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const minPriority = args.minPriority || 7;
    return applications
      .filter((app) => (app.priority || 0) >= minPriority)
      .sort((a, b) => (b.priority || 0) - (a.priority || 0));
  },
});

/**
 * Get upcoming interviews
 */
export const getUpcomingInterviews = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const now = Date.now();
    const interviews: Array<{
      applicationId: Id<"applications">;
      company: string;
      title: string;
      interview: any;
      daysUntil: number;
    }> = [];

    for (const app of applications) {
      if (app.interviews) {
        for (const interview of app.interviews) {
          if (interview.scheduledAt && interview.scheduledAt > now && !interview.completedAt) {
            interviews.push({
              applicationId: app._id,
              company: app.companyName,
              title: app.jobTitle,
              interview,
              daysUntil: Math.ceil((interview.scheduledAt - now) / (24 * 60 * 60 * 1000)),
            });
          }
        }
      }
    }

    // Sort by date
    return interviews.sort((a, b) => a.interview.scheduledAt - b.interview.scheduledAt);
  },
});

/**
 * Compare stats between two date ranges
 */
export const compareStats = query({
  args: {
    userId: v.id("users"),
    startDate: v.number(),
    endDate: v.number(),
    compareStartDate: v.number(),
    compareEndDate: v.number(),
  },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    // Period 1
    const period1 = applications.filter(
      (app) => app.appliedAt && app.appliedAt >= args.startDate && app.appliedAt <= args.endDate
    );

    // Period 2
    const period2 = applications.filter(
      (app) =>
        app.appliedAt &&
        app.appliedAt >= args.compareStartDate &&
        app.appliedAt <= args.compareEndDate
    );

    const calculateStats = (apps: Doc<"applications">[]) => ({
      count: apps.length,
      interviews: apps.filter((app) =>
        ["interview", "offer", "accepted"].includes(app.status)
      ).length,
      offers: apps.filter((app) => ["offer", "accepted"].includes(app.status)).length,
      rejected: apps.filter((app) => app.status === "rejected").length,
    });

    const stats1 = calculateStats(period1);
    const stats2 = calculateStats(period2);

    return {
      period1: stats1,
      period2: stats2,
      change: {
        applications: stats2.count - stats1.count,
        interviews: stats2.interviews - stats1.interviews,
        offers: stats2.offers - stats1.offers,
        rejected: stats2.rejected - stats1.rejected,
      },
      trend: stats2.count > stats1.count ? "up" : stats2.count < stats1.count ? "down" : "flat",
    };
  },
});
