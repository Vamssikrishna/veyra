import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { createSessionToken } from "@/lib/auth/jwt";
import { hashPassword } from "@/lib/auth/password";
import { authInfrastructureErrorResponse } from "@/lib/auth/infrastructure-error";
import { getMongoDb } from "@/lib/mongodb";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(120),
  phone: z.string().max(32).optional(),
  role: z.enum(["customer", "owner", "rider", "admin"]).default("customer"),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = registerSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid registration payload.", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    let role = parsed.data.role;

    if (role === "admin") {
      const bootstrap = request.headers.get("x-admin-bootstrap");
      if (
        !process.env.ADMIN_BOOTSTRAP_SECRET ||
        bootstrap !== process.env.ADMIN_BOOTSTRAP_SECRET
      ) {
        return NextResponse.json(
          { message: "Admin registration is restricted." },
          { status: 403 },
        );
      }
    }

    const db = await getMongoDb();
    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    const existing = await db.collection("users").findOne({
      email: normalizedEmail,
    });

    if (existing) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 },
      );
    }

    const now = new Date();
    const passwordHash = await hashPassword(parsed.data.password);
    const userDoc = {
      email: normalizedEmail,
      passwordHash,
      name: parsed.data.name.trim(),
      phone: parsed.data.phone?.trim(),
      role,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("users").insertOne(userDoc);
    const userId = result.insertedId.toString();

    const token = await createSessionToken({
      sub: userId,
      email: normalizedEmail,
      role,
      name: userDoc.name,
    });

    (await cookies()).set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json(
      {
        user: {
          _id: userId,
          email: normalizedEmail,
          name: userDoc.name,
          role,
          phone: userDoc.phone,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return authInfrastructureErrorResponse(error);
  }
}
