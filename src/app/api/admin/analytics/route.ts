import { NextResponse } from "next/server";
import { getSessionFromRequest, requireRole } from "@/lib/auth/http";
import { getMongoDb } from "@/lib/mongodb";

export async function GET(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    const forbidden = requireRole(session, ["admin"]);
    if (forbidden) return forbidden;

    const db = await getMongoDb();

    const [
      usersCount,
      vehiclesPending,
      bookingsToday,
      revenueAgg,
      bookingsByStatus,
    ] = await Promise.all([
      db.collection("users").countDocuments(),
      db.collection("vehicles").countDocuments({
        verificationStatus: "pending",
      }),
      db.collection("bookings").countDocuments({
        createdAt: {
          $gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      }),
      db.collection("payments").aggregate([
        {
          $group: {
            _id: null,
            totalAmount: { $sum: "$amountTotal" },
            count: { $sum: 1 },
          },
        },
      ]).toArray(),
      db.collection("bookings").aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]).toArray(),
    ]);

    return NextResponse.json({
      usersCount,
      vehiclesPendingVerification: vehiclesPending,
      bookingsLast24h: bookingsToday,
      payments: revenueAgg[0] ?? { totalAmount: 0, count: 0 },
      bookingsByStatus,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Analytics unavailable.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
