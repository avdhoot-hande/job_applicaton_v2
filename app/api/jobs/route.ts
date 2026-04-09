import { NextRequest, NextResponse } from "next/server";
import { scrapeJobs } from "@/lib/services/job-scraper";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const search = searchParams.get("search") || "";
  const type = searchParams.get("type") || "all";
  const location = searchParams.get("location") || "India";

  if (!search.trim()) {
    return NextResponse.json({ jobs: [] });
  }

  try {
    let jobs = await scrapeJobs(search.trim(), location.trim() || "India", {
      numPages: 1,
      maxResults: 40,
    });

    if (type !== "all") {
      jobs = jobs.filter((job) => job.type === type);
    }

    if (location.trim()) {
      const locationLower = location.trim().toLowerCase();
      const locationFiltered = jobs.filter((job) => {
        const jobLocation = job.location.toLowerCase();
        return (
          jobLocation.includes(locationLower) ||
          job.type === "Remote" ||
          jobLocation.includes("worldwide") ||
          jobLocation.includes("anywhere")
        );
      });

      if (locationFiltered.length > 0) {
        jobs = locationFiltered;
      }
    }

    return NextResponse.json({ jobs });
  } catch (error) {
    console.error("Job scraper error:", error);
    return NextResponse.json({ jobs: [] });
  }
}
