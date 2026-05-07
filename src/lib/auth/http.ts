import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { verifySessionToken, type SessionPayload } from "@/lib/auth/jwt";

export async function getSessionFromRequest(
  request: Request,
): Promise<SessionPayload | null> {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;

  const token = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(`${SESSION_COOKIE}=`.length);

  if (!token) return null;

  try {
    return await verifySessionToken(decodeURIComponent(token));
  } catch {
    return null;
  }
}

export function requireAuth(session: SessionPayload | null) {
  if (!session) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }
  return null;
}

export function requireRole(session: SessionPayload | null, roles: string[]) {
  const unauthorized = requireAuth(session);
  if (unauthorized) return unauthorized;

  if (!session!.role || !roles.includes(session!.role)) {
    return NextResponse.json({ message: "Forbidden." }, { status: 403 });
  }

  return null;
}
