"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { ResumeAnalyzer } from "@/components/ai/resume-analyzer";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, Zap } from "lucide-react";
import { toast } from "sonner";

/**
 * Resume Optimization Page
 * Helps users optimize their resume for specific jobs
 */
export default function ResumePage() {
  const [jobDescription, setJobDescription] = useState("");
  const [optimizationResult, setOptimizationResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleOptimize = async () => {
    if (!jobDescription.trim()) {
      toast.error("Please enter a job description");
      return;
    }

    setIsLoading(true);
    try {
      const resumeText = prompt(
        "Please paste your resume text:",
        ""
      );

      if (!resumeText?.trim()) {
        toast.error("Please provide your resume");
        setIsLoading(false);
        return;
      }

      const response = await fetch("/api/ai/optimize-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: resumeText,
          jobDescription,
        }),
      });

      if (!response.ok) throw new Error("Optimization failed");

      const data = await response.json();
      setOptimizationResult(data.content);
      toast.success("Resume optimization complete");
    } catch (error) {
      console.error("Optimization error:", error);
      toast.error("Failed to optimize resume");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resume Optimizer"
        description="Get AI-powered suggestions to improve your resume for specific jobs"
      />

      <Tabs defaultValue="analyze" className="w-full">
        <TabsList>
          <TabsTrigger value="analyze">Analyze Match</TabsTrigger>
          <TabsTrigger value="optimize">Optimize</TabsTrigger>
        </TabsList>

        <TabsContent value="analyze" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Job Description</CardTitle>
              <CardDescription>
                Paste the job description you want to match against
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="job-desc-analyze">Job Description</Label>
                <Textarea
                  id="job-desc-analyze"
                  placeholder="Paste the job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="min-h-[200px]"
                />
              </div>
            </CardContent>
          </Card>

          {jobDescription.trim() && (
            <div className="mt-6">
              <ResumeAnalyzer
                jobDescription={jobDescription}
                onAnalysis={(result) => {
                  console.log("Analysis result:", result);
                }}
              />
            </div>
          )}
        </TabsContent>

        <TabsContent value="optimize" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                Resume Suggestions
              </CardTitle>
              <CardDescription>
                Get specific suggestions to improve your resume for this job
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="job-desc-optimize">Job Description</Label>
                <Textarea
                  id="job-desc-optimize"
                  placeholder="Paste the job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="min-h-[200px]"
                  disabled={isLoading}
                />
              </div>

              <Button
                onClick={handleOptimize}
                disabled={isLoading || !jobDescription.trim()}
                className="w-full"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Suggestions...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    Get Optimization Suggestions
                  </>
                )}
              </Button>

              {optimizationResult && (
                <div className="mt-6 p-4 rounded-lg border bg-card">
                  <h3 className="font-semibold mb-3">Optimization Suggestions</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <div className="whitespace-pre-wrap text-sm">
                      {optimizationResult}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
