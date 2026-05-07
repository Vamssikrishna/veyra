import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getMongoDb } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { message: "Stripe webhook is not configured." },
      { status: 501 },
    );
  }

  const body = await request.text();
  const signature = (await headers()).get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ message: "Missing signature." }, {
      status: 400,
    });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json({ message: "Invalid signature." }, {
      status: 400,
    });
  }

  const db = await getMongoDb();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.bookingId;

    if (bookingId && ObjectId.isValid(bookingId)) {
      await db.collection("payments").insertOne({
        bookingId: new ObjectId(bookingId),
        stripeSessionId: session.id,
        paymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? null,
        amountTotal: session.amount_total,
        currency: session.currency,
        status: session.payment_status,
        createdAt: new Date(),
      });

      await db.collection("bookings").updateOne(
        { _id: new ObjectId(bookingId) },
        {
          $set: {
            paymentStatus: "deposit_paid",
            updatedAt: new Date(),
          },
        },
      );
    }
  }

  return NextResponse.json({ received: true });
}
