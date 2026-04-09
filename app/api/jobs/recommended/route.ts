import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { scrapeJobs } from "../../../../lib/services/job-scraper";
import { getResumeTextForAnalysis } from "@/lib/aws/s3";

const ROLE_KEYWORDS: Array<{ role: string; keywords: string[] }> = [
  {
    role: "frontend engineer",
    keywords: ["frontend", "front-end", "react", "next.js", "javascript"],
  },
  {
    role: "backend engineer",
    keywords: ["backend", "back-end", "node", "java", "spring", "api"],
  },
  {
    role: "full stack engineer",
    keywords: ["full stack", "fullstack", "mern", "mean"],
  },
  {
    role: "data scientist",
    keywords: ["data science", "machine learning", "python", "pandas", "numpy"],
  },
  {
    role: "devops engineer",
    keywords: ["devops", "docker", "kubernetes", "aws", "terraform"],
  },
  {
    role: "mobile developer",
    keywords: ["android", "ios", "react native", "flutter", "swift", "kotlin"],
  },
  {
    role: "software engineer",
    keywords: ["software engineer", "software developer", "computer science"],
  },
];

function inferRoleFromText(resumeText: string) {
  const text = resumeText.toLowerCase();
  let bestRole = "software engineer";
  let bestScore = 0;

  for (const entry of ROLE_KEYWORDS) {
    const score = entry.keywords.reduce((total, keyword) => {
      return total + (text.includes(keyword) ? 1 : 0);
    }, 0);

    if (score > bestScore) {
      bestScore = score;
      bestRole = entry.role;
    }
  }

  return bestRole;
}

async function getRecommendedJobsWithFallback(role: string) {
  const attempts = [
    { search: role, location: "India" },
    { search: `${role} developer`, location: "India" },
    { search: "software engineer", location: "India" },
    { search: "developer", location: "India" },
  ];

  for (const attempt of attempts) {
    const jobs = await scrapeJobs(attempt.search, attempt.location, {
      numPages: 2,
      maxResults: 80,
    });
    if (jobs.length > 0) {
      return jobs;
    }
  }

  return [];
}

export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const resumeKey = session.user.resumeUrl;

    if (!resumeKey) {
      return NextResponse.json(
        {
          success: false,
          requiresResume: true,
          error:
            "Please upload your resume to get personalized job suggestions",
        },
        { status: 400 },
      );
    }

    let inferredRole = "software engineer";

    try {
      const resumeText = await getResumeTextForAnalysis(resumeKey);
      inferredRole = inferRoleFromText(resumeText);
    } catch {
      inferredRole = "software engineer";
    }

    const jobs = await getRecommendedJobsWithFallback(inferredRole);

    return NextResponse.json({
      success: true,
      inferredRole,
      jobs,
    });
  } catch (error) {
    console.error("Recommended jobs error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get recommended jobs" },
      { status: 500 },
    );
  }
}
