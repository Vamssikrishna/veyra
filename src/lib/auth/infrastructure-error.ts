import { NextResponse } from "next/server";

/**
 * Maps Mongo/JWT setup failures to clearer API responses (register/login catch blocks).
 */
export function authInfrastructureErrorResponse(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Authentication service unavailable.";

  const msgLower = message.toLowerCase();
  const looksLikeConfig =
    msgLower.includes("jwt_secret") ||
    msgLower.includes("mongodb_uri") ||
    msgLower.includes("minimum 16 characters") ||
    msgLower.includes("must start with mongodb");

  const status = looksLikeConfig ? 500 : 503;

  const body: { message: string; hint?: string } = { message };

  if (process.env.NODE_ENV !== "production" && looksLikeConfig) {
    body.hint =
      "Add MONGODB_URI and JWT_SECRET (≥16 characters) to .env.local, then restart `npm run dev`. Copy from .env.example as a template.";
  }

  return NextResponse.json(body, { status });
}
