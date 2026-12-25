"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.writeAiArtifacts = writeAiArtifacts;
const promises_1 = require("node:fs/promises");
const node_path_1 = __importDefault(require("node:path"));
async function writeAiArtifacts(testOutputDir, artifacts) {
    const aiDir = node_path_1.default.join(testOutputDir, "ai");
    await (0, promises_1.mkdir)(aiDir, { recursive: true });
    const rawResponsePath = node_path_1.default.join(aiDir, "ai-raw-response.json");
    const validatedDataPath = node_path_1.default.join(aiDir, "ai-validated-data.json");
    const rejectedScenariosPath = node_path_1.default.join(aiDir, "ai-rejected-items.json");
    const promptPath = node_path_1.default.join(aiDir, "ai-prompt.txt");
    await (0, promises_1.writeFile)(rawResponsePath, artifacts.rawResponse, "utf8");
    await (0, promises_1.writeFile)(validatedDataPath, JSON.stringify({
        source: artifacts.source,
        validatedData: artifacts.validatedData
    }, null, 2), "utf8");
    await (0, promises_1.writeFile)(rejectedScenariosPath, JSON.stringify({
        rejectedNegativeScenarios: artifacts.rejectedNegativeScenarios
    }, null, 2), "utf8");
    await (0, promises_1.writeFile)(promptPath, artifacts.prompt, "utf8");
    return {
        rawResponsePath,
        validatedDataPath,
        rejectedScenariosPath,
        promptPath
    };
}
