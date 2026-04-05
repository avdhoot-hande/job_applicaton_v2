import { NextRequest, NextResponse } from "next/server";
import { signUp } from "@/lib/aws/cognito";

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, birthDate } = await request.json();

    if (!email || !password || !name || !birthDate) {
      return NextResponse.json(
        {
          success: false,
          error: "Email, password, name, and birth date are required",
        },
        { status: 400 },
      );
    }

    await signUp(email, password, name, birthDate);

    return NextResponse.json({
      success: true,
      message: "Verification code sent to your email",
    });
  } catch (error) {
    console.error("Signup error:", error);
    const isUsernameExistsError =
      error instanceof Error && error.name === "UsernameExistsException";
    const message = isUsernameExistsError
      ? "An account with this email already exists. Please sign in instead."
      : error instanceof Error
        ? error.message
        : "Signup failed";
    const status = isUsernameExistsError ? 409 : 500;

    return NextResponse.json({ success: false, error: message }, { status });
  }
}
