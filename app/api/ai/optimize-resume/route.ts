import { optimizeResume } from "@/lib/ai/openai";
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

    const suggestions = await optimizeResume(resume, jobDescription);

    return NextResponse.json({
      success: true,
      content: suggestions,
    });
  } catch (error) {
    console.error("Resume optimization error:", error);
    return NextResponse.json(
      { error: "Failed to optimize resume" },
      { status: 500 }
    );
  }
}
