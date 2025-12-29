Below is a practical high‑level design for an n8n workflow that:

Picks up relevant job openings from LinkedIn

Uses an existing CV/profile to prepare an application

Fills required fields via an external “auto‑apply” API or RPA layer

Sends the outcome to Slack

Because LinkedIn does not offer a public “auto‑apply” API and form filling requires either a third‑party actor (e.g. Apify) or your own headless browser/RPA, this design assumes you plug in such an API where indicated.
​
​

1. Overview of the Workflow
End‑to‑end flow in n8n:

Trigger – Run every X minutes/hours (Cron node)

Get LinkedIn jobs – Use an API/actor to scrape jobs from a LinkedIn Jobs search URL (e.g. Apify LinkedIn Job Scraper) and return job JSON.
​

Filter & deduplicate – Only keep new jobs that match your criteria and are not already applied to.

For each job (Item Lists / Split In Batches):

Build a job+profile prompt (existing CV + job description).

Call LLM/API to extract structured fields from your CV (if not already done) and generate tailored answers.

Call Auto‑Apply HTTP API (your RPA/headless‑browser backend) to submit the application with:

CV file

Pre‑filled profile data

Generated answers

Parse the response (success/failure, application ID, URL).

Log to a store (e.g. Google Sheets / DB) for tracking.

Send a Slack message summarizing what happened.

2. Nodes You’ll Use (Conceptual List)
Cron – schedule the job search.

HTTP Request (Apify / custom) – to scrape LinkedIn jobs.
​

IF / Switch – filter by keywords, location, salary, etc.

Function / Item Lists – map job JSON into a standard structure and deduplicate.

Set / Move Binary Data – attach your CV file or CV URL from storage.

HTTP Request (AI / OpenAI / custom LLM) – generate structured answers and map CV fields.

HTTP Request (Auto‑Apply) – send job + CV + answers to your own automation backend that does the actual form filling on LinkedIn or the company ATS.

Google Sheets / PostgreSQL – log each attempt and outcome; you can also reuse Job Tracker data.
​

Slack node – post outcome messages to a channel or DM.
​
​

3. Step‑by‑Step Workflow Design
3.1 Trigger and job search
Cron node

Runs every 1–3 hours (or once a day).

Output: a single trigger item.

Set node – configuration

Store:

linkedinSearchUrl – LinkedIn jobs search URL for your role and location.

minSalary, locations[], requiredKeywords[], etc.

This makes the flow easy to reuse.

HTTP Request – “Get LinkedIn Jobs”

Method: POST

URL: Apify or similar LinkedIn Jobs actor endpoint (or your own scraper API).
​
​

Body: includes the linkedinSearchUrl, pagination, filters, etc.

Response: array of job objects, e.g.

json
{
  title: Senior Product Designer,
  company: Acme Inc,
  location: London, England, United Kingdom,
  linkedinUrl: https://www.linkedin.com/jobs/view/...,
  description: ...,
  postedAt: 2025-12-26T10:00:00Z
}
Function node – normalize jobs

Convert API response into an array with consistent fields:

jobTitle, company, location, url, description, postedAt, platform = LinkedIn.

IF / Function – filter and deduplicate

Filter out:

Locations not in your target list.

Jobs older than X days.

Titles that don’t include your target keywords.

Deduplicate using a store (Sheets/DB) by url or company+title so you don’t re‑apply.

Use a Google Sheets / DB node to check if job URL already exists; only pass new ones forward.
​

Split In Batches

Take e.g. 5–10 jobs per execution to avoid rate limits on LinkedIn/scraper/AI.

3.2 Use existing CV and prepare application content
Assume you already have a structured profile or CV stored somewhere.

HTTP Request / Drive / S3 node – “Get CV”

Either:

Download a PDF/DOCX from Google Drive / S3, or

Read structured JSON from your Job Tracker profile (e.g. via API).
​

Optional: LLM CV parser (one‑off / pre‑run)

You can pre‑parse your CV into JSON (name, experience, skills, education, etc.) once and store it, rather than on every run.

If you do parse every time:

HTTP Request to your own AI endpoint or OpenAI/Anthropic:

Input: raw CV text.

Output: structured JSON with skills[], experience[], summary, etc.

Function node – assemble prompt input
For each job:

Build a JSON object:

json
{
  job: {
    title: ...,
    company: ...,
    description: ...,
    location: ...,
    url: ...
  },
  candidateProfile: {
    summary: ...,
    skills: [...],
    experience: [...],
    education: [...]
  }
}
This will be sent to the AI to generate tailored answers and mapping.

HTTP Request – “AI Job‑Specific Answers”

Method: POST

URL: your AI backend endpoint.

Body: the job+candidateProfile object and instructions like:

Generate:

motivationAnswer – “Why do you want to work here?”

strengthsAnswer – “Why are you a good fit?”

compensationExpectation formatted as required.

Any other standard fields that typical ATS asks.

Response example:

json
{
  motivationAnswer: ...,
  strengthsAnswer: ...,
  relocationWilling: true,
  visaStatus: No sponsorship required,
  salaryExpectation: £80,000 - £90,000,
  noticePeriod: 1 month
}
Now you have:

Job data (LinkedIn)

Structured profile data

AI‑generated answers

CV file or URL

3.3 Auto‑applying (filling forms via API/RPA)
Because n8n itself cannot drive a browser to click “Apply” on LinkedIn, you need an external “Auto‑Apply” service:

Either your own Playwright/Puppeteer backend that:

Logs into LinkedIn/ATS using stored credentials.

Navigates to job.url.

Clicks Easy Apply or opens the ATS.

Fills fields using JSON you provide.

Uploads CV.

Submits the form.

Returns a result JSON.

Or a third‑party “auto apply” / RPA API where you send job+profile+answers.

In n8n:

HTTP Request – “Auto Apply”

Method: POST

URL: https://your-rpa-backend/apply

Body JSON:

json
{
  jobUrl: https://www.linkedin.com/jobs/view/...,
  platform: LinkedIn,
  cvUrl: https://storage.example.com/cv.pdf,
  profile: { ... },
  answers: {
    motivation: ...,
    strengths: ...,
    salary: £80,000 - £90,000,
    noticePeriod: 1 month,
    visaStatus: No sponsorship required
  }
}
Your RPA backend:

Reads this payload.

Uses headless browser automation to complete the application.

Returns something like:

json
{
  status: success,
  applicationId: 123456,
  platformReferenceId: linkedin-application-xyz,
  submittedAt: 2025-12-27T21:55:00Z,
  screenshotUrl: https://storage.example.com/proof.png,
  notes: Submitted via Easy Apply 2-step form.
}
Or on failure:

json
{
  status: error,
  errorType: 2FA_REQUIRED,
  errorMessage: LinkedIn requested 2FA login.,
  step: login
}
IF node – handle success vs failure

Condition: status == success.

Success branch:

Continue to logging and Slack.

Failure branch:

Log as failed attempt with error details.

Optionally send a separate Slack alert if a job failed due to login or captcha.

Google Sheets / DB node – “Log Application”

Append a row with:

dateTime

jobTitle

company

location

jobUrl

platform (LinkedIn)

applicationStatus (“applied”, “failed”, etc.)

applicationId / platformReferenceId

screenshotUrl

errorType / errorMessage (if any)

This log ties into your Job Tracker system.
​

4. Slack Notification Structure
Use the Slack node (or HTTP Request → Slack API) to send a message for each job processed.
​
​

Slack node – “Send result to Slack”

Resource: Message

Operation: Post / Send to channel (e.g. #job‑applications).

Channel: configurable input.

Message text (basic version):

text
New auto-application submitted ✅

*Job*: Senior Product Designer
*Company*: Acme Inc
*Location*: London, UK
*Source*: LinkedIn
*URL*: https://www.linkedin.com/jobs/view/...

*Status*: success
*Application ID*: 123456
*Submitted at*: 2025-12-27 21:55 UTC
*Notes*: Submitted via Easy Apply. 2-step form.

View in tracker: https://yourtracker.app/applications/123456
For failures:

text
Auto-application failed ⚠️

*Job*: Senior Product Designer
*Company*: Acme Inc
*URL*: https://www.linkedin.com/jobs/view/...

*Status*: error
*Error Type*: 2FA_REQUIRED
*Details*: LinkedIn requested 2FA login. Manual intervention needed.
You can also use Slack blocks for richer formatting and buttons (e.g. “Open Job”, “Open Application in Tracker”).
​
​

5. Handling LinkedIn & Legal / Practical Constraints
Important considerations:

LinkedIn TOS & scraping:

Direct scraping via your own HTTP requests or unofficial methods can violate LinkedIn’s terms.

Many production‑grade workflows rely on Apify, Bright Data, or similar providers that handle compliance and anti‑bot challenges.
​
​

Auto applying:

n8n cannot fill LinkedIn forms by itself; it must call your RPA/Playwright/Puppeteer service that runs a real browser session (ideally with proper anti‑bot practices and your own account).

You must safely store login credentials for LinkedIn/ATS and handle 2FA.

Security:

Store CV and personal data securely (encrypted at rest and in transit).

Only send minimal necessary info to external services.

6. Example Node Order (Plain List)
You could structure your n8n workflow roughly as:

Cron

Set (config: LinkedIn URL, filters)

HTTP Request – LinkedIn jobs via Apify/Bright Data

Function – normalize job fields

Google Sheets / DB – check already applied

Function / IF – filter and deduplicate

Split In Batches – process max N jobs per run

(Inside batch loop)

Get CV (Drive/S3) and/or get parsed profile JSON

HTTP Request – AI answers generator

HTTP Request – Auto‑Apply backend

IF – success vs failure

Google Sheets / DB – log

Slack – send result message

This gives you exactly what you asked for: automatic pickup of LinkedIn jobs, CV‑based tailored applications, required field filling via an external auto‑apply layer, and Slack notifications summarizing outcomes.
