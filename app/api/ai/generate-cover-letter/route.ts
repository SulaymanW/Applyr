import { generateCoverLetter } from "@/lib/ai/openai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { jobTitle, companyName, jobDescription, resumeHighlights } =
      await request.json();

    if (!jobTitle || !companyName || !jobDescription || !resumeHighlights) {
      return NextResponse.json(
        {
          error: "Job title, company name, job description, and resume highlights are required",
        },
        { status: 400 }
      );
    }

    const coverLetter = await generateCoverLetter(
      jobTitle,
      companyName,
      jobDescription,
      resumeHighlights
    );

    return NextResponse.json({
      success: true,
      content: coverLetter,
    });
  } catch (error) {
    console.error("Cover letter generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate cover letter" },
      { status: 500 }
    );
  }
}
