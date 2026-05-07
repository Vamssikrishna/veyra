import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getSessionFromRequest,
  requireAuth,
  requireRole,
} from "@/lib/auth/http";
import { getMongoDb } from "@/lib/mongodb";

const riderProfileSchema = z.object({
  available: z.boolean(),
  currentLat: z.number(),
  currentLng: z.number(),
});

const patchSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  phone: z.string().max(32).optional(),
  riderProfile: riderProfileSchema.optional(),
});

export async function PATCH(request: Request) {
  const session = await getSessionFromRequest(request);
  const unauthorized = requireAuth(session);
  if (unauthorized) return unauthorized;

  const json = await request.json();
  const parsed = patchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid profile update." }, {
      status: 400,
    });
  }

  if (parsed.data.riderProfile !== undefined) {
    const riderForbidden = requireRole(session, ["rider", "admin"]);
    if (riderForbidden) return riderForbidden;
  }

  const db = await getMongoDb();
  const update: Record<string, unknown> = { updatedAt: new Date() };

  if (parsed.data.name !== undefined) update.name = parsed.data.name.trim();
  if (parsed.data.phone !== undefined) update.phone = parsed.data.phone.trim();

  if (parsed.data.riderProfile !== undefined) {
    update.riderProfile = {
      available: parsed.data.riderProfile.available,
      currentLat: parsed.data.riderProfile.currentLat,
      currentLng: parsed.data.riderProfile.currentLng,
      updatedAt: new Date(),
    };
  }

  await db
    .collection("users")
    .updateOne({ _id: new ObjectId(session!.sub) }, { $set: update });

  const user = await db
    .collection("users")
    .findOne(
      { _id: new ObjectId(session!.sub) },
      { projection: { passwordHash: 0 } },
    );

  return NextResponse.json({
    user: user ? { ...user, _id: String(user._id) } : null,
  });
}
