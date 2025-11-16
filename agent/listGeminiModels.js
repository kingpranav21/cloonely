import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const apiKey = process.env.GOOGLE_API_KEY;

if (!apiKey) {
  console.error("GOOGLE_API_KEY not found in .env file.");
  process.exit(1);
}

async function listModels() {
  const genAI = new GoogleGenerativeAI(apiKey);
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (!response.ok) {
      const body = await response.text();
      throw new Error(`${response.status} ${response.statusText} - ${body}`);
    }

    const { models } = await response.json();
    console.log("Models available to this API key:");
    if (!models?.length) {
      console.log("(No models returned. Double-check that your key has access to the Generative Language API.)");
    } else {
      models.forEach((model) => {
        const methods = model.supportedGenerationMethods?.join(", ") || "-";
        console.log(`- ${model.name} | methods: ${methods}`);
      });
    }
  } catch (error) {
    console.error("Failed to list models:", error.message);
    process.exit(1);
  }
}

listModels();
