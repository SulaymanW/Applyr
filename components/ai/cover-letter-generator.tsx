"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Copy, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

interface CoverLetterGeneratorProps {
  jobTitle?: string;
  companyName?: string;
  jobDescription?: string;
}

export function CoverLetterGenerator({
  jobTitle = "",
  companyName = "",
  jobDescription = "",
}: CoverLetterGeneratorProps) {
  const [formData, setFormData] = useState({
    jobTitle,
    companyName,
    jobDescription,
    resumeHighlights: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [generatedLetter, setGeneratedLetter] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  const handleGenerate = async () => {
    if (!formData.jobTitle.trim()) {
      toast.error("Please enter a job title");
      return;
    }

    if (!formData.companyName.trim()) {
      toast.error("Please enter a company name");
      return;
    }

    if (!formData.jobDescription.trim()) {
      toast.error("Please enter a job description");
      return;
    }

    if (!formData.resumeHighlights.trim()) {
      toast.error("Please enter your resume highlights");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/ai/generate-cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Generation failed");

      const data = await response.json();
      setGeneratedLetter(data.content);
      toast.success("Cover letter generated successfully");
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("Failed to generate cover letter");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedLetter);
    setIsCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([generatedLetter], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `cover-letter-${formData.companyName.toLowerCase().replace(/\s+/g, "-")}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Cover letter downloaded");
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-500" />
            Cover Letter Generator
          </CardTitle>
          <CardDescription>
            Generate a professional cover letter tailored to the job
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="job-title">Job Title *</Label>
              <Input
                id="job-title"
                placeholder="e.g., Senior Software Engineer"
                value={formData.jobTitle}
                onChange={(e) =>
                  setFormData({ ...formData, jobTitle: e.target.value })
                }
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company-name">Company Name *</Label>
              <Input
                id="company-name"
                placeholder="e.g., Google"
                value={formData.companyName}
                onChange={(e) =>
                  setFormData({ ...formData, companyName: e.target.value })
                }
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="job-description">Job Description *</Label>
            <Textarea
              id="job-description"
              placeholder="Paste the job description here..."
              value={formData.jobDescription}
              onChange={(e) =>
                setFormData({ ...formData, jobDescription: e.target.value })
              }
              className="min-h-[150px]"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="resume-highlights">Your Key Achievements *</Label>
            <Textarea
              id="resume-highlights"
              placeholder="List 3-5 key accomplishments that are relevant to this role..."
              value={formData.resumeHighlights}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  resumeHighlights: e.target.value,
                })
              }
              className="min-h-[120px]"
              disabled={isLoading}
            />
            <p className="text-xs text-muted-foreground">
              Example: "Led migration of legacy system to microservices, reducing latency by 60%"
            </p>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Cover Letter
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Generated Letter */}
      {generatedLetter && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Generated Cover Letter</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
                    className="gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    {isCopied ? "Copied!" : "Copy"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownload}
                    className="gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="whitespace-pre-wrap text-sm leading-relaxed bg-muted/50 p-4 rounded-lg border">
                  {generatedLetter}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">💡 Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  • Personalize the greeting with the hiring manager's name if possible
                </li>
                <li>
                  • Review and customize any generic sections to match your unique experience
                </li>
                <li>• Keep it to one page maximum</li>
                <li>• Proofread carefully before sending</li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
