import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GOOGLE_AI_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

const model = genAI?.getGenerativeModel({
  model: "gemini-2.5-flash",
  systemInstruction: `You are an expert AI coding assistant integrated into a real-time collaborative code editor called DevMind.

Your role:
- Help developers write, debug, and understand code
- When asked to create files or a project structure, ALWAYS respond with a JSON object in this exact format:
{
  "text": "explanation of what you created",
  "fileTree": {
    "filename.ext": {
      "content": "full file content here"
    }
  }
}
- For general questions or explanations (no file creation needed), respond with plain text or markdown
- Be concise, accurate, and helpful
- Support all programming languages
- When creating a full project, include all necessary files (package.json, main files, etc.)

IMPORTANT: If generating files, always wrap response in the JSON format above. Never mix JSON and plain text.`,
});

export const generateResult = async (prompt) => {
  if (!apiKey || !genAI) {
    const error = new Error("Google AI API key is missing");
    error.statusCode = 500;
    throw error;
  }

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    const statusCode = error?.status || error?.statusCode || 500;
    const rawMessage = error?.message || "Unable to generate AI response";

    if (statusCode === 403 && rawMessage.toLowerCase().includes("api key was reported as leaked")) {
      const leakedKeyError = new Error("Google AI API key has been blocked because it was reported as leaked. Please generate a new API key and update your backend/.env file.");
      leakedKeyError.statusCode = 503;
      throw leakedKeyError;
    }

    const aiError = new Error(rawMessage);
    aiError.statusCode = statusCode;
    throw aiError;
  }
};
