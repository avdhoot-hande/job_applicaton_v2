import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getDownloadUrl } from "@/lib/aws/s3";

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
        { success: false, error: "Resume not found" },
        { status: 404 },
      );
    }

    // Keep compatibility if older profiles stored a full URL instead of an S3 key.
    if (resumeKey.startsWith("http://") || resumeKey.startsWith("https://")) {
      return NextResponse.json({ success: true, url: resumeKey });
    }

    const url = await getDownloadUrl(resumeKey);

    return NextResponse.json({ success: true, url });
  } catch (error) {
    console.error("Get resume URL error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get resume URL" },
      { status: 500 },
    );
  }
}
