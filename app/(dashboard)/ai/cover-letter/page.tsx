"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { CoverLetterGenerator } from "@/components/ai/cover-letter-generator";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Cover Letter Generator Page
 * Helps users generate professional cover letters
 */
export default function CoverLetterPage() {
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cover Letter Generator"
        description="Generate professional cover letters tailored to each job application"
      />

      <CoverLetterGenerator
        jobTitle={jobTitle}
        companyName={companyName}
        jobDescription=""
      />

      {/* Tips Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Best Practices</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <h4 className="font-semibold mb-1">✓ What Makes a Great Cover Letter</h4>
            <ul className="space-y-1 text-muted-foreground ml-4 list-disc">
              <li>Personalized to the company and role</li>
              <li>Shows understanding of the company's mission</li>
              <li>Highlights relevant accomplishments</li>
              <li>Professional tone but with personality</li>
              <li>One page maximum</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-1">✗ Common Mistakes to Avoid</h4>
            <ul className="space-y-1 text-muted-foreground ml-4 list-disc">
              <li>Generic templates without customization</li>
              <li>Repeating resume verbatim</li>
              <li>Spelling and grammar errors</li>
              <li>Making it too long</li>
              <li>Focusing too much on what you want vs what you can offer</li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-1">💡 Pro Tips</h4>
            <ul className="space-y-1 text-muted-foreground ml-4 list-disc">
              <li>Research the company before writing</li>
              <li>Use metrics and specific examples</li>
              <li>Show enthusiasm for the role</li>
              <li>Address any requirements from the job posting</li>
              <li>Have someone else review it before submitting</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
