import { NextRequest, NextResponse } from "next/server";
import { signIn, getUser } from "@/lib/aws/cognito";
import { setSession } from "@/lib/session";
import { createUser, getUser as getDynamoUser } from "@/lib/aws/dynamodb";
import type { User, AuthSession } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required" },
        { status: 400 },
      );
    }

    console.log("[v0] Login attempt:", { email });
    const authResult = await signIn(email, password);
    console.log("[v0] SignIn result:", {
      hasAuthResult: !!authResult.AuthenticationResult,
    });

    if (!authResult.AuthenticationResult) {
      return NextResponse.json(
        { success: false, error: "Authentication failed" },
        { status: 401 },
      );
    }

    const { AccessToken, ExpiresIn } = authResult.AuthenticationResult;

    // Get user details from Cognito
    const cognitoUser = await getUser(AccessToken!);
    const userAttributes = cognitoUser.UserAttributes || [];

    const userId = cognitoUser.Username!;
    const userName =
      userAttributes.find((attr) => attr.Name === "name")?.Value || "";
    const userEmail =
      userAttributes.find((attr) => attr.Name === "email")?.Value || email;
    const userBirthDate =
      userAttributes.find((attr) => attr.Name === "birthdate")?.Value || "";

    const fallbackUser: User = {
      id: userId,
      username: userEmail,
      email: userEmail,
      name: userName,
      birthDate: userBirthDate,
      createdAt: new Date().toISOString(),
    };

    // Sync to DynamoDB when available, but do not block login if the table is missing.
    let dbUser: User = fallbackUser;
    try {
      const existingUser = await getDynamoUser(userId);
      if (existingUser) {
        dbUser = existingUser;
      } else {
        try {
          dbUser = await createUser(fallbackUser);
        } catch (dbError) {
          console.warn(
            "Skipping DynamoDB user creation during login:",
            dbError,
          );
        }
      }
    } catch (dbError) {
      console.warn("Skipping DynamoDB user lookup during login:", dbError);
    }

    // Create session
    const session: AuthSession = {
      user: dbUser,
      expiresAt: Date.now() + (ExpiresIn || 3600) * 1000,
      accessToken: AccessToken,
    };

    await setSession(session);
    console.log("[v0] Session set successfully for user:", userId);

    return NextResponse.json({
      success: true,
      user: dbUser,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Login error:", error);
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 },
    );
  }
}
