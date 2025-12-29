"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingPage } from "@/components/shared/loading-spinner";
import { StatsCards } from "@/components/charts/stats-cards";
import { ConversionFunnel } from "@/components/charts/conversion-funnel";
import { StatusDistribution } from "@/components/charts/status-distribution";
import { ApplicationsChart } from "@/components/charts/applications-chart";
import { Plus, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

/**
 * Dashboard Page
 * Shows application statistics and analytics with charts
 */
export default function DashboardPage() {
  const router = useRouter();

  // Get current user from Convex auth
  const currentUser = useQuery(api.users.getCurrentUser);

  // Get application stats (backend uses auth session, no userId needed)
  const stats = useQuery(api.applications.getApplicationStats);

  // Get applications list (backend uses auth session, no userId needed)
  const applications = useQuery(api.applications.getApplications);

  if (!currentUser || stats === undefined) {
    return <LoadingPage text="Loading your dashboard..." />;
  }

  const hasApplications = (applications?.length || 0) > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of your job application progress"
        action={{
          label: "Add Application",
          icon: <Plus className="h-4 w-4" />,
          onClick: () => router.push("/applications/new"),
        }}
      />

      {hasApplications ? (
        <>
          {/* Stats Cards */}
          <StatsCards stats={stats} />

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ConversionFunnel stats={stats} />
            <StatusDistribution stats={stats} />
          </div>

          {/* Applications Over Time */}
          <ApplicationsChart applications={applications || []} />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 rounded-lg border-2 border-dashed">
          <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
          <p className="text-muted-foreground mb-6 text-center max-w-sm">
            Start tracking your job applications to see detailed analytics and
            insights
          </p>
          <Button
            onClick={() => router.push("/applications/new")}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Your First Application
          </Button>
        </div>
      )}
    </div>
  );
}
