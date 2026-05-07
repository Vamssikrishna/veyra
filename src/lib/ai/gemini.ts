type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
};

const geminiApiKey = process.env.GEMINI_API_KEY;
const geminiModel = process.env.GEMINI_MODEL ?? "gemini-2.0-flash";
const geminiTemperature = Number(process.env.GEMINI_TEMPERATURE ?? 0.15);

function extractJson(text: string): unknown {
  let cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const firstJsonChar = cleaned.search(/[\[{]/);
  const lastObjectChar = cleaned.lastIndexOf("}");
  const lastArrayChar = cleaned.lastIndexOf("]");
  const lastJsonChar = Math.max(lastObjectChar, lastArrayChar);

  if (firstJsonChar >= 0 && lastJsonChar > firstJsonChar) {
    cleaned = cleaned.slice(firstJsonChar, lastJsonChar + 1);
  }

  return JSON.parse(cleaned);
}

export async function generateGeminiJson({
  systemInstruction,
  userInput,
}: {
  systemInstruction: string;
  userInput: unknown;
}): Promise<unknown> {
  if (!geminiApiKey) {
    throw new Error("Missing GEMINI_API_KEY environment variable.");
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiApiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: JSON.stringify(userInput),
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: Number.isFinite(geminiTemperature) ? geminiTemperature : 0.15,
          topP: 0.8,
          maxOutputTokens: 2048,
        },
      }),
    },
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Gemini request failed: ${message}`);
  }

  const data = (await response.json()) as GeminiResponse;
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return extractJson(text);
}
