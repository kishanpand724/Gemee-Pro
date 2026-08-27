import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Gemini API client with request key or environment key
function getGeminiClient(customApiKey?: string) {
  const apiKey = (customApiKey && customApiKey.trim().length > 0)
    ? customApiKey.trim()
    : process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured. Please enter your API key in the UI settings or configure environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    hasApiKey: !!process.env.GEMINI_API_KEY,
    appName: "Gemee",
  });
});

// Streamed Chat Endpoint
app.post("/api/chat/stream", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const customApiKey = (req.headers["x-gemini-api-key"] as string) || req.body?.customApiKey;
    const ai = getGeminiClient(customApiKey);
    const { messages, enableWebSearch, personaInstruction } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      res.write(`data: ${JSON.stringify({ error: "Messages array is required." })}\n\n`);
      res.write("data: [DONE]\n\n");
      return res.end();
    }

    // Format conversation history for Gemini API
    const formattedContents = messages.map((msg: { role: string; content: string }) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    const systemInstruction =
      personaInstruction ||
      "You are Gemee, a smart, friendly, precise, and helpful AI assistant. Answer every user question clearly and thoroughly. Use clean Markdown formatting, code blocks, lists, and headings where appropriate to make your answers easy to read.";

    const config: any = {
      systemInstruction,
    };

    if (enableWebSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3.6-flash",
      contents: formattedContents,
      config,
    });

    let groundingSources: Array<{ title?: string; uri?: string }> = [];

    for await (const chunk of responseStream) {
      const text = chunk.text;

      // Extract web search grounding metadata if present
      const chunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks && Array.isArray(chunks)) {
        chunks.forEach((c: any) => {
          if (c.web?.uri) {
            groundingSources.push({
              title: c.web.title || c.web.uri,
              uri: c.web.uri,
            });
          }
        });
      }

      if (text) {
        res.write(
          `data: ${JSON.stringify({
            text,
            sources: groundingSources.length > 0 ? groundingSources : undefined,
          })}\n\n`
        );
      }
    }

    // Final payload with full sources list if available
    if (groundingSources.length > 0) {
      // Deduplicate sources
      const uniqueSources = Array.from(
        new Map(groundingSources.map((s) => [s.uri, s])).values()
      );
      res.write(`data: ${JSON.stringify({ sources: uniqueSources })}\n\n`);
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error: any) {
    console.error("Gemini API stream error:", error);
    let userMsg = error.message || "An error occurred while generating response.";
    const errStr = String(error.message || error);
    if (errStr.includes("429") || errStr.includes("RESOURCE_EXHAUSTED") || errStr.includes("quota")) {
      userMsg = "Gemini API rate limit reached (Error 429). Please wait 30 seconds before sending another message, or add your own API key under Settings > Secrets (GEMINI_API_KEY).";
    }

    res.write(
      `data: ${JSON.stringify({
        error: userMsg,
      })}\n\n`
    );
    res.write("data: [DONE]\n\n");
    res.end();
  }
});

// Non-streaming chat fallback endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const customApiKey = (req.headers["x-gemini-api-key"] as string) || req.body?.customApiKey;
    const ai = getGeminiClient(customApiKey);
    const { messages, enableWebSearch, personaInstruction } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const formattedContents = messages.map((msg: { role: string; content: string }) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    const systemInstruction =
      personaInstruction ||
      "You are Gemee, a smart, friendly, precise, and helpful AI assistant. Answer every user question clearly and thoroughly.";

    const config: any = {
      systemInstruction,
    };

    if (enableWebSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: formattedContents,
      config,
    });

    const sources: Array<{ title?: string; uri?: string }> = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks && Array.isArray(chunks)) {
      chunks.forEach((c: any) => {
        if (c.web?.uri) {
          sources.push({
            title: c.web.title || c.web.uri,
            uri: c.web.uri,
          });
        }
      });
    }

    res.json({
      text: response.text || "No response generated.",
      sources: sources.length > 0 ? sources : undefined,
    });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    let userMsg = error.message || "Failed to generate response from Gemini API.";
    const errStr = String(error.message || error);
    if (errStr.includes("429") || errStr.includes("RESOURCE_EXHAUSTED") || errStr.includes("quota")) {
      userMsg = "Gemini API rate limit reached (Error 429). Please wait 30 seconds before sending another message, or add your own API key under Settings > Secrets (GEMINI_API_KEY).";
    }

    res.status(500).json({
      error: userMsg,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Gemee Chatbot Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
