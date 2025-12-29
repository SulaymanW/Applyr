"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useEffect, useMemo } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingPage } from "@/components/shared/loading-spinner";
import { StatsCards } from "@/components/charts/stats-cards";
import { ConversionFunnel } from "@/components/charts/conversion-funnel";
import { StatusDistribution } from "@/components/charts/status-distribution";
import { ApplicationsChart } from "@/components/charts/applications-chart";
import { Plus, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { TEST_USER, isTestMode, getTestOrRealUserId } from "@/lib/auth/test-user";

/**
 * Dashboard Page
 * Shows application statistics and analytics with charts
 */
export default function DashboardPage() {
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
