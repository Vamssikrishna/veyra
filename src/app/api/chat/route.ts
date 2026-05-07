import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getSessionFromRequest, requireAuth } from "@/lib/auth/http";
import { runAiAgent } from "@/lib/ai/agents";

const bodySchema = z.object({
  question: z.string().min(1).max(4000),
  policy: z.any().optional(),
  booking: z.any().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getSessionFromRequest(request);
    const unauthorized = requireAuth(session);
    if (unauthorized) return unauthorized;

    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid chat payload." }, {
        status: 400,
      });
    }

    const input = {
      question: parsed.data.question,
      policy: parsed.data.policy ?? {},
      booking: parsed.data.booking ?? {},
      user: {
        email: session!.email,
        role: session!.role,
        name: session!.name,
      },
    };

    const result = await runAiAgent({
      task: "customer-support",
      input,
    });

    return NextResponse.json({ result });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Chat agent unavailable.";
    return NextResponse.json({ message }, { status: 503 });
  }
}
