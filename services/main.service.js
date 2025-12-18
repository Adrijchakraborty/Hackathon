import { GoogleGenAI } from "@google/genai";
import { extractJson } from "../utils/extractJson.js";
import { cosineSimilarity, dateScore, locationScore } from "../utils/score.js";

export const geminiService = async (req) => {

  const { title, description, location } = req.body;

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const base64Image = req.file && req.file.buffer.toString("base64");

  const prompt = `You are an AI system used only for generating semantic embeddings.

Project context:
This is an AI-powered Lost & Found web platform.
The system matches lost and found items using vector similarity.

Your responsibility:
Generate semantic embeddings that capture the meaning of user-submitted data.
This is an applied machine learning task using pre-trained models only.
No training, no classification, no explanations.

Data schema used in the database:
{
  "title": "string",
  "description": "string",
  "imageUrl": "string",
  "imageEmbedding": number[] | [],
  "textEmbedding": number[],
  "location" : "string"
}

Embedding requirements:
- textEmbedding must be generated from:
  title + description + location combined
- imageEmbedding must be generated ONLY if an image is provided
- If image is NOT provided, imageEmbedding must be empty array
- Embeddings must be dense numerical vectors
- Embeddings must be compatible for similarity comparison
- Embeddings must encode:
  object type, color, brand (if any), shape, material,
  visible text/logos, and distinguishing features

STRICT OUTPUT RULES:
- Output ONLY valid JSON
- Output ONLY the following two fields
- Use EXACT field names and spelling
- Do NOT include any extra keys
- Do NOT include explanations or text

Allowed output formats:

1) When image IS provided:
{
  "imageEmbedding": [float, float, float, ...],
  "textEmbedding": [float, float, float, ...]
}

2) When image is NOT provided:
{
  "imageEmbedding": [],
  "textEmbedding": [float, float, float, ...]
}

Now generate embeddings for the following input:
Title: ${title}
Description: ${description}
Location: ${location}
`

  const contents = [];

  if (req.file) {
    contents.push({
      inlineData: {
        mimeType: req.file.mimetype,
        data: base64Image,
      },
    });
  }

  contents.push({
    text: prompt,
  });

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: contents,
  });

  const embeddings = extractJson(response.text);

  return embeddings;
}

export const scoreService = ({ lostItems, found }) => {
  const matches = [];

  for (const lost of lostItems) {
    const imageSim = lost.imageEmbedding?.length
      ? cosineSimilarity(found.imageEmbedding, lost.imageEmbedding)
      : 0;

    const textSim = lost.textEmbedding?.length
      ? cosineSimilarity(found.textEmbedding, lost.textEmbedding)
      : 0;

    const locScore = locationScore(found.location, lost.location);
    const dateMatch = dateScore(found.date, lost.date);

    const finalScore =
      imageSim * 0.5 +
      textSim * 0.3 +
      locScore * 0.1 +
      dateMatch * 0.1;

    if (finalScore >= 0.6) {
      matches.push({
        lostId: lost._id,
        score: finalScore
      });
    }
  }

  // Top matches
  const topMatches = matches
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);


  return topMatches;
}