import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionFromRequest, requireAuth } from "@/lib/auth/http";
import { getMongoDb } from "@/lib/mongodb";

const adminPatchSchema = z.object({
  verificationStatus: z.enum(["pending", "approved", "rejected"]).optional(),
});

const ownerPatchSchema = z.object({
  availability: z.string().min(1).max(120).optional(),
  priceAmount: z.number().positive().optional(),
  priceUnit: z.enum(["hour", "day"]).optional(),
  location: z.string().min(1).max(300).optional(),
  imageUrls: z.array(z.string().min(1).max(2048)).max(12).optional(),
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
      return NextResponse.json({ message: "Invalid vehicle id." }, {
        status: 400,
      });
    }

    const db = await getMongoDb();
    const vehicle = await db
      .collection("vehicles")
      .findOne({ _id: new ObjectId(id) });

    if (!vehicle) {
      return NextResponse.json({ message: "Vehicle not found." }, {
        status: 404,
      });
    }

    const ownerId =
      vehicle.ownerUserId instanceof ObjectId
        ? vehicle.ownerUserId.toString()
        : String(vehicle.ownerUserId ?? "");

    const isOwner =
      session!.role === "owner" && ownerId === session!.sub;
    const isAdmin = session!.role === "admin";

    if (!isOwner && !isAdmin) {
      return NextResponse.json({ message: "Forbidden." }, { status: 403 });
    }

    const json = await request.json();
    const update: Record<string, unknown> = { updatedAt: new Date() };

    if (isAdmin) {
      const parsedAdmin = adminPatchSchema.safeParse(json);
      if (
        parsedAdmin.success &&
        parsedAdmin.data.verificationStatus !== undefined
      ) {
        update.verificationStatus = parsedAdmin.data.verificationStatus;
      }
    }

    if (isOwner || isAdmin) {
      const parsedOwner = ownerPatchSchema.safeParse(json);
      if (parsedOwner.success) {
        const d = parsedOwner.data;
        if (d.availability !== undefined) update.availability = d.availability;
        if (d.location !== undefined) update.location = d.location;
        if (d.imageUrls !== undefined) update.imageUrls = d.imageUrls;
        if (d.priceAmount !== undefined) update.priceAmount = d.priceAmount;
        if (d.priceUnit !== undefined) update.priceUnit = d.priceUnit;

        const amt =
          (update.priceAmount ?? vehicle.priceAmount) as number | undefined;
        const unit =
          (update.priceUnit ?? vehicle.priceUnit) as string | undefined;
        if (amt !== undefined && typeof unit === "string") {
          update.priceLabel = `${amt}/${unit}`;
        }
      }
    }

    if (Object.keys(update).length <= 1) {
      return NextResponse.json({ message: "No valid fields to update." }, {
        status: 400,
      });
    }

    const result = await db.collection("vehicles").findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: update },
      { returnDocument: "after" },
    );

    return NextResponse.json({
      vehicle: result
        ? {
            ...result,
            _id: String(result._id),
            ownerUserId: result.ownerUserId
              ? String(result.ownerUserId)
              : undefined,
          }
        : null,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update vehicle.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
