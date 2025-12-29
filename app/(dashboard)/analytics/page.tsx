"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useMemo } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingPage } from "@/components/shared/loading-spinner";
import { EmptyState } from "@/components/shared/empty-state";
import { StatsCards } from "@/components/charts/stats-cards";
import { ConversionFunnel } from "@/components/charts/conversion-funnel";
import { StatusDistribution } from "@/components/charts/status-distribution";
import { ApplicationsChart } from "@/components/charts/applications-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart3, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { TEST_USER, isTestMode, getTestOrRealUserId } from "@/lib/auth/test-user";

/**
 * Analytics Page
 * Detailed analytics and reporting for job applications
 */
export default function AnalyticsPage() {
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const upsertUser = useMutation(api.users.upsertUser);

  // Sync user with Convex database
  useEffect(() => {
    if (isLoaded && user) {
      upsertUser({
        clerkId: user.id,
        email: user.primaryEmailAddress?.emailAddress || "",
        fullName: user.fullName || undefined,
        profileImage: user.imageUrl || undefined,
      });
    } else if (isLoaded && isTestMode() && !user) {
      // In test mode without auth, use test user
      upsertUser({
        clerkId: TEST_USER.clerkId,
        email: TEST_USER.email,
        fullName: TEST_USER.fullName,
        profileImage: TEST_USER.imageUrl,
      });
    }
  }, [isLoaded, user, upsertUser]);

  // Determine which user to query
  const userClerkId = useMemo(() => {
    if (user) return user.id;
    if (isTestMode()) return TEST_USER.clerkId;
    return null;
  }, [user]);

  // Get user from Convex
  const convexUser = useQuery(
    api.users.getUserByClerkId,
    userClerkId ? { clerkId: userClerkId } : "skip"
  );

  // Get application stats
  const stats = useQuery(
    api.applications.getApplicationStats,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  // Get applications list
  const applications = useQuery(
    api.applications.getApplications,
    convexUser ? { userId: convexUser._id } : "skip"
  );

  if (!isLoaded || !convexUser || !stats) {
    return <LoadingPage text="Loading analytics..." />;
  }

  const hasApplications = (applications?.length || 0) > 0;

  // Calculate additional metrics
  const successRate = stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0;
  const rejectionRate = stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0;
  const pendingRate = stats.total > 0
    ? Math.round(
        ((stats.total - stats.applied - stats.rejected - stats.accepted) / stats.total) * 100
      )
    : 0;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Analytics & Reports"
        description="Detailed insights into your job application progress and performance"
      />

      {hasApplications ? (
        <>
          {/* Summary Stats */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Key Metrics
            </h2>
            <StatsCards stats={stats} />
          </div>

          {/* Additional Insights Cards */}
          <div className="grid gap-6 sm:grid-cols-3">
            {/* Success Rate */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Success Rate</CardTitle>
                <CardDescription>Offers accepted vs total applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{successRate}%</span>
                  <span className="text-sm text-muted-foreground">
                    {stats.accepted} of {stats.total}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Rejection Rate */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Rejection Rate</CardTitle>
                <CardDescription>Applications rejected</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{rejectionRate}%</span>
                  <span className="text-sm text-muted-foreground">
                    {stats.rejected} of {stats.total}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Pending Rate */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">In Progress</CardTitle>
                <CardDescription>Applications awaiting response</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{pendingRate}%</span>
                  <span className="text-sm text-muted-foreground">
                    {stats.total - stats.applied - stats.rejected - stats.accepted} of {stats.total}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Grid - Full Width */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Performance Analysis
            </h2>

            {/* Applications Over Time */}
            <Card>
              <CardHeader>
                <CardTitle>Applications Timeline</CardTitle>
                <CardDescription>Number of applications submitted over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ApplicationsChart applications={applications || []} />
              </CardContent>
            </Card>

            {/* Funnel and Distribution */}
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Conversion Funnel</CardTitle>
                  <CardDescription>Path from application to acceptance</CardDescription>
                </CardHeader>
                <CardContent>
                  <ConversionFunnel stats={stats} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Status Distribution</CardTitle>
                  <CardDescription>Breakdown of application statuses</CardDescription>
                </CardHeader>
                <CardContent>
                  <StatusDistribution stats={stats} />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Export Section */}
          <Card className="bg-muted/50">
            <CardHeader>
              <CardTitle className="text-base">Export Data</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Export your analytics and application data for further analysis
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled>
                  Export as CSV
                </Button>
                <Button variant="outline" size="sm" disabled>
                  Export as PDF
                </Button>
                <Button variant="outline" size="sm" disabled>
                  Export as JSON
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <EmptyState
          title="No applications yet"
          description="Start tracking your job applications to see analytics"
          action={
            <Button onClick={() => router.push("/applications/new")}>
              Create First Application
            </Button>
          }
        />
      )}
    </div>
  );
}
