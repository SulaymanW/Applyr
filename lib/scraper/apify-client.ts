import { ApifyClient } from "apify-client";

/**
 * Interface for scraped job listings
 */
export interface ScrapedJob {
  externalId: string; // Platform's unique job ID
  jobTitle: string;
  companyName: string;
  location?: string;
  workArrangement?: string;
  salaryRange?: string;
  jobUrl: string;
  description: string;
  postedAt?: number; // Unix timestamp
}

/**
 * Initialize Apify client with API key from environment
 */
const client = new ApifyClient({
  token: process.env.APIFY_API_KEY,
});

/**
 * Detect work arrangement from job title and description
 * Looks for common keywords to categorize remote, hybrid, or onsite
 */
function detectWorkArrangement(
  title: string,
  description: string
): string | undefined {
  const text = `${title} ${description}`.toLowerCase();

  if (text.includes("remote")) return "remote";
  if (text.includes("hybrid")) return "hybrid";
  if (text.includes("on-site") || text.includes("onsite")) return "onsite";

  return undefined;
}

/**
 * Scrape LinkedIn jobs from a search URL
 *
 * @param params.searchUrl - LinkedIn job search URL
 * @param params.maxResults - Maximum number of jobs to scrape (default: 50)
 * @returns Array of scraped job listings
 *
 * @example
 * const jobs = await scrapeLinkedInJobs({
 *   searchUrl: "https://www.linkedin.com/jobs/search?keywords=react",
 *   maxResults: 50,
 * });
 */
export async function scrapeLinkedInJobs(params: {
  searchUrl: string;
  maxResults?: number;
}): Promise<ScrapedJob[]> {
  try {
    if (!process.env.APIFY_API_KEY) {
      throw new Error(
        "APIFY_API_KEY environment variable is not set. " +
          "Get it from https://apify.com/api"
      );
    }

    // Call Apify's LinkedIn Jobs Scraper actor
    const run = await client.actor("apify/linkedin-jobs-scraper").call({
      startUrls: [{ url: params.searchUrl }],
      maxItems: params.maxResults || 50,
    });

    // Get the results from the actor run
    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    if (!Array.isArray(items)) {
      console.warn("Unexpected Apify response format");
      return [];
    }

    // Transform Apify response to our ScrapedJob interface
    return items.map((item: any) => ({
      externalId: item.positionId || item.id || "",
      jobTitle: item.positionTitle || item.title || "Unknown",
      companyName: item.companyName || item.company || "Unknown",
      location: item.location || undefined,
      workArrangement: detectWorkArrangement(
        item.positionTitle || "",
        item.description || ""
      ),
      salaryRange: item.salary || undefined,
      jobUrl: item.positionLink || item.link || "",
      description: item.description || "",
      postedAt: item.postedDate ? new Date(item.postedDate).getTime() : undefined,
    }));
  } catch (error) {
    console.error("Error scraping LinkedIn jobs:", error);
    throw new Error(
      `Failed to scrape LinkedIn jobs: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Scrape Indeed jobs from a search URL (placeholder for future implementation)
 * Currently not implemented - only LinkedIn is supported
 */
export async function scrapeIndeedJobs(params: {
  searchUrl: string;
  maxResults?: number;
}): Promise<ScrapedJob[]> {
  throw new Error(
    "Indeed scraping is not yet implemented. Currently only LinkedIn is supported."
  );
}

/**
 * Get a sample of scraped jobs for testing without making real API calls
 * Useful for development and testing
 */
export function getSampleJobs(): ScrapedJob[] {
  return [
    {
      externalId: "job-123",
      jobTitle: "Senior React Developer",
      companyName: "Tech Corp",
      location: "San Francisco, CA",
      workArrangement: "remote",
      salaryRange: "$150k - $200k",
      jobUrl: "https://linkedin.com/jobs/123",
      description: "We are looking for a senior React developer...",
      postedAt: Date.now() - 86400000, // 1 day ago
    },
    {
      externalId: "job-124",
      jobTitle: "Full Stack JavaScript Engineer",
      companyName: "Startup Inc",
      location: "New York, NY",
      workArrangement: "hybrid",
      salaryRange: "$120k - $160k",
      jobUrl: "https://linkedin.com/jobs/124",
      description: "Join our growing startup team...",
      postedAt: Date.now() - 172800000, // 2 days ago
    },
    {
      externalId: "job-125",
      jobTitle: "Frontend Engineer",
      companyName: "Finance Co",
      location: "London, UK",
      workArrangement: "onsite",
      salaryRange: "£100k - £130k",
      jobUrl: "https://linkedin.com/jobs/125",
      description: "Build beautiful financial software...",
      postedAt: Date.now() - 259200000, // 3 days ago
    },
  ];
}
