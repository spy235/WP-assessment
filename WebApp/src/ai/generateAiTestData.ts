import { EmployeeInput } from "../utils/employeeFactory";

type AiPositiveEmployee = EmployeeInput;

type AiNegativeScenario = {
  name: string;
  employee: Partial<EmployeeInput>;
  expectedError: string;
};

type AiResponseShape = {
  positiveEmployees: AiPositiveEmployee[];
  negativeScenarios: AiNegativeScenario[];
  updatedLastNameForA: string;
};

export type GeneratedAiOutput = {
  prompt: string;
  source: "openai" | "embedded-ai-seed";
  rawResponse: string;
};

function suffixFromTimestamp(date: Date): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let value = date.getTime();
  let output = "";

  for (let i = 0; i < 6; i += 1) {
    output = alphabet[value % 26] + output;
    value = Math.floor(value / 26);
  }

  return output;
}

function buildEmbeddedAiSeed(now: Date): string {
  const suffix = suffixFromTimestamp(now);
  const payload: AiResponseShape = {
    positiveEmployees: [
      {
        firstName: `AiA${suffix}`,
        middleName: "M",
        lastName: "ValidA"
      },
      {
        firstName: `AiB${suffix}`,
        middleName: "N",
        lastName: "ValidB"
      }
    ],
    negativeScenarios: [
      {
        name: "missing-first-name",
        employee: {
          firstName: "",
          middleName: "M",
          lastName: "NegativeA"
        },
        expectedError: "Required"
      },
      {
        name: "missing-last-name",
        employee: {
          firstName: `Neg${suffix}`,
          middleName: "N",
          lastName: ""
        },
        expectedError: "Required"
      }
    ],
    updatedLastNameForA: "AiUpdated"
  };

  return JSON.stringify(payload, null, 2);
}

function buildPrompt(now: Date): string {
  return [
    "Generate strict JSON only.",
    `Timestamp: ${now.toISOString()}`,
    "Schema:",
    "{",
    '  "positiveEmployees": [{ "firstName": "string", "middleName": "string", "lastName": "string" }, ...],',
    '  "negativeScenarios": [{ "name": "string", "employee": { "firstName": "string", "middleName": "string", "lastName": "string" }, "expectedError": "Required" }, ...],',
    '  "updatedLastNameForA": "string"',
    "}",
    "Rules:",
    "- Return exactly two positiveEmployees.",
    "- negativeScenarios must include one item with empty firstName and one item with empty lastName.",
    "- Every positive employee name and updatedLastNameForA must match ^[A-Za-z]{1,30}$.",
    '- Write middle initials without a period: use "A", not "A.".'
  ].join("\n");
}

async function requestOpenAiResponse(prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required for live AI generation.");
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        {
          role: "user",
          content: prompt
        }
      ]
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenAI request failed (${response.status}): ${body}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content;

  if (typeof content !== "string" || content.trim().length === 0) {
    throw new Error("OpenAI response did not contain text content.");
  }

  return content;
}

export async function generateAiTestData(now: Date = new Date()): Promise<GeneratedAiOutput> {
  const prompt = buildPrompt(now);

  if (process.env.OPENAI_API_KEY) {
    const rawResponse = await requestOpenAiResponse(prompt);
    return {
      prompt,
      source: "openai",
      rawResponse
    };
  }

  return {
    prompt,
    source: "embedded-ai-seed",
    rawResponse: buildEmbeddedAiSeed(now)
  };
}
