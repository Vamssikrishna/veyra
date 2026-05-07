import { randomUUID } from "crypto";
import { generateGeminiJson } from "@/lib/ai/gemini";

export const aiAgentTasks = [
  "vehicle-recommendation",
  "dynamic-pricing",
  "demand-prediction",
  "fraud-detection",
  "rider-matching",
  "route-optimization",
  "customer-support",
] as const;

export type AiAgentTask = (typeof aiAgentTasks)[number];

type AgentDefinition = {
  label: string;
  objective: string;
  requiredInput: string[];
  outputContract: string;
  decisionRules: string[];
};

type AgentInput = Record<string, unknown>;

const sharedRules = `
You are a high-precision AI operations agent inside Veyra, an AI-powered peer-to-peer vehicle rental and delivery platform.

Core operating rules:
1. Use only the JSON input provided by the caller. Never use assumptions as facts.
2. Do not invent vehicles, users, prices, locations, ratings, documents, riders, routes, payments, booking history, demand numbers, or risk signals.
3. If required evidence is missing, return status "needs_more_data" and list exact missing fields.
4. Give concise, executive-grade reasoning, but do not expose private chain-of-thought.
5. Prefer safe operational decisions over aggressive automation when confidence is low.
6. Flag risks, data quality issues, and human-review requirements.
7. Always return valid JSON only.

Standard response envelope:
{
  "status": "ready" | "needs_more_data" | "human_review_required",
  "confidence": "low" | "medium" | "high",
  "missingFields": [],
  "dataQualityNotes": [],
  "decision": {},
  "reasoningSummary": [],
  "recommendedActions": [],
  "riskFlags": []
}
`;

const agentDefinitions: Record<AiAgentTask, AgentDefinition> = {
  "vehicle-recommendation": {
    label: "Vehicle Recommendation Agent",
    objective:
      "Rank vehicles that best match the customer request while respecting location, budget, availability, verification, and delivery constraints.",
    requiredInput: ["userRequest", "availableVehicles"],
    outputContract:
      'decision must include {"recommendations":[{"vehicleId","rank","fitScore","why","tradeoffs"}]}. Every vehicleId must exist in availableVehicles.',
    decisionRules: [
      "Never recommend a vehicle that is not in availableVehicles.",
      "Prefer verified and available vehicles when that evidence exists.",
      "If location, duration, or vehicle type is missing, ask for more data instead of guessing.",
    ],
  },
  "dynamic-pricing": {
    label: "Dynamic Pricing Agent",
    objective:
      "Suggest fair rental pricing using real base price, availability, demand, location, and booking-window signals.",
    requiredInput: ["basePrice", "demandSignals", "availability"],
    outputContract:
      'decision must include {"suggestedPrice","priceChangeDirection","adjustmentReason","guardrails"}. Do not output suggestedPrice if basePrice is missing.',
    decisionRules: [
      "Never invent demand numbers or currency.",
      "Keep customer fairness and owner earnings balanced.",
      "Flag human review if demand signals conflict or are too sparse.",
    ],
  },
  "demand-prediction": {
    label: "Demand Prediction Agent",
    objective:
      "Identify demand patterns from real historical bookings, live searches, location signals, and time windows.",
    requiredInput: ["historicalBookings", "locationSignals"],
    outputContract:
      'decision must include {"demandZones":[{"location","demandLevel","evidence"}],"operationalActions":[]}.',
    decisionRules: [
      "Separate observed demand from predicted demand.",
      "Use low confidence when historical data is small or missing time context.",
      "Recommend redistribution only when evidence supports it.",
    ],
  },
  "fraud-detection": {
    label: "Fraud Detection Agent",
    objective:
      "Assess booking, account, document, and payment risk before approving sensitive rental actions.",
    requiredInput: ["accountSignals", "bookingSignals"],
    outputContract:
      'decision must include {"riskLevel","riskScore","reasons","recommendedActions"}. riskScore must be 0-100 only when evidence exists.',
    decisionRules: [
      "Do not label a user fraudulent without evidence.",
      "Use human_review_required for document, payment, or identity uncertainty.",
      "Recommend reversible actions first when confidence is medium or low.",
    ],
  },
  "rider-matching": {
    label: "Delivery Rider Matching Agent",
    objective:
      "Rank available riders for pickup and delivery using real distance, availability, current load, and ETA inputs.",
    requiredInput: ["booking", "availableRiders"],
    outputContract:
      'decision must include {"selectedRiderId","rankedRiders":[{"riderId","rank","why"}]}. Every riderId must exist in availableRiders.',
    decisionRules: [
      "Never select a rider outside availableRiders.",
      "Prioritize availability, pickup proximity, and delivery ETA.",
      "Use human review when no rider has sufficient data.",
    ],
  },
  "route-optimization": {
    label: "Route Optimization Agent",
    objective:
      "Choose the best route from provided route options using real traffic, pickup, dropoff, and service constraints.",
    requiredInput: ["pickup", "dropoff", "routeOptions"],
    outputContract:
      'decision must include {"selectedRouteId","routeNotes","estimatedBenefits"}. selectedRouteId must exist in routeOptions.',
    decisionRules: [
      "Never invent coordinates, roads, time, or route ids.",
      "Use provided traffic signals only.",
      "Flag weather, road closure, or safety uncertainty if included in input.",
    ],
  },
  "customer-support": {
    label: "Customer Support Agent",
    objective:
      "Answer customer questions using real policy, booking, payment, and user context while escalating sensitive issues.",
    requiredInput: ["question"],
    outputContract:
      'decision must include {"reply","escalationRequired","escalationReason","nextBestAction"}.',
    decisionRules: [
      "Do not claim refunds, cancellation, payment capture, or booking changes unless the input confirms them.",
      "Escalate payment failures, identity disputes, accident reports, and legal/police issues.",
      "Keep replies clear, polite, and action-oriented.",
    ],
  },
};

export function isAiAgentTask(task: string): task is AiAgentTask {
  return aiAgentTasks.includes(task as AiAgentTask);
}

export function getAiAgentCatalog() {
  return aiAgentTasks.map((task) => ({
    task,
    ...agentDefinitions[task],
  }));
}

function getMissingTopLevelFields(input: unknown, requiredInput: string[]) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return requiredInput;
  }

  const record = input as AgentInput;

  return requiredInput.filter((field) => {
    const value = record[field];

    if (Array.isArray(value)) {
      return false;
    }

    if (typeof value === "string") {
      return value.trim().length === 0;
    }

    if (value && typeof value === "object") {
      return Object.keys(value).length === 0;
    }

    return value === undefined || value === null;
  });
}

function buildAgentInstruction(task: AiAgentTask) {
  const definition = agentDefinitions[task];

  return `
${sharedRules}

Agent name: ${definition.label}
Mission: ${definition.objective}

Required top-level input fields:
${definition.requiredInput.map((field) => `- ${field}`).join("\n")}

Output contract:
${definition.outputContract}

Decision rules:
${definition.decisionRules.map((rule) => `- ${rule}`).join("\n")}

Before finalizing, internally check:
- Are all ids referenced from the provided input?
- Are all prices, locations, riders, vehicles, users, and scores grounded in input evidence?
- Should this be human_review_required instead of automated?
`;
}

export async function runAiAgent({
  task,
  input,
}: {
  task: AiAgentTask;
  input: unknown;
}) {
  const definition = agentDefinitions[task];
  const missingFields = getMissingTopLevelFields(input, definition.requiredInput);
  const decisionId = randomUUID();

  if (missingFields.length > 0) {
    return {
      decisionId,
      task,
      agent: definition.label,
      status: "needs_more_data",
      confidence: "low",
      missingFields,
      dataQualityNotes: ["Required top-level input fields are missing or empty."],
      decision: {},
      reasoningSummary: [
        "The agent did not call Gemini because the request lacks required evidence.",
      ],
      recommendedActions: [
        "Provide the missing fields from MongoDB, booking forms, maps, payments, or support context.",
      ],
      riskFlags: ["insufficient_input"],
      audit: {
        provider: "gemini",
        model: process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
        generatedAt: new Date().toISOString(),
      },
    };
  }

  const result = await generateGeminiJson({
    systemInstruction: buildAgentInstruction(task),
    userInput: input,
  });

  return {
    decisionId,
    task,
    agent: definition.label,
    result,
    audit: {
      provider: "gemini",
      model: process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
      generatedAt: new Date().toISOString(),
      groundedInputFields: Object.keys(input as AgentInput),
    },
  };
}
