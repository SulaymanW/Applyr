import { analyzeJobFit } from "@/lib/ai/openai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { resume, jobDescription } = await request.json();

    if (!resume || !jobDescription) {
      return NextResponse.json(
        { error: "Resume and job description are required" },
        { status: 400 }
      );
    }

    const analysis = await analyzeJobFit(resume, jobDescription);

    return NextResponse.json({
      success: true,
      ...analysis,
    });
  } catch (error) {
    console.error("Job analysis error:", error);
    return NextResponse.json(
      { error: "Failed to analyze job fit" },
      { status: 500 }
    );
  }
}
