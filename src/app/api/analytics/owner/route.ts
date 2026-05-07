import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getSessionFromRequest, requireRole } from "@/lib/auth/http";
import { getMongoDb } from "@/lib/mongodb";

export async function GET(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    const forbidden = requireRole(session, ["owner", "admin"]);
    if (forbidden) return forbidden;

    const db = await getMongoDb();
    const ownerId =
      session!.role === "admin"
        ? undefined
        : new ObjectId(session!.sub);

    const match =
      ownerId === undefined
        ? {}
        : { ownerUserId: ownerId };

    const pipeline = [
      { $match: match },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ];

    const statusBreakdown = await db
      .collection("bookings")
      .aggregate(pipeline)
      .toArray();

    const vehiclesListed = await db.collection("vehicles").countDocuments(
      ownerId ? { ownerUserId: ownerId } : {},
    );

    const commissionPct = Number(process.env.VEYRA_COMMISSION_PERCENT ?? 12);

    const payments = await db
      .collection("payments")
      .aggregate([
        {
          $lookup: {
            from: "bookings",
            localField: "bookingId",
            foreignField: "_id",
            as: "b",
          },
        },
        { $unwind: "$b" },
        ...(ownerId
          ? [{ $match: { "b.ownerUserId": ownerId } } as object]
          : []),
        {
          $group: {
            _id: null,
            grossCents: { $sum: "$amountTotal" },
            count: { $sum: 1 },
          },
        },
      ])
      .toArray();

    const gross = payments[0]?.grossCents ?? 0;
    const platformShare = Math.round((gross * commissionPct) / 100);
    const ownerShare = gross - platformShare;

    return NextResponse.json({
      vehiclesListed,
      bookingStatusBreakdown: statusBreakdown,
      earnings: {
        currency: process.env.STRIPE_CURRENCY ?? "inr",
        grossCents: gross,
        estimatedOwnerShareCents: ownerShare,
        estimatedPlatformCommissionCents: platformShare,
        commissionPercent: commissionPct,
        paidBookingsCount: payments[0]?.count ?? 0,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Owner analytics failed.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
