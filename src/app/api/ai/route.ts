import { NextResponse } from "next/server";
import {
  aiAgentTasks,
  getAiAgentCatalog,
  isAiAgentTask,
  runAiAgent,
} from "@/lib/ai/agents";

type AiAgentRequest = {
  task?: string;
  input?: unknown;
};

export async function GET() {
  return NextResponse.json({
    provider: "gemini",
    mode: "advanced-grounded-agents",
    tasks: aiAgentTasks,
    agents: getAiAgentCatalog(),
    usage: {
      method: "POST",
      body: {
        task: "vehicle-recommendation",
        input: {
          userRequest: "Customer trip/search preferences from UI.",
          availableVehicles: "MongoDB vehicle records loaded by search.",
        },
      },
    },
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AiAgentRequest;

    if (!body.task || !isAiAgentTask(body.task)) {
      return NextResponse.json(
        {
          error: "Unsupported AI agent task.",
          supportedTasks: aiAgentTasks,
        },
        { status: 400 },
      );
    }

    if (!body.input || typeof body.input !== "object") {
      return NextResponse.json(
        {
          error: "Missing input object. AI agents require real request data.",
        },
        { status: 400 },
      );
    }

    const result = await runAiAgent({
      task: body.task,
      input: body.input,
    });

    return NextResponse.json({
      provider: "gemini",
      mode: "advanced-grounded-agents",
      task: body.task,
      result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "AI agent request failed.";

    return NextResponse.json(
      {
        provider: "gemini",
        status: "unavailable",
        message,
      },
      { status: 503 },
    );
  }
}
