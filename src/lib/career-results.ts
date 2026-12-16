export function rankCareersFromServer<T extends { category: string }>(
  careers: T[],
  matches: Array<{ category: string; score: number; fitMode?: "primary" | "adjacent" }>,
): Array<T & { score: number }> {
  const byCategory = new Map(careers.map((career) => [career.category, career]));
  return matches.flatMap((match) => {
    const career = byCategory.get(match.category);
    if (!career || !Number.isFinite(match.score)) return [];
    return [{ ...career, score: Math.max(0, Math.min(100, Math.round(match.score))), ...(match.fitMode ? { fitMode: match.fitMode } : {}) }];
  }).slice(0, 3);
}
