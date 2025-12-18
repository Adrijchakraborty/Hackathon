import AppError from "./AppError.js";

export const extractJson = (aiText) => {
  const match = aiText.match(/\{[\s\S]*\}/);
  if (!match) throw new AppError("No JSON found in AI response", 404);
  return JSON.parse(match[0]);
}