import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { AI_CHARACTERS } from "./src/data";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Parse JSON request bodies
app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not defined!");
}

const ai = new GoogleGenAI({
  apiKey: apiKey || "MOCK_KEY", // Fallback for safety, although AI Studio provides the real key at runtime
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Helper function to call Gemini with exponential backoff and automatic model fallback on temporary 503/429/high-demand errors
async function callGeminiWithRetry<T>(
  fn: (modelName: string) => Promise<T>,
  preferredModel = "gemini-2.5-flash",
  maxRetries = 3,
  initialDelayMs = 1000
): Promise<T> {
  const modelFallbackList = [
    "gemini-2.5-flash",
    "gemini-1.5-flash",
    "gemini-2.5-pro",
    "gemini-1.5-pro"
  ];

  // Order of models to try
  const modelsToTry = [preferredModel];
  for (const m of modelFallbackList) {
    if (m !== preferredModel) {
      modelsToTry.push(m);
    }
  }

  let lastError: any = null;

  for (const modelName of modelsToTry) {
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        console.log(`[Gemini API] Attempting call with model: ${modelName} (attempt ${attempt + 1}/${maxRetries})`);
        return await fn(modelName);
      } catch (error: any) {
        lastError = error;
        attempt++;
        
        // Check if it's a temporary high-demand, unavailable, rate limit, or resource exhaustion error
        const isTemporaryError = 
          error?.status === 503 || 
          error?.statusCode === 503 || 
          error?.status === 429 ||
          error?.statusCode === 429 ||
          (error?.message && (
            error.message.includes("503") || 
            error.message.includes("UNAVAILABLE") || 
            error.message.includes("high demand") ||
            error.message.includes("RESOURCE_EXHAUSTED") ||
            error.message.includes("limit")
          ));

        if (isTemporaryError && attempt < maxRetries) {
          const delay = initialDelayMs * Math.pow(2, attempt - 1) * (0.8 + Math.random() * 0.4);
          console.warn(`[Gemini API] Model ${modelName} returned temporary error. Retrying in ${Math.round(delay)}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue;
        }

        // If it's a persistent error or we ran out of retries for this model, try the next fallback model
        console.warn(`[Gemini API] Model ${modelName} failed. Falling back to the next model in sequence... Error: ${error?.message}`);
        break; // Break the current retry loop to move to the next model fallback
      }
    }
  }

  throw lastError;
}

// Endpoint: Chat with an AI Character
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, aiId } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const character = AI_CHARACTERS.find((c) => c.id === aiId) || AI_CHARACTERS[0];

    // Format chat history for Gemini API
    const formattedContents = [];

    if (Array.isArray(history)) {
      for (const msg of history) {
        formattedContents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        });
      }
    }

    // Add current user message
    formattedContents.push({
      role: "user",
      parts: [{ text: message }],
    });

    // Generate content using Gemini with automatic model fallback
    const response = await callGeminiWithRetry((modelName) =>
      ai.models.generateContent({
        model: modelName,
        contents: formattedContents,
        config: {
          systemInstruction: character.systemInstruction,
          temperature: 0.8,
        },
      })
    );

    const reply = response.text || "I was unable to find an answer, please try again!";
    return res.json({ reply });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    
    // Check if error is related to 503, high demand, resource exhaustion
    const is503 = error?.status === 503 || error?.statusCode === 503 || error?.message?.includes("503") || error?.message?.includes("UNAVAILABLE") || error?.message?.includes("high demand") || error?.message?.includes("limit");
    const errorMessage = is503
      ? "Our AI Sensei is currently experiencing an incredibly high volume of scrolls to read from around the world! 🌌 Please click 'Send' again in a few seconds to retry."
      : (error.message || "An error occurred while speaking to the AI.");

    return res.status(500).json({
      error: errorMessage,
    });
  }
});

// Endpoint: Generate a 5-question quiz hosted by an AI character
app.post("/api/quiz/generate", async (req, res) => {
  try {
    const { topic, aiId, difficulty } = req.body;

    if (!topic) {
      return res.status(400).json({ error: "Topic is required." });
    }

    const character = AI_CHARACTERS.find((c) => c.id === aiId) || AI_CHARACTERS[0];
    const targetDifficulty = difficulty || "medium";

    const prompt = `Generate a highly engaging multiple-choice trivia quiz containing exactly 5 questions on the topic of "${topic}". 
The quiz should be set to "${targetDifficulty}" difficulty.
Each question must have exactly 4 answer options.

CRITICAL: You are hosting this quiz as ${character.name}.
Write all question texts, answer options, and especially the detailed 'explanation' fields strictly in your persona.
Persona Guidelines: ${character.systemInstruction}

Make sure the questions are accurate and the options are distinct. The correct answer index must be 0-based (0 to 3).`;

    const response = await callGeminiWithRetry((modelName) =>
      ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "A list of exactly 5 multiple choice questions.",
            items: {
              type: Type.OBJECT,
              properties: {
                questionText: {
                  type: Type.STRING,
                  description: "The text of the quiz question, voiced by the host.",
                },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Exactly 4 multiple choice options for the question.",
                },
                correctAnswerIndex: {
                  type: Type.INTEGER,
                  description: "The 0-based index of the correct option (0, 1, 2, or 3).",
                },
                explanation: {
                  type: Type.STRING,
                  description: "A detailed explanation of the answer, written in the host's playful character and voice, starting with either a compliment or constructive feedback.",
                },
              },
              required: ["questionText", "options", "correctAnswerIndex", "explanation"],
            },
          },
        },
      })
    );

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Empty response received from the quiz generator.");
    }

    const quizQuestions = JSON.parse(jsonText.trim());
    return res.json({ questions: quizQuestions });
  } catch (error: any) {
    console.error("Error in /api/quiz/generate:", error);
    
    // Check if error is related to 503, high demand, resource exhaustion
    const is503 = error?.status === 503 || error?.statusCode === 503 || error?.message?.includes("503") || error?.message?.includes("UNAVAILABLE") || error?.message?.includes("high demand") || error?.message?.includes("limit");
    const errorMessage = is503
      ? "Our quiz servers are currently facing an incredibly high volume of scrolls to read from around the world! 🌌 Please wait a moment and click 'Generate Quiz' again."
      : (error.message || "An error occurred while generating the quiz.");

    return res.status(500).json({
      error: errorMessage,
    });
  }
});

// Endpoint: Generate an image using Imagen 3
app.post("/api/image/generate", async (req, res) => {
  try {
    const { prompt, aiId, aspectRatio = "1:1" } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    const character = AI_CHARACTERS.find((c) => c.id === aiId) || AI_CHARACTERS[0];

    // Enhance prompt based on the character's persona to make it stylized/anime!
    let enhancedPrompt = prompt;
    if (character.id === "neko") {
      enhancedPrompt = `A cute, colorful, bubbly anime-style illustration of: ${prompt}. Kawaii vibes, pastel colors, soft lighting, cheerful aesthetic, high quality, detailed artwork.`;
    } else if (character.id === "kuma") {
      enhancedPrompt = `A bold, cinematic, traditional Japanese ink wash (sumi-e) or woodblock print style illustration of: ${prompt}. Samurai spirit, dramatic lighting, epic atmosphere, detailed textures.`;
    } else if (character.id === "usagi") {
      enhancedPrompt = `A dynamic, colorful cyberpunk or futuristic sci-fi neon anime illustration of: ${prompt}. Outer space, glowing energy lines, energetic mood, cosmic stars, vibrant digital art.`;
    } else if (character.id === "ryu") {
      enhancedPrompt = `A grand, majestic, classical high fantasy illustration of: ${prompt}. Mythological style, epic composition, dramatic clouds, gold and royal blue hues, mystical lighting, ethereal.`;
    } else if (character.id === "shiba") {
      enhancedPrompt = `A cool, futuristic cyberpunk or pixel art 10x developer vibe illustration of: ${prompt}. Neon colors, glowing screens, digital grid lines, sci-fi techno-organic theme, crisp details.`;
    } else {
      enhancedPrompt = `An elegant anime illustration of: ${prompt}.`;
    }

    console.log(`[Imagen API] Generating image with prompt: "${enhancedPrompt}" (Aspect Ratio: ${aspectRatio})`);

    const response = await ai.models.generateImages({
      model: "imagen-3.0-generate-002",
      prompt: enhancedPrompt,
      config: {
        numberOfImages: 1,
        outputMimeType: "image/jpeg",
        aspectRatio: aspectRatio,
      },
    });

    let base64 = "";
    if (response.generatedImages && response.generatedImages[0]) {
      const firstImage = response.generatedImages[0] as any;
      if (firstImage.image && firstImage.image.imageBytes) {
        base64 = firstImage.image.imageBytes;
      } else if (firstImage.imageBytes) {
        base64 = firstImage.imageBytes;
      } else if (typeof firstImage === "string") {
        base64 = firstImage;
      }
    }

    if (!base64) {
      throw new Error("No image data returned from the generation engine.");
    }

    return res.json({ base64, enhancedPrompt });
  } catch (error: any) {
    console.error("Error in /api/image/generate:", error);

    const is503 = error?.status === 503 || error?.statusCode === 503 || error?.message?.includes("503") || error?.message?.includes("UNAVAILABLE") || error?.message?.includes("high demand") || error?.message?.includes("limit") || error?.message?.includes("RESOURCE_EXHAUSTED");
    const errorMessage = is503
      ? "Our art scrolls are currently facing an incredibly high demand! 🌌 Please wait a moment and click 'Paint & Draw' again."
      : (error.message || "An error occurred while painting your request.");

    return res.status(500).json({
      error: errorMessage,
    });
  }
});

// Setup Vite or static file serving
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
