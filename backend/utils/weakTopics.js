// Rule-based "weak topic" scoring. This is intentionally NOT a trained ML
// model — it's a transparent heuristic: topics you've barely touched or
// solved very few problems in, relative to your own strongest topics, are
// flagged as weak. This is an honest, explainable v1; a natural next step
// (worth mentioning in interviews) would be incorporating attempt/accuracy
// data or training a real model on solve-time patterns.

export const computeWeakTopics = (tagStats) => {
  if (!tagStats || tagStats.length === 0) {
    return { strong: [], weak: [], unexplored: [] };
  }

  const solvedCounts = tagStats.map((t) => t.problemsSolved).filter((c) => c > 0);
  const maxSolved = Math.max(...solvedCounts, 1);

  const sorted = [...tagStats].sort((a, b) => a.problemsSolved - b.problemsSolved);
  const nonZero = sorted.filter((t) => t.problemsSolved > 0);
  const percentileIndex = Math.floor(nonZero.length * 0.3);
  const weakThreshold = nonZero[percentileIndex]?.problemsSolved ?? 0;

  const unexplored = [];
  const weak = [];
  const strong = [];

  for (const tag of tagStats) {
    const weaknessScore = Math.round(100 * (1 - tag.problemsSolved / maxSolved));
    const entry = { ...tag, weaknessScore };

    if (tag.problemsSolved === 0) {
      unexplored.push(entry);
    } else if (tag.problemsSolved <= weakThreshold) {
      weak.push(entry);
    } else {
      strong.push(entry);
    }
  }

  weak.sort((a, b) => b.weaknessScore - a.weaknessScore);
  strong.sort((a, b) => b.problemsSolved - a.problemsSolved);

  return { strong, weak, unexplored };
};
