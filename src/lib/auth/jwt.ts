import { SignJWT, jwtVerify } from "jose";
import { getJwtSecret } from "@/lib/auth/constants";

export type SessionPayload = {
  sub: string;
  email: string;
  role: string;
  name: string;
};

export async function createSessionToken(payload: SessionPayload) {
  const expiresIn = process.env.JWT_EXPIRES_IN ?? "7d";

  return new SignJWT({
    email: payload.email,
    role: payload.role,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload> {
  const { payload } = await jwtVerify(token, getJwtSecret());
  const sub = payload.sub;
  const email = payload.email as string | undefined;
  const role = payload.role as string | undefined;
  const name = payload.name as string | undefined;

  if (!sub || !email || !role || !name) {
    throw new Error("Invalid session token payload.");
  }

  return { sub, email, role, name };
}
