import { NextRequest, NextResponse } from "next/server";
import { getSession, setSession } from "@/lib/session";
import { updateUser } from "@/lib/aws/dynamodb";

function isDynamoResourceNotFound(error: unknown) {
  return (
    error instanceof Error &&
    (error.name === "ResourceNotFoundException" ||
      error.message.includes("ResourceNotFoundException"))
  );
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    const updates = await request.json();

    // Only allow certain fields to be updated
    const allowedFields = ["name", "birthDate", "resumeUrl"];
    const filteredUpdates: Record<string, string> = {};

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    }

    if (Object.keys(filteredUpdates).length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid fields to update" },
        { status: 400 },
      );
    }

    let updatedUser = session.user;

    try {
      updatedUser = await updateUser(session.user.id, filteredUpdates);
    } catch (error) {
      if (!isDynamoResourceNotFound(error)) {
        throw error;
      }

      // Fallback for environments where DynamoDB table is not provisioned yet.
      updatedUser = {
        ...session.user,
        ...filteredUpdates,
      };
    }

    // Update session with new user data
    await setSession({
      ...session,
      user: updatedUser,
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update profile" },
      { status: 500 },
    );
  }
}
