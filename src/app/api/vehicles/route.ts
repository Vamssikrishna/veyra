import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getSessionFromRequest, requireRole } from "@/lib/auth/http";
import { notifyAdmin, sendMail } from "@/lib/mail";
import { getMongoDb } from "@/lib/mongodb";

const vehicleSchema = z.object({
  brandModel: z.string().min(1).max(200),
  type: z.string().min(1).max(80),
  location: z.string().min(1).max(300),
  availability: z.string().min(1).max(120),
  priceAmount: z.number().positive(),
  priceUnit: z.enum(["hour", "day"]),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  imageUrls: z.array(z.string().min(1).max(2048)).max(12).optional(),
  documentUrls: z.array(z.string().min(1).max(2048)).max(12).optional(),
  documentsStatus: z.string().max(120).optional(),
});

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function GET(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    const { searchParams } = new URL(request.url);
    const mine = searchParams.get("mine") === "true";

    if (mine) {
      if (!session || (session.role !== "owner" && session.role !== "admin")) {
        return NextResponse.json({ message: "Unauthorized." }, {
          status: 401,
        });
      }
    }

    const query = searchParams.get("q")?.trim();
    const type = searchParams.get("type")?.trim();
    const priceMin = searchParams.get("priceMin");
    const priceMax = searchParams.get("priceMax");
    const verifiedOnly = searchParams.get("verifiedOnly") === "true";
    const sort = searchParams.get("sort") ?? "newest";
    const lat = searchParams.get("lat");
    const lng = searchParams.get("lng");
    const radiusKm = searchParams.get("radiusKm");

    const db = await getMongoDb();
    const filters: Record<string, unknown> = {};

    if (mine && session) {
      filters.ownerUserId = new ObjectId(session.sub);
    }

    if (verifiedOnly) {
      filters.verificationStatus = "approved";
    }

    if (query) {
      filters.$or = [
        { brandModel: { $regex: query, $options: "i" } },
        { location: { $regex: query, $options: "i" } },
      ];
    }

    if (type) {
      filters.type = { $regex: `^${type}$`, $options: "i" };
    }

    if (priceMin || priceMax) {
      filters.priceAmount = {};
      if (priceMin) {
        (filters.priceAmount as Record<string, number>).$gte = Number(priceMin);
      }
      if (priceMax) {
        (filters.priceAmount as Record<string, number>).$lte = Number(priceMax);
      }
    }

    let sortSpec: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "price_asc") sortSpec = { priceAmount: 1 };
    if (sort === "price_desc") sortSpec = { priceAmount: -1 };

    let vehicles = await db
      .collection("vehicles")
      .find(filters)
      .sort(sortSpec)
      .limit(60)
      .toArray();

    if (lat && lng && radiusKm) {
      const la = Number(lat);
      const ln = Number(lng);
      const r = Number(radiusKm);
      if (!Number.isNaN(la) && !Number.isNaN(ln) && !Number.isNaN(r)) {
        vehicles = vehicles.filter((v) => {
          const vl =
            typeof v.latitude === "number" ? v.latitude : undefined;
          const vg =
            typeof v.longitude === "number" ? v.longitude : undefined;
          if (vl === undefined || vg === undefined) return false;
          return haversineKm(la, ln, vl, vg) <= r;
        });
      }
    }

    return NextResponse.json({
      vehicles: vehicles.map((v) => ({
        ...v,
        _id: String(v._id),
        ownerUserId: v.ownerUserId ? String(v.ownerUserId) : undefined,
      })),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load vehicles.";
    return NextResponse.json({ message }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    const forbidden = requireRole(session, ["owner", "admin"]);
    if (forbidden) return forbidden;

    const json = await request.json();
    const parsed = vehicleSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid vehicle payload.", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const db = await getMongoDb();
    const owner = await db
      .collection("users")
      .findOne({ _id: new ObjectId(session!.sub) });

    const ownerName =
      owner && typeof owner.name === "string" ? owner.name : "Owner";
    const ownerContact =
      owner && typeof owner.email === "string" ? owner.email : "";

    const now = new Date();
    const data = parsed.data;
    const vehicle = {
      ownerUserId: new ObjectId(session!.sub),
      ownerName,
      ownerContact,
      brandModel: data.brandModel.trim(),
      type: data.type.trim(),
      location: data.location.trim(),
      availability: data.availability.trim(),
      priceAmount: data.priceAmount,
      priceUnit: data.priceUnit,
      priceLabel: `${data.priceAmount}/${data.priceUnit}`,
      latitude: data.latitude,
      longitude: data.longitude,
      imageUrls: data.imageUrls ?? [],
      documentUrls: data.documentUrls ?? [],
      documentsStatus: data.documentsStatus?.trim() || "pending-review",
      verificationStatus: "pending",
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("vehicles").insertOne(vehicle);
    const vehicleId = result.insertedId.toString();

    const [ownerNotification, adminNotification] = await Promise.all([
      sendMail({
        to: ownerContact,
        subject: "Veyra vehicle listing received",
        text: `Hi ${ownerName}, your listing for ${vehicle.brandModel} is pending verification. ID: ${vehicleId}`,
      }),
      notifyAdmin(
        "Vehicle pending verification",
        `${vehicle.type} · ${vehicle.brandModel} · ${vehicle.location} · ID ${vehicleId}`,
      ),
    ]);

    return NextResponse.json(
      {
        vehicle: { ...vehicle, _id: result.insertedId },
        notifications: { owner: ownerNotification, admin: adminNotification },
      },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to create vehicle.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
