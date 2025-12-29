import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Interface for job match analysis result
 */
export interface JobMatchAnalysis {
  score: number; // 0-100
  reasoning: string;
  matchedSkills: string[];
  missingSkills: string[];
}

/**
 * User profile for job matching
 */
export interface UserProfile {
  skills: string[];
  experience: string;
  preferredLocations: string[];
  preferredWorkArrangement: string;
}

/**
 * Job listing for analysis
 */
export interface JobListing {
  jobTitle: string;
  companyName: string;
  description: string;
  location?: string;
  workArrangement?: string;
}

/**
 * Initialize Gemini AI client
 */
let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY environment variable is not set. " +
          "Get it from https://makersuite.google.com/app/apikey"
      );
    }
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

/**
 * Calculate job match score using Gemini AI
 * Analyzes how well a candidate matches a job listing
 *
 * @param params.resume - User's resume text
 * @param params.userProfile - User's profile information
 * @param params.jobListing - Job listing details
 * @returns Job match analysis with score (0-100) and reasoning
 *
 * @example
 * const analysis = await calculateJobMatch({
 *   resume: "5+ years React experience...",
 *   userProfile: { skills: ["React", "Node.js"], ... },
 *   jobListing: { jobTitle: "Senior React Dev", ... }
 * });
 * console.log(`Match score: ${analysis.score}%`);
 */
export async function calculateJobMatch(params: {
  resume: string;
  userProfile: UserProfile;
  jobListing: JobListing;
}): Promise<JobMatchAnalysis> {
  try {
    const genai = getGenAI();
    const model = genai.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Build the prompt for job matching analysis
    const prompt = `You are an expert recruiter and job matching AI. Analyze how well this candidate matches the job listing and provide a detailed assessment.

CANDIDATE RESUME:
${params.resume}

CANDIDATE PROFILE:
- Core Skills: ${params.userProfile.skills.join(", ")}
- Experience Level: ${params.userProfile.experience}
- Preferred Locations: ${params.userProfile.preferredLocations.join(", ")}
- Preferred Work Arrangement: ${params.userProfile.preferredWorkArrangement}

JOB LISTING:
- Title: ${params.jobListing.jobTitle}
- Company: ${params.jobListing.companyName}
- Location: ${params.jobListing.location || "Not specified"}
- Work Arrangement: ${params.jobListing.workArrangement || "Not specified"}
- Description: ${params.jobListing.description}

Please provide your analysis in the following JSON format (respond with ONLY valid JSON, no markdown or extra text):
{
  "score": <integer between 0 and 100>,
  "reasoning": "<2-3 sentences explaining the overall fit>",
  "matchedSkills": ["<skill1>", "<skill2>", ...],
  "missingSkills": ["<skill1>", "<skill2>", ...]
}

Guidelines for scoring:
- 80-100: Excellent match with most required skills
- 60-79: Good match with some key skills present
- 40-59: Moderate match with potential gaps
- 20-39: Weak match with significant skill gaps
- 0-19: Poor match, not recommended`;

    // Call Gemini API
    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Parse JSON response
    let analysis: JobMatchAnalysis;
    try {
      // Try to extract JSON from the response (in case there's extra text)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in response");
      }
      analysis = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error("Failed to parse Gemini response:", response);
      throw new Error(
        `Failed to parse AI response: ${parseError instanceof Error ? parseError.message : "Invalid JSON"}`
      );
    }

    // Validate response structure
    if (
      typeof analysis.score !== "number" ||
      typeof analysis.reasoning !== "string" ||
      !Array.isArray(analysis.matchedSkills) ||
      !Array.isArray(analysis.missingSkills)
    ) {
      throw new Error("Invalid response structure from AI");
    }

    // Ensure score is within valid range
    if (analysis.score < 0 || analysis.score > 100) {
      analysis.score = Math.max(0, Math.min(100, analysis.score));
    }

    return analysis;
  } catch (error) {
    console.error("Error calculating job match:", error);
    throw new Error(
      `Failed to analyze job match: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/**
 * Generate sample job match for testing (without making API call)
 * Useful for development and testing
 */
export function getSampleJobMatch(): JobMatchAnalysis {
  return {
    score: 78,
    reasoning:
      "Strong technical match with 5+ years of relevant experience. Most core requirements are met, though some specializations are not mentioned in the resume.",
    matchedSkills: ["React", "TypeScript", "Node.js", "REST APIs", "Git"],
    missingSkills: ["GraphQL", "Docker", "Kubernetes"],
  };
}

/**
 * Validate if Gemini API key is configured
 * Useful for pre-flight checks
 */
export function isGeminiConfigured(): boolean {
  return !!process.env.GEMINI_API_KEY;
}
