import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { getSessionFromRequest, requireAuth } from "@/lib/auth/http";
import { getMongoDb } from "@/lib/mongodb";

export async function GET(request: Request) {
  const session = await getSessionFromRequest(request);
  const unauthorized = requireAuth(session);
  if (unauthorized) return unauthorized;

  try {
    const db = await getMongoDb();
    const user = await db
      .collection("users")
      .findOne(
        { _id: new ObjectId(session!.sub) },
        { projection: { passwordHash: 0 } },
      );

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        ...user,
        _id: String(user._id),
      },
    });
  } catch {
    return NextResponse.json({ message: "Unable to load profile." }, {
      status: 503,
    });
  }
}
