// User types
export interface User {
  id: string;
  username?: string;
  email: string;
  name: string;
  birthDate?: string;
  resumeUrl?: string;
  createdAt: string;
}

export interface AuthSession {
  user: User;
  accessToken?: string;
  idToken?: string;
  refreshToken?: string;
  expiresAt: number;
}

// Job types
export interface Job {
  id: string;
  title: string;
  company: string;
  sourceUrl?: string;
  location: string;
  type: "Full-time" | "Part-time" | "Contract" | "Remote";
  salary?: string;
  description: string;
  requirements: string[];
  postedAt: string;
}

// Application types
export type ApplicationStatus =
  | "pending"
  | "reviewing"
  | "interview"
  | "offer"
  | "rejected";

export interface Application {
  id: string;
  jobId: string;
  jobUrl?: string;
  userId: string;
  jobTitle: string;
  company: string;
  status: ApplicationStatus;
  appliedAt: string;
  coverLetter?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
