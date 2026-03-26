import * as ai from '../services/ai.service.js';

export const getResult = async (req, res) => {
  try {
    const { prompt } = req.query;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const result = await ai.generateResult(prompt);
    return res.json({ result });
  } catch (err) {
    console.error("AI ERROR", err);
    return res.status(err.statusCode || 500).json({ error: err.message });
  }
};
