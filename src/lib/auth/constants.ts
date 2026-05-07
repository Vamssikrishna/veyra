export const SESSION_COOKIE = "veyra_session";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "JWT_SECRET must be set in environment (minimum 16 characters).",
    );
  }
  return new TextEncoder().encode(secret);
}
