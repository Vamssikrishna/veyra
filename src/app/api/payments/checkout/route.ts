import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getSessionFromRequest,
  requireAuth,
  requireRole,
} from "@/lib/auth/http";
import { getStripe } from "@/lib/stripe";
import { getMongoDb } from "@/lib/mongodb";

const bodySchema = z.object({
  bookingId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const stripe = getStripe();
    if (!stripe) {
      return NextResponse.json(
        {
          message:
            "Stripe is not configured. Set STRIPE_SECRET_KEY to enable payments.",
        },
        { status: 501 },
      );
    }

    const session = await getSessionFromRequest(request);
    const forbidden = requireRole(session, ["customer", "admin"]);
    if (forbidden) return forbidden;

    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid payload." }, {
        status: 400,
      });
    }

    const bookingId = parsed.data.bookingId;
    if (!ObjectId.isValid(bookingId)) {
      return NextResponse.json({ message: "Invalid booking id." }, {
        status: 400,
      });
    }

    const db = await getMongoDb();
    const booking = await db
      .collection("bookings")
      .findOne({ _id: new ObjectId(bookingId) });

    if (!booking) {
      return NextResponse.json({ message: "Booking not found." }, {
        status: 404,
      });
    }

    if (String(booking.customerUserId) !== session!.sub && session!.role !== "admin") {
      return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const amount =
      Number(process.env.STRIPE_DEPOSIT_AMOUNT_CENTS ?? 200000) || 200000;

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: process.env.STRIPE_CURRENCY ?? "inr",
            unit_amount: amount,
            product_data: {
              name: `Veyra rental deposit · booking ${bookingId}`,
            },
          },
        },
      ],
      success_url: `${appUrl}/dashboard/customer?payment=success&bookingId=${bookingId}`,
      cancel_url: `${appUrl}/dashboard/customer?payment=cancelled`,
      metadata: {
        bookingId,
        customerUserId: String(booking.customerUserId),
      },
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Checkout creation failed.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
