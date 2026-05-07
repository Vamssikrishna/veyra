import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { getSessionFromRequest, requireRole } from "@/lib/auth/http";
import { runAiAgent } from "@/lib/ai/agents";
import { getMongoDb } from "@/lib/mongodb";

type RiderDoc = {
  _id: ObjectId;
  name?: string;
  riderProfile?: {
    available?: boolean;
    currentLat?: number;
    currentLng?: number;
  };
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(request);
    const forbidden = requireRole(session, ["customer", "admin"]);
    if (forbidden) return forbidden;

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid booking id." }, {
        status: 400,
      });
    }

    const db = await getMongoDb();
    const booking = await db
      .collection("bookings")
      .findOne({ _id: new ObjectId(id) });

    if (!booking) {
      return NextResponse.json({ message: "Booking not found." }, {
        status: 404,
      });
    }

    if (
      String(booking.customerUserId) !== session!.sub &&
      session!.role !== "admin"
    ) {
      return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }

    const riders = (await db
      .collection("users")
      .find({
        role: "rider",
        "riderProfile.available": true,
      })
      .limit(25)
      .toArray()) as RiderDoc[];

    const availableRiders = riders.map((r) => ({
      riderId: String(r._id),
      name: typeof r.name === "string" ? r.name : "",
      distanceKmEstimate:
        typeof r.riderProfile?.currentLat === "number" &&
        typeof r.riderProfile?.currentLng === "number" &&
        typeof booking.pickupLat === "number" &&
        typeof booking.pickupLng === "number"
          ? haversine(
              r.riderProfile.currentLat,
              r.riderProfile.currentLng,
              booking.pickupLat,
              booking.pickupLng,
            )
          : undefined,
      availability: r.riderProfile?.available ?? false,
      currentLat: r.riderProfile?.currentLat,
      currentLng: r.riderProfile?.currentLng,
    }));

    const bookingPayload = {
      ...booking,
      _id: String(booking._id),
      customerUserId: String(booking.customerUserId),
      ownerUserId: String(booking.ownerUserId),
      riderUserId: booking.riderUserId ? String(booking.riderUserId) : undefined,
    };

    const input = {
      booking: bookingPayload,
      availableRiders,
      pickup: booking.pickupLocation,
      dropoff: booking.deliveryLocation,
    };

    const result = await runAiAgent({
      task: "rider-matching",
      input,
    });

    return NextResponse.json({ result });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Rider matching failed.";
    return NextResponse.json({ message }, { status: 503 });
  }
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}
