import type { Job } from "@/lib/types";

type JSearchJob = {
  job_id?: string;
  job_title?: string;
  employer_name?: string;
  job_apply_link?: string;
  job_city?: string;
  job_state?: string;
  job_country?: string;
  job_is_remote?: boolean;
  job_employment_type?: string;
  job_description?: string;
  job_min_salary?: number;
  job_max_salary?: number;
  job_salary_currency?: string;
  job_posted_at_datetime_utc?: string;
  job_required_skills?: string[];
};

type JSearchResponse = {
  data?: JSearchJob[];
};

type CacheEntry = {
  expiresAt: number;
  jobs: Job[];
};

type ScrapeOptions = {
  numPages?: number;
  maxResults?: number;
};

const RAPID_API_HOST = process.env.RAPIDAPI_HOST || "jsearch.p.rapidapi.com";
const RAPID_API_KEY = process.env.RAPIDAPI_KEY || "";
const JSEARCH_NUM_PAGES = process.env.JSEARCH_NUM_PAGES || "2";
const CACHE_TTL_MS = 1000 * 60 * 3;

const cacheStore = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<Job[]>>();

function toJobType(type?: string): Job["type"] {
  const value = (type || "").toLowerCase();

  if (value.includes("part")) return "Part-time";
  if (value.includes("contract")) return "Contract";
  if (value.includes("remote")) return "Remote";
  return "Full-time";
}

function toDateString(value?: string): string {
  if (!value) {
    return new Date().toISOString().split("T")[0];
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().split("T")[0];
  }

  return parsed.toISOString().split("T")[0];
}

function toLocation(job: JSearchJob, fallbackLocation: string): string {
  if (job.job_is_remote) {
    return "Remote";
  }

  const parts = [job.job_city, job.job_state, job.job_country]
    .map((part) => part?.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts.join(", ") : fallbackLocation;
}

function toSalary(job: JSearchJob): string | undefined {
  if (job.job_min_salary == null && job.job_max_salary == null) {
    return undefined;
  }

  const currency = job.job_salary_currency || "USD";

  if (job.job_min_salary != null && job.job_max_salary != null) {
    return `${currency} ${job.job_min_salary} - ${job.job_max_salary}`;
  }

  return `${currency} ${job.job_min_salary ?? job.job_max_salary}`;
}

function toRequirements(job: JSearchJob): string[] {
  if (
    Array.isArray(job.job_required_skills) &&
    job.job_required_skills.length > 0
  ) {
    return job.job_required_skills.slice(0, 5);
  }

  const description = (job.job_description || "").replace(/\s+/g, " ").trim();
  if (!description) {
    return ["Check full details on the job site"];
  }

  return description
    .split(/[.!?]\s+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 5);
}

function toCountryCode(location?: string): string {
  const value = (location || "").trim().toLowerCase();

  if (!value) return "us";
  if (value.includes("india") || value === "in") return "in";
  if (
    value.includes("united states") ||
    value.includes("usa") ||
    value === "us"
  ) {
    return "us";
  }
  if (value.includes("united kingdom") || value === "uk" || value === "gb") {
    return "gb";
  }
  if (value.includes("canada") || value === "ca") return "ca";
  if (value.includes("australia") || value === "au") return "au";

  return "us";
}

export async function scrapeJobs(
  search: string,
  location?: string,
  options?: ScrapeOptions,
): Promise<Job[]> {
  if (!RAPID_API_KEY) {
    throw new Error("RAPIDAPI_KEY is not set");
  }

  const fallbackLocation = location?.trim() || "United States";
  const country = toCountryCode(location);
  const query = `${search} jobs in ${fallbackLocation}`.trim();
  const configuredPages = Number(JSEARCH_NUM_PAGES) || 1;
  const requestedPages = Math.max(
    1,
    options && options.numPages !== undefined
      ? options.numPages
      : configuredPages,
  );
  const maxResults = Math.max(1, options?.maxResults ?? 120);
  const cacheKey = `${query.toLowerCase()}|${country}|${requestedPages}|${maxResults}`;

  const now = Date.now();
  const cached = cacheStore.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.jobs;
  }

  const inFlight = inFlightRequests.get(cacheKey);
  if (inFlight) {
    return inFlight;
  }

  const fetchPromise = (async () => {
    const searchParams = new URLSearchParams({
      query,
      page: "1",
      num_pages: String(requestedPages),
      country,
      date_posted: "all",
    });

    const response = await fetch(
      `https://${RAPID_API_HOST}/search?${searchParams.toString()}`,
      {
        method: "GET",
        headers: {
          "x-rapidapi-key": RAPID_API_KEY,
          "x-rapidapi-host": RAPID_API_HOST,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(`JSearch failed with status ${response.status}`);
    }

    const payload = (await response.json()) as JSearchResponse;
    const rawJobs = payload.data || [];
    const dedupedRaw = new Map<string, JSearchJob>();

    for (const job of rawJobs) {
      const dedupeKey = `${job.job_id || ""}|${job.job_apply_link || ""}|${job.job_title || ""}|${job.employer_name || ""}`;
      if (!dedupedRaw.has(dedupeKey)) {
        dedupedRaw.set(dedupeKey, job);
      }
    }

    const seenIds = new Map<string, number>();
    const jobs = Array.from(dedupedRaw.values())
      .slice(0, maxResults)
      .map((job, index) => {
        const baseId = job.job_id || `jsearch-${index}`;
        const current = seenIds.get(baseId) || 0;
        seenIds.set(baseId, current + 1);
        const uniqueId = current === 0 ? baseId : `${baseId}-${current}`;

        return {
          id: uniqueId,
          title: job.job_title || "Untitled role",
          company: job.employer_name || "Unknown Company",
          sourceUrl: job.job_apply_link,
          location: toLocation(job, fallbackLocation),
          type: toJobType(job.job_employment_type),
          salary: toSalary(job),
          description: (job.job_description || "No description available.")
            .replace(/\s+/g, " ")
            .trim(),
          requirements: toRequirements(job),
          postedAt: toDateString(job.job_posted_at_datetime_utc),
        };
      });

    cacheStore.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      jobs,
    });

    return jobs;
  })();

  inFlightRequests.set(cacheKey, fetchPromise);

  try {
    return await fetchPromise;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}
