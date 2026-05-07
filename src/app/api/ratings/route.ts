import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionFromRequest, requireRole } from "@/lib/auth/http";
import { getMongoDb } from "@/lib/mongodb";

const ratingSchema = z.object({
  bookingId: z.string().min(1),
  vehicleRating: z.number().min(1).max(5),
  riderRating: z.number().min(1).max(5).optional(),
  ownerRating: z.number().min(1).max(5).optional(),
  comment: z.string().max(2000).optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    const forbidden = requireRole(session, ["customer", "admin"]);
    if (forbidden) return forbidden;

    const json = await request.json();
    const parsed = ratingSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid rating payload." }, {
        status: 400,
      });
    }

    if (!ObjectId.isValid(parsed.data.bookingId)) {
      return NextResponse.json({ message: "Invalid booking id." }, {
        status: 400,
      });
    }

    const db = await getMongoDb();
    const booking = await db
      .collection("bookings")
      .findOne({ _id: new ObjectId(parsed.data.bookingId) });

    if (!booking) {
      return NextResponse.json({ message: "Booking not found." }, {
        status: 404,
      });
    }

    if (String(booking.customerUserId) !== session!.sub && session!.role !== "admin") {
      return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }

    if (booking.status !== "delivered") {
      return NextResponse.json(
        { message: "Ratings are allowed only after delivery is completed." },
        { status: 403 },
      );
    }

    const existing = await db.collection("ratings").findOne({
      bookingId: new ObjectId(parsed.data.bookingId),
      customerUserId: new ObjectId(session!.sub),
    });

    if (existing) {
      return NextResponse.json(
        { message: "You already submitted ratings for this booking." },
        { status: 409 },
      );
    }

    const now = new Date();
    const doc = {
      bookingId: new ObjectId(parsed.data.bookingId),
      vehicleObjectId: booking.vehicleObjectId,
      customerUserId: new ObjectId(session!.sub),
      vehicleRating: parsed.data.vehicleRating,
      riderRating: parsed.data.riderRating,
      ownerRating: parsed.data.ownerRating,
      comment: parsed.data.comment?.trim(),
      createdAt: now,
    };

    const result = await db.collection("ratings").insertOne(doc);

    return NextResponse.json(
      {
        rating: { ...doc, _id: result.insertedId },
      },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to save rating.";
    return NextResponse.json({ message }, { status: 503 });
  }
}

export async function GET(request: Request) {
  try {
    const vehicleId = new URL(request.url).searchParams.get("vehicleId");
    if (!vehicleId || !ObjectId.isValid(vehicleId)) {
      return NextResponse.json(
        { message: "Query parameter vehicleId is required." },
        { status: 400 },
      );
    }

    const db = await getMongoDb();

    const ratings = await db
      .collection("ratings")
      .find({ vehicleObjectId: new ObjectId(vehicleId) })
      .sort({ createdAt: -1 })
      .limit(40)
      .toArray();

    return NextResponse.json({
      ratings: ratings.map((r) => ({
        ...r,
        _id: String(r._id),
        bookingId: String(r.bookingId),
        vehicleObjectId: r.vehicleObjectId
          ? String(r.vehicleObjectId)
          : undefined,
      })),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load ratings.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
