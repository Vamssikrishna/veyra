import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getSessionFromRequest, requireAuth } from "@/lib/auth/http";

export async function POST(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    const unauthorized = requireAuth(session);
    if (unauthorized) return unauthorized;

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "Missing file field." }, {
        status: 400,
      });
    }

    const maxBytes = 6 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json({ message: "File too large (max 6MB)." }, {
        status: 400,
      });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filename = `${Date.now()}_${safeName}`;
    const filepath = path.join(uploadsDir, filename);

    await writeFile(filepath, buffer);

    const url = `/uploads/${filename}`;

    return NextResponse.json({ url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Upload failed.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
