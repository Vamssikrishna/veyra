import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { createSessionToken } from "@/lib/auth/jwt";
import { verifyPassword } from "@/lib/auth/password";
import { authInfrastructureErrorResponse } from "@/lib/auth/infrastructure-error";
import { getMongoDb } from "@/lib/mongodb";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = loginSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid credentials payload." }, {
        status: 400,
      });
    }

    const db = await getMongoDb();
    const email = parsed.data.email.trim().toLowerCase();
    const user = await db.collection("users").findOne({ email });

    if (!user || typeof user.passwordHash !== "string") {
      return NextResponse.json({ message: "Invalid email or password." }, {
        status: 401,
      });
    }

    const ok = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!ok) {
      return NextResponse.json({ message: "Invalid email or password." }, {
        status: 401,
      });
    }

    const role = typeof user.role === "string" ? user.role : "customer";
    const name = typeof user.name === "string" ? user.name : "User";
    const userId = String(user._id);

    const token = await createSessionToken({
      sub: userId,
      email,
      role,
      name,
    });

    (await cookies()).set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({
      user: {
        _id: userId,
        email,
        name,
        role,
        phone: user.phone,
      },
    });
  } catch (error) {
    return authInfrastructureErrorResponse(error);
  }
}
