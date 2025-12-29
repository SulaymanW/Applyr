import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function optimizeResume(
  resumeText: string,
  jobDescription: string
): Promise<string> {
  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 2000,
    messages: [
      {
        role: "user",
        content: `You are an expert resume writer and career coach. Analyze the following resume and job description, then provide specific, actionable improvements to make the resume more relevant to the job.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Provide your response as a structured list of improvements with:
1. Key skills to highlight or add
2. Keywords from the job description to incorporate
3. Specific bullet points to modify or add
4. Overall formatting/structure suggestions

Be specific and practical.`,
      },
    ],
  });

  const textContent = message.content.find((block) => block.type === "text");
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text response from Claude");
  }

  return textContent.text;
}

export async function generateCoverLetter(
  jobTitle: string,
  companyName: string,
  jobDescription: string,
  resumeHighlights: string
): Promise<string> {
  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1500,
    messages: [
      {
        role: "user",
        content: `You are an expert cover letter writer. Generate a professional, compelling cover letter for the following position.

JOB TITLE: ${jobTitle}
COMPANY: ${companyName}

JOB DESCRIPTION:
${jobDescription}

KEY RESUME HIGHLIGHTS:
${resumeHighlights}

Write a professional cover letter that:
1. Opens with a strong hook showing genuine interest in the company
2. Highlights 2-3 key accomplishments that match the job requirements
3. Shows understanding of the company and role
4. Closes with a clear call to action
5. Is approximately 300-400 words

Format it as a proper business letter with proper salutation and closing.`,
      },
    ],
  });

  const textContent = message.content.find((block) => block.type === "text");
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text response from Claude");
  }

  return textContent.text;
}

export async function analyzeJobFit(
  resumeText: string,
  jobDescription: string
): Promise<{
  score: number;
  summary: string;
  strengths: string[];
  gaps: string[];
}> {
  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1500,
    messages: [
      {
        role: "user",
        content: `Analyze how well this resume matches the job description. Provide a JSON response.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Respond with ONLY valid JSON in this format:
{
  "score": <number 0-100>,
  "summary": "<brief 1-2 sentence summary>",
  "strengths": ["<strength1>", "<strength2>", ...],
  "gaps": ["<gap1>", "<gap2>", ...]
}

Be realistic and constructive.`,
      },
    ],
  });

  const textContent = message.content.find((block) => block.type === "text");
  if (!textContent || textContent.type !== "text") {
    throw new Error("No text response from Claude");
  }

  try {
    return JSON.parse(textContent.text);
  } catch {
    throw new Error("Invalid JSON response from Claude");
  }
}
