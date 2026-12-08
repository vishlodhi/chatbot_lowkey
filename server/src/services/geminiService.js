import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env.js";

const SYSTEM_INSTRUCTION =
  "You are a helpful, friendly personal AI assistant. Answer clearly and concisely.";

let aiClient = null;

function getAiClient() {
  if (!env.geminiApiKey || env.geminiApiKey === "your_gemini_api_key_here") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return aiClient;
}

/**
 * Converts stored MongoDB messages into Gemini conversation turns.
 */
function buildConversationContents(history) {
  return history.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));
}

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1200;

function isTransientDemandError(error) {
  const status = error?.status ?? error?.code;
  const msg = String(error?.message || "").toLowerCase();
  return (
    status === 429 ||
    status === 503 ||
    msg.includes("high demand") ||
    msg.includes("unavailable") ||
    msg.includes("resource_exhausted") ||
    msg.includes("try again later")
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Streams an AI reply chunk-by-chunk using Gemini API with automatic retry
 * on temporary high-demand errors, or falls back to Demo Mode if unconfigured.
 */
export async function streamBotReply(history, onChunk) {
  const client = getAiClient();

  if (!client) {
    const lastUserText =
      history.filter((m) => m.role === "user").at(-1)?.content || "";
    const demoReply =
      `[Demo Mode] You said: "${lastUserText}"\n\n` +
      `Socket.IO real-time streaming and MongoDB persistence are working! ` +
      `To enable live Gemini AI replies, add your GEMINI_API_KEY inside server/.env and restart the server.`;

    const words = demoReply.split(" ");
    for (const word of words) {
      const piece = `${word} `;
      onChunk(piece);
      await sleep(35);
    }
    return demoReply;
  }

  const contents = buildConversationContents(history);

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    let fullText = "";
    try {
      const stream = await client.models.generateContentStream({
        model: env.geminiModel,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text || "";
        if (text) {
          fullText += text;
          onChunk(text);
        }
      }

      return fullText || "I could not generate a response. Please try again.";
    } catch (error) {
      const canRetry =
        attempt < MAX_RETRIES && !fullText && isTransientDemandError(error);
      if (!canRetry) {
        throw error;
      }
      const delay = BASE_DELAY_MS * attempt;
      console.warn(
        `[Gemini] Temporary high demand (attempt ${attempt}/${MAX_RETRIES}). Retrying in ${delay}ms...`
      );
      await sleep(delay);
    }
  }
}

export function isGeminiConfigured() {
  return Boolean(getAiClient());
}
