import { randomInt } from "crypto";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getSessionFromRequest,
  requireAuth,
  requireRole,
} from "@/lib/auth/http";
import { notifyAdmin, sendMail } from "@/lib/mail";
import { getMongoDb } from "@/lib/mongodb";

const bookingSchema = z.object({
  vehicleId: z.string().min(1),
  pickupLocation: z.string().min(1).max(400),
  deliveryLocation: z.string().min(1).max(400),
  rentalDuration: z.string().min(1).max(120),
  paymentMode: z.enum(["online", "cash", "wallet"]).optional(),
  pickupLat: z.number().optional(),
  pickupLng: z.number().optional(),
});

export async function GET(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    const unauthorized = requireAuth(session);
    if (unauthorized) return unauthorized;

    const db = await getMongoDb();
    const uid = new ObjectId(session!.sub);

    let match: Record<string, unknown> | null = {};

    switch (session!.role) {
      case "admin":
        match = null;
        break;
      case "customer":
        match = { customerUserId: uid };
        break;
      case "owner":
        match = { ownerUserId: uid };
        break;
      case "rider":
        match = {
          $or: [
            { riderUserId: uid },
            {
              riderAssignmentStatus: "pending",
              status: { $nin: ["delivered", "cancelled"] },
            },
          ],
        };
        break;
      default:
        return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }

    const pipeline: object[] = [];

    if (match !== null) {
      pipeline.push({ $match: match });
    }

    pipeline.push(
      { $sort: { createdAt: -1 } },
      { $limit: 60 },
      {
        $lookup: {
          from: "vehicles",
          localField: "vehicleObjectId",
          foreignField: "_id",
          as: "vehicle",
        },
      },
      { $unwind: { path: "$vehicle", preserveNullAndEmptyArrays: true } },
    );

    const bookings = await db.collection("bookings").aggregate(pipeline).toArray();

    return NextResponse.json({
      bookings: bookings.map((b) => ({
        ...b,
        _id: String(b._id),
        vehicleObjectId: b.vehicleObjectId
          ? String(b.vehicleObjectId)
          : undefined,
        customerUserId: b.customerUserId ? String(b.customerUserId) : undefined,
        ownerUserId: b.ownerUserId ? String(b.ownerUserId) : undefined,
        riderUserId: b.riderUserId ? String(b.riderUserId) : undefined,
        vehicle: b.vehicle
          ? { ...b.vehicle, _id: String(b.vehicle._id) }
          : undefined,
      })),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load bookings.";
    return NextResponse.json({ message }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    const forbidden = requireRole(session, ["customer", "admin"]);
    if (forbidden) return forbidden;

    const json = await request.json();
    const parsed = bookingSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid booking.", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    if (!ObjectId.isValid(parsed.data.vehicleId)) {
      return NextResponse.json({ message: "Invalid vehicle id." }, {
        status: 400,
      });
    }

    const db = await getMongoDb();
    const vehicleObjectId = new ObjectId(parsed.data.vehicleId);
    const vehicle = await db
      .collection("vehicles")
      .findOne({ _id: vehicleObjectId });

    if (!vehicle) {
      return NextResponse.json({ message: "Vehicle not found." }, {
        status: 404,
      });
    }

    if (vehicle.verificationStatus !== "approved") {
      return NextResponse.json(
        { message: "This vehicle is not approved for booking yet." },
        { status: 403 },
      );
    }

    const customer = await db
      .collection("users")
      .findOne({ _id: new ObjectId(session!.sub) });

    const customerName =
      customer && typeof customer.name === "string" ? customer.name : "Customer";
    const customerContact =
      customer && typeof customer.email === "string"
        ? customer.email
        : typeof customer?.phone === "string"
          ? customer.phone
          : "";

    const ownerUserId =
      vehicle.ownerUserId instanceof ObjectId
        ? vehicle.ownerUserId
        : new ObjectId(String(vehicle.ownerUserId));

    const now = new Date();
    const booking = {
      customerUserId: new ObjectId(session!.sub),
      customerName,
      customerContact,
      vehicleId: parsed.data.vehicleId,
      vehicleObjectId,
      ownerUserId,
      pickupLocation: parsed.data.pickupLocation.trim(),
      deliveryLocation: parsed.data.deliveryLocation.trim(),
      rentalDuration: parsed.data.rentalDuration.trim(),
      paymentMode: parsed.data.paymentMode ?? "online",
      paymentStatus: "pending",
      deliveryStatus: "scheduled",
      status: "requested",
      handoverOtp: randomInt(100000, 1000000).toString(),
      otpStatus: "pending",
      riderAssignmentStatus: "pending",
      riderCurrentLat: undefined as number | undefined,
      riderCurrentLng: undefined as number | undefined,
      etaMinutes: undefined as number | undefined,
      pickupLat: parsed.data.pickupLat,
      pickupLng: parsed.data.pickupLng,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("bookings").insertOne(booking);
    const bookingId = result.insertedId.toString();

    const ownerContact =
      typeof vehicle.ownerContact === "string" ? vehicle.ownerContact : "";

    const [customerNotification, ownerNotification, adminNotification] =
      await Promise.all([
        sendMail({
          to: customerContact,
          subject: "Veyra booking confirmed — OTP inside",
          text: `Hi ${customerName}, booking ${bookingId}. OTP for handover: ${booking.handoverOtp}. Pickup: ${booking.pickupLocation}. Delivery: ${booking.deliveryLocation}.`,
        }),
        sendMail({
          to: ownerContact,
          subject: "New booking on your vehicle",
          text: `Booking ${bookingId} for ${vehicle.brandModel}.`,
        }),
        notifyAdmin(`Booking ${bookingId}`, `${customerName} booked vehicle.`),
      ]);

    return NextResponse.json(
      {
        booking: { ...booking, _id: result.insertedId },
        vehicle,
        notifications: {
          customer: customerNotification,
          owner: ownerNotification,
          admin: adminNotification,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create booking.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
