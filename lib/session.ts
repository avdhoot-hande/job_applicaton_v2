import { cookies } from "next/headers";
import type { AuthSession, User } from "./types";

const SESSION_COOKIE_NAME = "session";

export async function setSession(session: AuthSession) {
  const cookieStore = await cookies();

  // Check if we should use secure cookies
  // Use secure: true only if explicitly configured for HTTPS
  // Default to false for EC2 deployments without HTTPS
  const useSecureCookie = process.env.SECURE_COOKIES === "true";

  cookieStore.set(SESSION_COOKIE_NAME, JSON.stringify(session), {
    httpOnly: true,
    secure: useSecureCookie,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function getSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);

  if (!sessionCookie?.value) {
    return null;
  }

  try {
    const session = JSON.parse(sessionCookie.value) as AuthSession;

    // Check if session is expired
    if (session.expiresAt < Date.now()) {
      await clearSession();
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();
  return session?.user || null;
}
