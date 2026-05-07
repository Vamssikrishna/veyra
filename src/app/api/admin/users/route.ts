import { NextResponse } from "next/server";
import { getSessionFromRequest, requireRole } from "@/lib/auth/http";
import { getMongoDb } from "@/lib/mongodb";

export async function GET(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    const forbidden = requireRole(session, ["admin"]);
    if (forbidden) return forbidden;

    const db = await getMongoDb();
    const users = await db
      .collection("users")
      .find({}, { projection: { passwordHash: 0 } })
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    return NextResponse.json({
      users: users.map((u) => ({
        ...u,
        _id: String(u._id),
      })),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load users.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
