import { NextResponse } from "next/server";
import { getMongoDb } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await getMongoDb();
    await db.command({ ping: 1 });

    return NextResponse.json({
      database: "mongodb",
      status: "connected",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "MongoDB connection failed.";

    return NextResponse.json(
      {
        database: "mongodb",
        status: "unavailable",
        message,
      },
      { status: 503 },
    );
  }
}
