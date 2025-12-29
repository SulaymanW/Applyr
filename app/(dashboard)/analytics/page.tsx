"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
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

/**
 * Analytics Page
 * Detailed analytics and reporting for job applications
 */
export default function AnalyticsPage() {
  const router = useRouter();

  // Get current user from Convex auth
  const currentUser = useQuery(api.users.getCurrentUser);

  // Get application stats (backend uses auth session, no userId needed)
  const stats = useQuery(api.applications.getApplicationStats);

  // Get applications list (backend uses auth session, no userId needed)
  const applications = useQuery(api.applications.getApplications);

  if (!currentUser || stats === undefined) {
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
