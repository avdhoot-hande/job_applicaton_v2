import type { Job } from "@/lib/types";

type RemotiveJob = {
  id: number;
  title: string;
  company_name: string;
  url?: string;
  candidate_required_location?: string;
  job_type?: string;
  salary?: string;
  description: string;
  publication_date: string;
};

type RemotiveResponse = {
  jobs: RemotiveJob[];
};

type MuseJob = {
  id: number;
  name: string;
  contents?: string;
  publication_date?: string;
  refs?: {
    landing_page?: string;
  };
  company?: {
    name?: string;
  };
  locations?: Array<{
    name?: string;
  }>;
  type?: string;
  levels?: Array<{
    name?: string;
  }>;
};

type MuseResponse = {
  results?: MuseJob[];
};

type ArbeitNowJob = {
  slug: string;
  title: string;
  company_name: string;
  description?: string;
  location?: string;
  remote?: boolean;
  url?: string;
  created_at?: string;
  salary?: string;
  job_types?: string[];
};

type ArbeitNowResponse = {
  data?: ArbeitNowJob[];
};

type GoogleJob = {
  title: string;
  url: string;
  snippet?: string;
};

type FreshersworldJob = {
  title: string;
  company: string;
  location: string;
  url?: string;
};

function toJobType(jobType?: string): Job["type"] {
  const value = (jobType || "").toLowerCase();

  if (value.includes("part")) return "Part-time";
  if (value.includes("contract")) return "Contract";
  if (value.includes("remote")) return "Remote";
  return "Full-time";
}

function stripHtml(input: string): string {
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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

function decodeGoogleUrl(rawUrl: string): string {
  try {
    return decodeURIComponent(rawUrl);
  } catch {
    return rawUrl;
  }
}

function extractGoogleJobs(html: string): GoogleJob[] {
  const jobs: GoogleJob[] = [];
  const seen = new Set<string>();
  const resultPattern =
    /<a[^>]+href="\/url\?q=([^"&]+)[^\"]*"[^>]*>([\s\S]*?)<\/a>/g;
  let match: RegExpExecArray | null;

  while ((match = resultPattern.exec(html)) !== null && jobs.length < 10) {
    const url = decodeGoogleUrl(match[1]);
    const block = match[2];
    const titleMatch = block.match(/<h3[^>]*>([\s\S]*?)<\/h3>/);
    const title = stripHtml(titleMatch?.[1] || block);

    if (!title || seen.has(url)) {
      continue;
    }

    seen.add(url);
    jobs.push({
      title,
      url,
      snippet: title,
    });
  }

  return jobs;
}

function extractFreshersworldJobs(html: string): FreshersworldJob[] {
  const text = stripHtml(html).replace(/\s+/g, " ");
  const jobs: FreshersworldJob[] = [];
  const seen = new Set<string>();
  const patterns = [
    /(?:Hot JOB\s+)?(?:Apply to\s+)?(.+?)\s+Jobs(?: Opening)? in\s+(.+?)\s+at\s+(.+?)(?:\s+More|\s+Posted:|\s+Save View & Apply)/gi,
    /(?:Hot JOB\s+)?(?:Apply to\s+)?(.+?)\s+Jobs in\s+(.+?)\s+at\s+(.+?)(?:\s+More|\s+Posted:|\s+Save View & Apply)/gi,
  ];

  for (const pattern of patterns) {
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null && jobs.length < 20) {
      const title = match[1].replace(/\s+/g, " ").trim();
      const company = match[2].replace(/\s+/g, " ").trim();
      const location = match[3].replace(/\s+/g, " ").trim();
      const key = `${title}|${company}|${location}`.toLowerCase();

      if (!title || seen.has(key) || title.length > 120) {
        continue;
      }

      seen.add(key);
      jobs.push({
        title,
        company,
        location,
      });
    }
  }

  return jobs;
}

function matchesQuery(job: Job, search: string): boolean {
  const searchLower = search.trim().toLowerCase();

  const haystack =
    `${job.title} ${job.company} ${job.description}`.toLowerCase();
  return !searchLower || haystack.includes(searchLower);
}

function getRelevanceScore(job: Job, preferredLocation?: string): number {
  if (!preferredLocation?.trim()) {
    return 0;
  }

  const target = preferredLocation.trim().toLowerCase();
  const location = job.location.toLowerCase();
  const haystack =
    `${job.title} ${job.company} ${job.description}`.toLowerCase();

  let score = 0;

  if (location.includes(target)) score += 100;
  if (haystack.includes(target)) score += 40;
  if (
    target === "india" &&
    (location.includes("remote") ||
      location.includes("worldwide") ||
      location.includes("anywhere"))
  ) {
    score += 15;
  }

  return score;
}

async function fetchRemotive(searchQuery: string): Promise<Job[]> {
  const url = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(searchQuery)}`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Remotive failed with status ${response.status}`);
  }

  const data = (await response.json()) as RemotiveResponse;

  return (data.jobs || []).slice(0, 30).map((job) => {
    const cleanedDescription = stripHtml(job.description);

    return {
      id: `remotive-${job.id}`,
      title: job.title,
      company: job.company_name,
      sourceUrl: job.url,
      location: job.candidate_required_location || "Remote",
      type: toJobType(job.job_type),
      salary: job.salary || undefined,
      description: cleanedDescription,
      requirements: cleanedDescription
        .split(/[.!?]\s+/)
        .filter(Boolean)
        .slice(0, 5),
      postedAt: toDateString(job.publication_date),
    };
  });
}

async function fetchMuse(): Promise<Job[]> {
  const response = await fetch(
    "https://www.themuse.com/api/public/jobs?page=1",
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`The Muse failed with status ${response.status}`);
  }

  const data = (await response.json()) as MuseResponse;

  return (data.results || []).slice(0, 30).map((job) => {
    const cleanedDescription = stripHtml(
      job.contents || "No description available.",
    );
    const levelText = (job.levels || [])
      .map((level) => level.name)
      .filter(Boolean)
      .join(" ");

    return {
      id: `muse-${job.id}`,
      title: job.name,
      company: job.company?.name || "Unknown Company",
      sourceUrl: job.refs?.landing_page,
      location:
        (job.locations || [])
          .map((item) => item.name)
          .filter(Boolean)
          .join(", ") || "Worldwide",
      type: toJobType(`${job.type || ""} ${levelText}`),
      description: cleanedDescription,
      requirements: cleanedDescription
        .split(/[.!?]\s+/)
        .filter(Boolean)
        .slice(0, 5),
      postedAt: toDateString(job.publication_date),
    };
  });
}

async function fetchArbeitNow(): Promise<Job[]> {
  const response = await fetch("https://arbeitnow.com/api/job-board-api", {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`ArbeitNow failed with status ${response.status}`);
  }

  const data = (await response.json()) as ArbeitNowResponse;

  return (data.data || []).slice(0, 30).map((job) => {
    const cleanedDescription = stripHtml(
      job.description || "No description available.",
    );

    return {
      id: `arbeit-${job.slug}`,
      title: job.title,
      company: job.company_name,
      sourceUrl: job.url,
      location: job.remote ? "Remote" : job.location || "Worldwide",
      type: toJobType((job.job_types || []).join(" ")),
      salary: job.salary,
      description: cleanedDescription,
      requirements: cleanedDescription
        .split(/[.!?]\s+/)
        .filter(Boolean)
        .slice(0, 5),
      postedAt: toDateString(job.created_at),
    };
  });
}

async function fetchFreshersworld(
  search: string,
  location?: string,
): Promise<Job[]> {
  const locationText = location?.trim() || "India";
  const query = encodeURIComponent(`${search} ${locationText}`.trim());
  const url = `https://www.freshersworld.com/jobs?query=${query}&loc=${encodeURIComponent(locationText)}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "text/html",
      "User-Agent": "Mozilla/5.0",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Freshersworld failed with status ${response.status}`);
  }

  const html = await response.text();
  const rawJobs = extractFreshersworldJobs(html);

  return rawJobs.map((job, index) => ({
    id: `freshers-${index}-${Date.now()}`,
    title: job.title,
    company: job.company,
    sourceUrl: job.url || url,
    location: locationText,
    type: "Full-time",
    description: `${job.title} at ${job.company} in ${job.location}`,
    requirements: [search, locationText].filter(Boolean),
    postedAt: new Date().toISOString().split("T")[0],
  }));
}

async function fetchIndiaWeb(
  search: string,
  location?: string,
): Promise<Job[]> {
  const locationText = location?.trim() || "India";
  const query = encodeURIComponent(
    `site:naukri.com OR site:internshala.com OR site:linkedin.com/jobs ${search} jobs in ${locationText}`,
  );

  const response = await fetch(`https://www.google.com/search?q=${query}`, {
    method: "GET",
    headers: {
      Accept: "text/html",
      "User-Agent": "Mozilla/5.0",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`India web search failed with status ${response.status}`);
  }

  const html = await response.text();
  const results = extractGoogleJobs(html);

  return results.map((item, index) => ({
    id: `india-web-${index}-${Date.now()}`,
    title: item.title,
    company: "Various",
    sourceUrl: item.url,
    location: locationText,
    type: "Full-time",
    description: item.snippet || item.title,
    requirements: [search, locationText].filter(Boolean),
    postedAt: new Date().toISOString().split("T")[0],
  }));
}

export async function scrapeJobs(
  search: string,
  location?: string,
): Promise<Job[]> {
  const preferredLocation = location?.trim() || "India";
  const searchQuery = location?.trim()
    ? `${search} ${location.trim()}`
    : search;

  const sourceTasks = [
    fetchRemotive(searchQuery),
    fetchMuse(),
    fetchArbeitNow(),
  ];

  if (preferredLocation.toLowerCase() === "india") {
    sourceTasks.push(fetchFreshersworld(search, preferredLocation));
  } else {
    sourceTasks.push(fetchIndiaWeb(search, preferredLocation));
  }

  const results = await Promise.allSettled(sourceTasks);

  const jobs = results
    .filter(
      (result): result is PromiseFulfilledResult<Job[]> =>
        result.status === "fulfilled",
    )
    .flatMap((result) => result.value)
    .filter((job) => matchesQuery(job, search));

  if (
    jobs.length === 0 &&
    results.every((result) => result.status === "rejected")
  ) {
    throw new Error("All scraper sources failed");
  }

  // Deduplicate same postings across sources.
  const deduped = new Map<string, Job>();
  for (const job of jobs) {
    const key = `${(job.sourceUrl || "").toLowerCase()}|${job.title.toLowerCase()}|${job.company.toLowerCase()}`;
    if (!deduped.has(key)) {
      deduped.set(key, job);
    }
  }

  return Array.from(deduped.values())
    .sort(
      (a, b) =>
        getRelevanceScore(b, preferredLocation) -
        getRelevanceScore(a, preferredLocation),
    )
    .slice(0, 60);
}
