import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import {
  createApplication,
  deleteApplication,
  getApplicationsByUser,
} from "@/lib/aws/dynamodb";
import { getJobById } from "@/lib/data/jobs";
import type { Application } from "@/lib/types";

function isDynamoResourceNotFound(error: unknown) {
  return (
    error instanceof Error &&
    (error.name === "ResourceNotFoundException" ||
      error.message.includes("ResourceNotFoundException"))
  );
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

    let applications: Application[] = [];

    try {
      applications = await getApplicationsByUser(session.user.id);
    } catch (error) {
      if (!isDynamoResourceNotFound(error)) {
        throw error;
      }
    }

    return NextResponse.json({ success: true, applications });
  } catch (error) {
    console.error("Get applications error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get applications" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const { jobId, coverLetter, jobTitle, company, jobUrl } =
      await request.json();

    if (!jobId) {
      return NextResponse.json(
        { success: false, error: "Job ID is required" },
        { status: 400 },
      );
    }

    const job = getJobById(jobId);

    const resolvedTitle = job?.title || jobTitle;
    const resolvedCompany = job?.company || company;
    const resolvedJobUrl = job?.sourceUrl || jobUrl;

    if (!resolvedTitle || !resolvedCompany) {
      return NextResponse.json(
        { success: false, error: "Job title and company are required" },
        { status: 400 },
      );
    }

    const application: Application = {
      id: `app_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      jobId,
      jobUrl: resolvedJobUrl,
      userId: session.user.id,
      jobTitle: resolvedTitle,
      company: resolvedCompany,
      status: "pending",
      appliedAt: new Date().toISOString(),
      coverLetter,
    };

    try {
      await createApplication(application);
    } catch (error) {
      if (isDynamoResourceNotFound(error)) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Applications storage is not configured yet. Set the correct DYNAMODB_TABLE_NAME and try again.",
          },
          { status: 503 },
        );
      }

      throw error;
    }

    return NextResponse.json({ success: true, application });
  } catch (error) {
    console.error("Create application error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create application" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const applicationId = searchParams.get("id");

    if (!applicationId) {
      return NextResponse.json(
        { success: false, error: "Application ID is required" },
        { status: 400 },
      );
    }

    await deleteApplication(session.user.id, applicationId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete application error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to remove application" },
      { status: 500 },
    );
  }
}
