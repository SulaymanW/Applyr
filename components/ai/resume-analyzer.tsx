"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Zap, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface AnalysisResult {
  score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
}

interface ResumeAnalyzerProps {
  jobDescription: string;
  onAnalysis?: (result: AnalysisResult) => void;
}

export function ResumeAnalyzer({
  jobDescription,
  onAnalysis,
}: ResumeAnalyzerProps) {
  const [resumeText, setResumeText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async () => {
    if (!resumeText.trim()) {
      toast.error("Please paste your resume content");
      return;
    }

    if (!jobDescription.trim()) {
      toast.error("Please provide a job description");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/ai/analyze-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resume: resumeText,
          jobDescription,
        }),
      });

      if (!response.ok) throw new Error("Analysis failed");

      const data = await response.json();
      setResult(data);
      onAnalysis?.(data);
      toast.success("Resume analysis complete");
    } catch (error) {
      console.error("Analysis error:", error);
      toast.error("Failed to analyze resume");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Resume Analyzer
          </CardTitle>
          <CardDescription>
            Get AI-powered feedback on how well your resume matches the job
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="resume-input">Your Resume</Label>
            <Textarea
              id="resume-input"
              placeholder="Paste your resume content here..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              className="min-h-[200px]"
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">
              Copy and paste the text content of your resume
            </p>
          </div>

          <Button
            onClick={handleAnalyze}
            disabled={isLoading || !resumeText.trim() || !jobDescription.trim()}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Zap className="mr-2 h-4 w-4" />
                Analyze Resume
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Score Card */}
          <Card>
            <CardHeader>
              <CardTitle>Match Score</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-4">
                <div className="relative w-24 h-24">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="50%"
                      cy="50%"
                      r="45%"
                      fill="none"
                      stroke="hsl(var(--muted))"
                      strokeWidth="8"
                    />
                    <motion.circle
                      cx="50%"
                      cy="50%"
                      r="45%"
                      fill="none"
                      stroke={
                        result.score >= 80
                          ? "#22c55e"
                          : result.score >= 60
                            ? "#eab308"
                            : "#ef4444"
                      }
                      strokeWidth="8"
                      strokeDasharray={`${result.score * 2.83} 283`}
                      initial={{ strokeDasharray: "0 283" }}
                      animate={{ strokeDasharray: `${result.score * 2.83} 283` }}
                      transition={{ duration: 1 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold">{result.score}</span>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Job Fit Score</p>
                  <p className="text-sm font-medium mt-2">{result.summary}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Strengths */}
          {result.strengths.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base text-green-600">
                  ✓ Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.strengths.map((strength, idx) => (
                    <li key={idx} className="flex gap-2 text-sm">
                      <span className="text-green-600 flex-shrink-0">•</span>
                      <span>{strength}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Gaps */}
          {result.gaps.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base text-amber-600 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Areas to Improve
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.gaps.map((gap, idx) => (
                    <li key={idx} className="flex gap-2 text-sm">
                      <span className="text-amber-600 flex-shrink-0">•</span>
                      <span>{gap}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}
    </div>
  );
}
