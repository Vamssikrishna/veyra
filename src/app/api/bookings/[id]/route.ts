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

const patchSchema = z.object({
  status: z
    .enum(["requested", "rider-assigned", "picked-up", "delivered", "cancelled"])
    .optional(),
  otp: z.string().optional(),
  assignSelfAsRider: z.boolean().optional(),
  riderLat: z.number().optional(),
  riderLng: z.number().optional(),
  etaMinutes: z.number().min(0).optional(),
  pickedUp: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(request);
    const unauthorized = requireAuth(session);
    if (unauthorized) return unauthorized;

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid booking id." }, {
        status: 400,
      });
    }

    const json = await request.json();
    const parsed = patchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid booking update." }, {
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

    const update: Record<string, unknown> = { updatedAt: new Date() };
    const uid = session!.sub;

    const riderMatches =
      booking.riderUserId &&
      String(booking.riderUserId) === uid;

    const customerMatches =
      booking.customerUserId &&
      String(booking.customerUserId) === uid;

    const ownerMatches =
      booking.ownerUserId && String(booking.ownerUserId) === uid;

    if (
      parsed.data.riderLat !== undefined ||
      parsed.data.riderLng !== undefined ||
      parsed.data.etaMinutes !== undefined
    ) {
      const riderRole = requireRole(session, ["rider", "admin"]);
      if (riderRole) return riderRole;

      if (!riderMatches && session!.role !== "admin") {
        return NextResponse.json({ message: "Forbidden." }, { status: 403 });
      }

      if (parsed.data.riderLat !== undefined) {
        update.riderCurrentLat = parsed.data.riderLat;
      }
      if (parsed.data.riderLng !== undefined) {
        update.riderCurrentLng = parsed.data.riderLng;
      }
      if (parsed.data.etaMinutes !== undefined) {
        update.etaMinutes = parsed.data.etaMinutes;
      }
      update.deliveryStatus = "in_transit";

      const lat =
        parsed.data.riderLat ?? booking.riderCurrentLat;
      const lng =
        parsed.data.riderLng ?? booking.riderCurrentLng;

      if (typeof lat === "number" && typeof lng === "number") {
        await db.collection("tracking_events").insertOne({
          bookingId: new ObjectId(id),
          lat,
          lng,
          etaMinutes: parsed.data.etaMinutes,
          at: new Date(),
        });
      }
    }

    if (parsed.data.assignSelfAsRider) {
      const riderRole = requireRole(session, ["rider", "admin"]);
      if (riderRole) return riderRole;

      if (booking.riderAssignmentStatus !== "pending") {
        return NextResponse.json(
          { message: "This booking already has a rider assigned." },
          { status: 409 },
        );
      }

      update.riderUserId = new ObjectId(uid);
      update.riderAssignmentStatus = "assigned";
      update.status = "rider-assigned";

      const custEmail =
        typeof booking.customerContact === "string"
          ? booking.customerContact
          : "";

      await sendMail({
        to: custEmail,
        subject: "Delivery rider assigned",
        text: `Your booking ${id} now has a rider assigned.`,
      });
    }

    if (parsed.data.pickedUp) {
      const riderRole = requireRole(session, ["rider", "admin"]);
      if (riderRole) return riderRole;

      if (!riderMatches && session!.role !== "admin") {
        return NextResponse.json({ message: "Forbidden." }, { status: 403 });
      }

      update.status = "picked-up";
      update.deliveryStatus = "picked_up";
    }

    if (parsed.data.status) {
      if (session!.role === "admin") {
        update.status = parsed.data.status;
      } else if (
        parsed.data.status === "cancelled" &&
        (customerMatches || ownerMatches || session!.role === "admin")
      ) {
        update.status = "cancelled";
      }
    }

    if (parsed.data.otp) {
      if (!customerMatches && session!.role !== "admin") {
        return NextResponse.json(
          { message: "Only the customer can verify OTP." },
          { status: 403 },
        );
      }

      if (parsed.data.otp !== booking.handoverOtp) {
        return NextResponse.json(
          { message: "Invalid OTP. Vehicle handover blocked." },
          { status: 403 },
        );
      }

      update.otpStatus = "verified";
      update.status = "delivered";
      update.deliveryStatus = "completed";
      update.handoverConfirmedAt = new Date();

      await notifyAdmin(
        `Booking ${id} delivered`,
        "OTP verified and trip closed.",
      );
    }

    const updatedBooking = await db.collection("bookings").findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: update },
      { returnDocument: "after" },
    );

    return NextResponse.json({
      booking: updatedBooking
        ? {
            ...updatedBooking,
            _id: String(updatedBooking._id),
          }
        : null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update booking.";
    return NextResponse.json({ message }, { status: 503 });
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getSessionFromRequest(_request);
    const unauthorized = requireAuth(session);
    if (unauthorized) return unauthorized;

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

    const uid = session!.sub;
    const ok =
      session!.role === "admin" ||
      String(booking.customerUserId) === uid ||
      String(booking.ownerUserId) === uid ||
      String(booking.riderUserId ?? "") === uid;

    if (!ok) {
      return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }

    const events = await db
      .collection("tracking_events")
      .find({ bookingId: new ObjectId(id) })
      .sort({ at: -1 })
      .limit(30)
      .toArray();

    return NextResponse.json({
      booking: {
        ...booking,
        _id: String(booking._id),
      },
      tracking: events.map((e) => ({
        ...e,
        _id: String(e._id),
        bookingId: String(e.bookingId),
      })),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load booking.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
