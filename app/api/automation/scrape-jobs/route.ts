import { NextRequest, NextResponse } from "next/server";
// import { getAuth } from "@clerk/nextjs/server"; // TODO: Replace with Convex auth
import { scrapeLinkedInJobs, getSampleJobs } from "@/lib/scraper/apify-client";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

/**
 * POST /api/automation/scrape-jobs
 *
 * Scrapes job listings from LinkedIn based on search URL
 *
 * Request body:
 * {
 *   searchUrl: string,  // LinkedIn job search URL
 *   platform: string,   // "linkedin" (currently only supported)
 *   useSampleData?: boolean  // For testing without Apify API
 * }
 *
 * Response:
 * {
 *   success: boolean,
 *   jobsFound: number,
 *   jobsSaved: number,
 *   duplicates: number,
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
    const { searchUrl, platform = "linkedin", useSampleData } = await request.json();

    // Validate required fields
    if (!searchUrl || typeof searchUrl !== "string") {
      return NextResponse.json(
        { error: "searchUrl is required and must be a string" },
        { status: 400 }
      );
    }

    if (platform !== "linkedin") {
      return NextResponse.json(
        { error: "Only LinkedIn platform is currently supported" },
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

    // Scrape jobs from LinkedIn
    let jobs;
    try {
      if (useSampleData) {
        // Use sample data for testing (doesn't require Apify API key)
        console.log("Using sample job data for testing");
        jobs = getSampleJobs();
      } else {
        // Use real Apify scraper
        jobs = await scrapeLinkedInJobs({
          searchUrl,
          maxResults: 50,
        });
      }
    } catch (scrapeError) {
      console.error("Scraping error:", scrapeError);
      return NextResponse.json(
        {
          error:
            scrapeError instanceof Error
              ? scrapeError.message
              : "Failed to scrape jobs",
        },
        { status: 500 }
      );
    }

    if (!jobs || jobs.length === 0) {
      return NextResponse.json({
        success: true,
        jobsFound: 0,
        jobsSaved: 0,
        duplicates: 0,
        message: "No jobs found matching the search criteria",
      });
    }

    // Save jobs to database
    let saved = 0;
    let duplicates = 0;
    const errors: string[] = [];

    for (const job of jobs) {
      try {
        const result = await convex.mutation(api.jobListings.saveJobListing, {
          userId: convexUser._id,
          platform,
          ...job,
        });

        if (result.duplicate) {
          duplicates++;
        } else {
          saved++;
        }
      } catch (error) {
        errors.push(
          `Failed to save job "${job.jobTitle}": ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    }

    // Return success response
    return NextResponse.json({
      success: true,
      jobsFound: jobs.length,
      jobsSaved: saved,
      duplicates,
      errors: errors.length > 0 ? errors : undefined,
      message: `Found ${jobs.length} jobs, saved ${saved} new listings${
        duplicates > 0 ? `, ${duplicates} duplicates` : ""
      }`,
    });
  } catch (error) {
    console.error("API error:", error);

    // Handle unexpected errors
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        error: "Failed to scrape jobs",
        details: errorMessage,
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/automation/scrape-jobs
 * Returns health check status
 */
export async function GET(request: NextRequest) {
  return NextResponse.json({
    status: "ok",
    message: "Job scraping API is operational",
    note: "Use POST method to trigger a scrape",
  });
}
