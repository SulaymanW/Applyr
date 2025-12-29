"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingPage } from "@/components/shared/loading-spinner";
import { JobCard } from "@/components/automation/job-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { Brain, AlertCircle, Zap } from "lucide-react";
import { useState } from "react";

/**
 * Job Approval Page
 * Displays scraped job listings for user review and approval
 * Users can approve jobs for later application or reject them
 */
export default function ApproveJobsPage() {
  const { user, isLoaded } = useUser();
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Get Convex user from Clerk ID
  const convexUser = useQuery(
    api.users.getUserByClerkId,
    isLoaded && user ? { clerkId: user.id } : "skip"
  );

  // Get pending jobs
  const pendingJobs = useQuery(
    api.jobListings.getJobListings,
    convexUser ? { userId: convexUser._id, status: "pending" } : "skip"
  );

  // Show loading state
  if (!isLoaded || !convexUser || pendingJobs === undefined) {
    return <LoadingPage text="Loading jobs for approval..." />;
  }

  const handleAnalyzeAll = async () => {
    if (!pendingJobs || pendingJobs.length === 0) {
      toast.error("No pending jobs to analyze");
      return;
    }

    setIsAnalyzing(true);

    try {
      const jobIds = pendingJobs.map((j) => j._id);

      const response = await fetch("/api/automation/analyze-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobListingIds: jobIds,
          useSampleData: false, // Set to true to use sample data without Gemini API
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success(
          `Analyzed ${data.analyzed} job(s)${
            data.errors?.length ? ` (${data.errors.length} failed)` : ""
          }`
        );
      } else {
        toast.error(data.error || "Failed to analyze jobs");
      }

      // Show detailed results if there were errors
      if (data.errors && data.errors.length > 0) {
        console.warn("Analysis errors:", data.errors);
      }
    } catch (error) {
      console.error("Error analyzing jobs:", error);
      toast.error("Failed to analyze jobs");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const statsAnalyzed = pendingJobs.filter((j) => j.matchScore !== undefined).length;
  const statsNotAnalyzed = pendingJobs.length - statsAnalyzed;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Approve Jobs"
        description="Review scraped job listings and approve the ones you're interested in"
      />

      {/* Stats Cards */}
      {pendingJobs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Jobs</p>
                <p className="text-2xl font-bold">{pendingJobs.length}</p>
              </div>
              <div className="text-4xl text-blue-400">📋</div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Analyzed</p>
                <p className="text-2xl font-bold">{statsAnalyzed}</p>
              </div>
              <div className="text-4xl">✅</div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Not Analyzed</p>
                <p className="text-2xl font-bold">{statsNotAnalyzed}</p>
              </div>
              <div className="text-4xl">⏳</div>
            </div>
          </Card>
        </div>
      )}

      {/* Main Content */}
      {pendingJobs.length === 0 ? (
        // Empty State
        <div className="text-center py-16">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-lg font-semibold mb-2">No Jobs Yet</h3>
          <p className="text-muted-foreground mb-6">
            Start by scraping jobs from LinkedIn to see them here for review and approval
          </p>
          <Button asChild>
            <a href="/automation/scrape">Scrape Jobs from LinkedIn</a>
          </Button>
        </div>
      ) : (
        <>
          {/* Analysis Section */}
          {statsNotAnalyzed > 0 && (
            <Alert className="bg-blue-50 border-blue-200">
              <Brain className="h-4 w-4 text-blue-600" />
              <AlertDescription className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-blue-900">
                    {statsNotAnalyzed} job(s) not yet analyzed
                  </p>
                  <p className="text-sm text-blue-800">
                    Click "Analyze All" to calculate match scores using AI
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={handleAnalyzeAll}
                  disabled={isAnalyzing}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isAnalyzing ? (
                    <>
                      <Zap className="h-4 w-4 mr-2 animate-pulse" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4 mr-2" />
                      Analyze All
                    </>
                  )}
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* Jobs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingJobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onStatusChange={() => {
                  // Refresh the page to get updated data
                  window.location.reload();
                }}
              />
            ))}
          </div>

          {/* Navigation */}
          <div className="flex gap-4 justify-center pt-6 border-t">
            <Button variant="outline" asChild>
              <a href="/automation/scrape">← Back to Scraping</a>
            </Button>
            <Button variant="outline" asChild>
              <a href="/settings/automation">Settings →</a>
            </Button>
          </div>
        </>
      )}

      {/* Info Box */}
      <Card className="p-4 bg-amber-50 border-amber-200">
        <h4 className="font-semibold text-amber-900 mb-2">💡 How to Use</h4>
        <ol className="text-sm text-amber-800 space-y-1 list-decimal list-inside">
          <li>Approve jobs you're interested in applying to</li>
          <li>Reject jobs that don't match your preferences</li>
          <li>Use "Analyze All" to see AI-calculated match scores (requires Gemini API key)</li>
          <li>Higher match scores (green) indicate better job fits</li>
        </ol>
      </Card>
    </div>
  );
}
