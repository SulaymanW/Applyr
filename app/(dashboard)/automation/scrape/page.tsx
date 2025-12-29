"use client";

import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Loader2, Search, AlertCircle, CheckCircle } from "lucide-react";

/**
 * Job Scraping Page
 * Allows users to scrape job listings from LinkedIn
 */
export default function ScrapePage() {
  const { user } = useUser();
  const [searchUrl, setSearchUrl] = useState("");
  const [useSampleData, setUseSampleData] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);

  const handleScrape = async () => {
    // Validate input
    if (!searchUrl.trim()) {
      toast.error("Please enter a LinkedIn search URL");
      return;
    }

    if (!searchUrl.includes("linkedin.com/jobs/search")) {
      toast.error("Please enter a valid LinkedIn job search URL");
      return;
    }

    setIsLoading(true);
    setLastResult(null);

    try {
      // Call scraping API
      const response = await fetch("/api/automation/scrape-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "linkedin",
          searchUrl,
          useSampleData,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to scrape jobs");
        setLastResult({
          success: false,
          error: data.error || data.details,
        });
        return;
      }

      if (data.success) {
        setLastResult(data);
        toast.success(data.message || "Jobs scraped successfully!");

        // Clear URL for next scrape
        setSearchUrl("");
      } else {
        toast.error(data.message || "Failed to scrape jobs");
        setLastResult(data);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast.error("An error occurred while scraping");
      setLastResult({
        success: false,
        error: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleExampleUrl = () => {
    setSearchUrl(
      "https://www.linkedin.com/jobs/search?keywords=react&location=remote"
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Scraper"
        description="Scrape job listings from LinkedIn to discover opportunities"
      />

      <div className="grid gap-6 max-w-2xl">
        {/* Scraping Form */}
        <Card>
          <CardHeader>
            <CardTitle>Enter LinkedIn Search URL</CardTitle>
            <CardDescription>
              Visit LinkedIn Jobs, apply your filters, then copy the URL from the
              address bar
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* URL Input */}
            <div className="space-y-2">
              <Label htmlFor="searchUrl">LinkedIn Search URL</Label>
              <Input
                id="searchUrl"
                placeholder="https://www.linkedin.com/jobs/search?keywords=react&location=..."
                value={searchUrl}
                onChange={(e) => setSearchUrl(e.target.value)}
                disabled={isLoading}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Example:
                <button
                  onClick={handleExampleUrl}
                  className="ml-1 text-primary hover:underline"
                >
                  Load sample URL
                </button>
              </p>
            </div>

            {/* Development Option: Use Sample Data */}
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="useSampleData"
                  checked={useSampleData}
                  onCheckedChange={(checked) =>
                    setUseSampleData(checked as boolean)
                  }
                  disabled={isLoading}
                />
                <Label
                  htmlFor="useSampleData"
                  className="text-sm font-normal cursor-pointer flex-1"
                >
                  Use sample data (for testing without Apify API key)
                </Label>
              </div>
            </div>

            {/* Scrape Button */}
            <Button
              onClick={handleScrape}
              disabled={isLoading || !searchUrl.trim()}
              className="w-full"
              size="lg"
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Search className="mr-2 h-4 w-4" />
              {isLoading ? "Scraping..." : "Scrape Jobs"}
            </Button>
          </CardContent>
        </Card>

        {/* Results Card */}
        {lastResult && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {lastResult.success ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    Scraping Complete
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    Scraping Failed
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {lastResult.success ? (
                <>
                  {/* Success Results */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-lg bg-blue-50 p-3">
                      <div className="text-2xl font-bold text-blue-600">
                        {lastResult.jobsFound}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Jobs Found
                      </div>
                    </div>
                    <div className="rounded-lg bg-green-50 p-3">
                      <div className="text-2xl font-bold text-green-600">
                        {lastResult.jobsSaved}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        New Listings
                      </div>
                    </div>
                    <div className="rounded-lg bg-yellow-50 p-3">
                      <div className="text-2xl font-bold text-yellow-600">
                        {lastResult.duplicates}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Duplicates
                      </div>
                    </div>
                  </div>

                  {lastResult.message && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{lastResult.message}</AlertDescription>
                    </Alert>
                  )}

                  {lastResult.errors && lastResult.errors.length > 0 && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="font-semibold mb-2">
                          {lastResult.errors.length} error(s) occurred:
                        </div>
                        <ul className="text-sm space-y-1">
                          {lastResult.errors.slice(0, 3).map((err: string, i: number) => (
                            <li key={i}>• {err}</li>
                          ))}
                          {lastResult.errors.length > 3 && (
                            <li>• ... and {lastResult.errors.length - 3} more</li>
                          )}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}

                  <p className="text-sm text-muted-foreground">
                    Your scraped jobs are now in the approval queue. Go to{" "}
                    <a href="/automation/approve" className="text-primary hover:underline">
                      Approve Jobs
                    </a>{" "}
                    to review and analyze them.
                  </p>
                </>
              ) : (
                <>
                  {/* Error Results */}
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <div className="font-semibold mb-2">Error</div>
                      <div className="text-sm">{lastResult.error}</div>
                    </AlertDescription>
                  </Alert>
                </>
              )}
            </CardContent>
          </Card>
        )}

        {/* Instructions Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-base">How to Use</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <ol className="space-y-2 list-decimal list-inside">
              <li>
                Go to{" "}
                <a
                  href="https://www.linkedin.com/jobs/search"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  LinkedIn Jobs
                </a>
              </li>
              <li>Apply filters (keywords, location, experience level, etc.)</li>
              <li>Copy the URL from your browser's address bar</li>
              <li>Paste it above and click "Scrape Jobs"</li>
              <li>Review results in the Approve Jobs section</li>
            </ol>
          </CardContent>
        </Card>

        {/* Settings Link */}
        <p className="text-sm text-muted-foreground">
          Want to configure automation settings?{" "}
          <a href="/settings/automation" className="text-primary hover:underline">
            Go to Automation Settings
          </a>
        </p>
      </div>
    </div>
  );
}
