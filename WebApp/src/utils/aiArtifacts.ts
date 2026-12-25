import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export type AiArtifactInput = {
  prompt: string;
  source: string;
  rawResponse: string;
  validatedData: unknown;
  rejectedNegativeScenarios: unknown;
};

export type AiArtifactPaths = {
  rawResponsePath: string;
  validatedDataPath: string;
  rejectedScenariosPath: string;
  promptPath: string;
};

export async function writeAiArtifacts(
  testOutputDir: string,
  artifacts: AiArtifactInput
): Promise<AiArtifactPaths> {
  const aiDir = path.join(testOutputDir, "ai");
  await mkdir(aiDir, { recursive: true });

  const rawResponsePath = path.join(aiDir, "ai-raw-response.json");
  const validatedDataPath = path.join(aiDir, "ai-validated-data.json");
  const rejectedScenariosPath = path.join(aiDir, "ai-rejected-items.json");
  const promptPath = path.join(aiDir, "ai-prompt.txt");

  await writeFile(rawResponsePath, artifacts.rawResponse, "utf8");
  await writeFile(
    validatedDataPath,
    JSON.stringify(
      {
        source: artifacts.source,
        validatedData: artifacts.validatedData
      },
      null,
      2
    ),
    "utf8"
  );
  await writeFile(
    rejectedScenariosPath,
    JSON.stringify(
      {
        rejectedNegativeScenarios: artifacts.rejectedNegativeScenarios
      },
      null,
      2
    ),
    "utf8"
  );
  await writeFile(promptPath, artifacts.prompt, "utf8");

  return {
    rawResponsePath,
    validatedDataPath,
    rejectedScenariosPath,
    promptPath
  };
}
