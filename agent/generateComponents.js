import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.resolve(__dirname, "asana.config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || "";
const GOOGLE_MODEL = process.env.GOOGLE_MODEL || "gemini-1.5-flash";
const GENERATION_CONFIG = {
  temperature: 0.3,
  topP: 0.8,
  maxOutputTokens: 3072,
  responseMimeType: "text/plain"
};

let genAI;
if (GOOGLE_API_KEY) {
  genAI = new GoogleGenerativeAI(GOOGLE_API_KEY);
}

function readArtifact(name) {
  const rawDir = config.artifacts?.rawDir ?? "artifacts/raw";
  const filePath = path.resolve(__dirname, "..", rawDir, `${name}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Artifact not found for ${name}. Expected at ${filePath}`);
  }

  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

const HTML_SNIPPET_LIMIT = 6000;
const STYLE_SAMPLE_LIMIT = 6;

function buildPrompt(pageName, artifact) {
  const htmlSnippet =
    artifact.html && artifact.html.length > HTML_SNIPPET_LIMIT
      ? `${artifact.html.slice(0, HTML_SNIPPET_LIMIT)}\n<!-- HTML truncated for brevity -->`
      : artifact.html;

  const styleSnippet = Object.fromEntries(
    Object.entries(artifact.computedStyles ?? {}).map(([key, entries]) => [
      key,
      Array.isArray(entries) ? entries.slice(0, STYLE_SAMPLE_LIMIT) : entries
    ])
  );

  return [
    "You are an expert front-end engineer translating raw DOM HTML and computed styles into clean React components using Tailwind CSS.",
    "Follow these rules strictly:",
    "- Use JavaScript (no TypeScript).",
    "- Output a single default-exported React function component.",
    "- No <html>, <head>, or <body> tags.",
    "- Use Tailwind utility classes instead of inline styles.",
    "- Replace proprietary Asana class names with Tailwind utility classes; do not reuse original class names like AppRoot/GlobalTopbar/etc.",
    "- Compose the layout similar to Asana: sidebar, topbar, main content.",
    "- Use static/mock data for lists (tasks, projects, etc.).",
    "- Include data-testid attributes for sidebar, topbar, primary buttons, and list rows to support tests.",
    "- Keep JSX tidy, readable, and concise.",
    "- Ensure the component name is in PascalCase: AsanaHome, AsanaProjects, AsanaTasks.",
    "- Export the component by default (export default function ...).",
    "- Do not import React explicitly; assume the new JSX runtime.",
    "",
    `Target component: ${pageName}`,
    `Component name to use: ${pageName === "home" ? "AsanaHome" : pageName === "projects" ? "AsanaProjects" : pageName === "tasks" ? "AsanaTasks" : pageName}`,
    "",
    "Source HTML (sanitized):",
    htmlSnippet,
    "",
    "Computed style samples (JSON):",
    JSON.stringify(styleSnippet, null, 2),
    "",
    "Return ONLY the component code. Do not include explanations."
  ].join("\n");
}

function extractCode(responseText) {
  if (!responseText) return "";
  const fenceMatch = responseText.match(/```(?:jsx|javascript)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    return fenceMatch[1].trim();
  }
  return responseText.trim();
}

async function generateComponent(pageConfig) {
  const artifact = readArtifact(pageConfig.name);
  const prompt = buildPrompt(pageConfig.name, artifact);

  if (!genAI) {
    throw new Error("Google Generative AI client not initialised. Check GOOGLE_API_KEY.");
  }

  console.log(`[generateComponents] Requesting component for ${pageConfig.name} (${pageConfig.outputComponent}).`);

  const model = genAI.getGenerativeModel({
    model: GOOGLE_MODEL,
    generationConfig: GENERATION_CONFIG
  });

  const response = await model.generateContent(prompt);
  if (process.env.GEMINI_DEBUG === "1") {
    console.log("--- Gemini raw response object ---");
    console.dir(response, { depth: 4 });
    console.log("--- End Gemini raw response object ---");
  }
  const candidateParts = response.response?.candidates?.flatMap((candidate) => candidate.content?.parts ?? []) ?? [];
  const partsText = candidateParts
    .map((part) => part.text || part.inlineData?.data || "")
    .filter(Boolean)
    .join("\n");
  let output = partsText;

  if (!output.trim() && typeof response.response?.text === "function") {
    output = response.response.text();
  }

  if (process.env.GEMINI_DEBUG === "1") {
    console.log("--- Gemini raw output:");
    console.log(output);
    console.log("--- End Gemini raw output");
    const debugDir = path.resolve(__dirname, "..", "artifacts", "llm");
    fs.mkdirSync(debugDir, { recursive: true });
    fs.writeFileSync(path.join(debugDir, `${pageConfig.name}-${Date.now()}.txt`), output, "utf-8");
  }

  if (!output.trim()) {
    throw new Error(`Gemini response for ${pageConfig.name} was empty.`);
  }

  const code = extractCode(output);
  const componentName = path.basename(pageConfig.outputComponent, path.extname(pageConfig.outputComponent));

  let finalCode = code;

  if (!finalCode.includes("export default")) {
    const functionDecl = new RegExp(`function\\s+${componentName}`, "m");
    const constDecl = new RegExp(`const\\s+${componentName}\\s*=`, "m");

    if (functionDecl.test(finalCode)) {
      finalCode = finalCode.replace(functionDecl, `export default function ${componentName}`);
    } else if (constDecl.test(finalCode)) {
      if (!finalCode.includes(`export default ${componentName}`)) {
        finalCode = `${finalCode.trim()}\n\nexport default ${componentName};\n`;
      }
    }
  }

  if (!finalCode.includes("export default")) {
    throw new Error(`Gemini response for ${pageConfig.name} did not include a default export for ${componentName}.`);
  }

  const outputPath = path.resolve(__dirname, "..", pageConfig.outputComponent);
  fs.writeFileSync(outputPath, `${finalCode.trim()}\n`, "utf-8");
  console.log(`[generateComponents] Wrote ${pageConfig.outputComponent}`);
}

async function run() {
  if (!GOOGLE_API_KEY) {
    throw new Error("GOOGLE_API_KEY not set. Populate .env before running the generator.");
  }

  for (const pageConfig of config.pages) {
    try {
      await generateComponent(pageConfig);
    } catch (error) {
      console.error(`[generateComponents] Failed for ${pageConfig.name}:`, error.message);
    }
  }
}

run().catch((error) => {
  console.error("[generateComponents] Unhandled error:", error);
  process.exitCode = 1;
});