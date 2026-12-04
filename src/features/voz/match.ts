import { normalize } from "./normalize";

export type MatchCandidate = { id: string; label: string };
export function rankMatches(query: string, candidates: MatchCandidate[]) {
  const target = normalize(query);
  const targetWords = new Set(target.split(" ").filter(Boolean));
  return candidates
    .map((candidate) => {
      const label = normalize(candidate.label);
      const words = new Set(label.split(" ").filter(Boolean));
      const intersection = [...targetWords].filter((word) =>
        words.has(word),
      ).length;
      const score =
        target === label
          ? 1
          : label.startsWith(target) || target.startsWith(label)
            ? 0.85
            : intersection / Math.max(targetWords.size, words.size, 1);
      return { ...candidate, score };
    })
    .sort(
      (a, b) => b.score - a.score || a.label.localeCompare(b.label, "pt-BR"),
    )
    .slice(0, 5);
}
