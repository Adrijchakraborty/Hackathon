export function cosineSimilarity(vecA, vecB) {
  const dot = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const normA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const normB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  return dot / (normA * normB);
}

export function locationScore(foundLoc, lostLoc) {
  if (!foundLoc || !lostLoc) return 0;
  return foundLoc.toLowerCase() === lostLoc.toLowerCase() ? 1 : 0;
}

export function dateScore(foundDate, lostDate) {
  const diffDays = Math.abs(
    (new Date(foundDate) - new Date(lostDate)) / (1000 * 60 * 60 * 24)
  );

  if (diffDays <= 3) return 1;
  if (diffDays <= 7) return 0.7;
  if (diffDays <= 15) return 0.4;
  return 0;
}
