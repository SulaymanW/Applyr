import { NextRequest, NextResponse } from "next/server";
// import { getAuth } from "@clerk/nextjs/server"; // TODO: Replace with Convex auth
import { calculateJobMatch, getSampleJobMatch } from "@/lib/ai/gemini-client";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * POST /api/automation/analyze-jobs
 *
 * Analyzes job listings using Gemini AI to calculate match scores
 *
 * Request body:
 * {
 *   jobListingIds: string[],    // Array of job listing IDs to analyze
 *   useSampleData?: boolean     // For testing without Gemini API key
 * }
 *
 * Response:
 * {
 *   success: boolean,
 *   analyzed: number,
 *   results: {
 *     jobListingId: string,
 *     matchScore: number,
 *     reasoning: string
 *   }[],
 *   error?: string
 * }
 */
export async function POST(request: NextRequest) {
  try {
    // TODO: Implement Convex auth for API routes
    // For now, auth check is disabled - consider moving this logic to Convex actions
    // const { userId } = getAuth(request);
    // if (!userId) {
    //   return NextResponse.json(
    //     { error: "Unauthorized" },
    //     { status: 401 }
    //   );
    // }

    // Parse request body
    const { jobListingIds = [], useSampleData } = await request.json();

    // Validate input
    if (!Array.isArray(jobListingIds)) {
      return NextResponse.json(
        { error: "jobListingIds must be an array" },
        { status: 400 }
      );
    }

    if (jobListingIds.length === 0) {
      return NextResponse.json(
        { error: "At least one job listing ID is required" },
        { status: 400 }
      );
    }

    // Limit to 10 jobs at a time to avoid timeouts
    if (jobListingIds.length > 10) {
      return NextResponse.json(
        {
          error: "Maximum 10 jobs per request. Please try again with fewer jobs.",
        },
        { status: 400 }
      );
    }

    // Get Convex user from Clerk user ID
    const convexUser = await convex.query(api.users.getUserByClerkId, {
      clerkId: userId,
    });

    if (!convexUser) {
      return NextResponse.json(
        { error: "User not found in database" },
        { status: 404 }
      );
    }

    // Get user profile from database
    // For now, use placeholder values - in the future, fetch from user profile
    const userProfile = {
      skills: ["JavaScript", "React", "TypeScript", "Node.js", "Python"],
      experience: "5-7 years in software engineering",
      preferredLocations: ["San Francisco", "Remote", "Los Angeles"],
      preferredWorkArrangement: "remote",
    };

    // Get resume from user's documents (for now use placeholder)
    const resume =
      "Software Engineer with 5+ years of experience in full-stack web development. " +
      "Proficient in React, TypeScript, Node.js, and cloud technologies. " +
      "Led multiple projects from concept to production.";

    // Analyze each job
    const results = [];
    const errors: string[] = [];

    for (const jobId of jobListingIds) {
      try {
        // Get job listing details
        const job = await convex.query(api.jobListings.getJobListing, {
          id: jobId as any,
        });

        if (!job) {
          errors.push(`Job listing ${jobId} not found`);
          continue;
        }

        // Skip if already analyzed with a high score
        if (job.matchScore !== undefined) {
          results.push({
            jobListingId: jobId,
            matchScore: job.matchScore,
            reasoning: "Previously analyzed",
          });
          continue;
        }

        // Analyze job using Gemini or sample data
        let analysis;
        try {
          if (useSampleData) {
            // Use sample data for testing
            console.log(`Using sample data for job ${jobId}`);
            analysis = getSampleJobMatch();
          } else {
            // Use Gemini AI
            analysis = await calculateJobMatch({
              resume,
              userProfile,
              jobListing: {
                jobTitle: job.jobTitle,
                companyName: job.companyName,
                description: job.description,
                location: job.location,
                workArrangement: job.workArrangement,
              },
            });
          }
        } catch (analyzeError) {
          const errorMsg = analyzeError instanceof Error ? analyzeError.message : "Unknown error";
          errors.push(`Failed to analyze "${job.jobTitle}": ${errorMsg}`);
          continue;
        }

        // Update job with match score
        try {
          await convex.mutation(api.jobListings.updateJobMatch, {
            jobListingId: jobId as any,
            matchScore: analysis.score,
          });
        } catch (updateError) {
          errors.push(
            `Failed to save score for "${job.jobTitle}": ${updateError instanceof Error ? updateError.message : "Unknown error"}`
          );
          continue;
        }

        // Add to results
        results.push({
          jobListingId: jobId,
          matchScore: analysis.score,
          reasoning: analysis.reasoning,
        });
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : "Unknown error";
        errors.push(`Error processing job ${jobId}: ${errorMsg}`);
      }
    }

    // Return results
    return NextResponse.json({
      success: errors.length === 0 || results.length > 0,
      analyzed: results.length,
      results,
      errors: errors.length > 0 ? errors : undefined,
      message:
        results.length === 0
          ? "No jobs were successfully analyzed"
          : `Analyzed ${results.length} job(s)${
              errors.length > 0 ? ` with ${errors.length} error(s)` : ""
            }`,
    });
  } catch (error) {
    console.error("API error:", error);

    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Failed to analyze jobs",
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/automation/analyze-jobs
 * Returns health check status
 */
export async function GET(request: NextRequest) {
  return NextResponse.json({
    status: "ok",
    message: "Job analysis API is operational",
    note: "Use POST method to analyze jobs",
  });
}
