import type { SearchEntry } from "./docs";

/** Every word must appear. Titles count for more than body text. */
export function search(entries: readonly SearchEntry[], query: string, limit = 8): SearchEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return entries
    .map((entry) => {
      const title = entry.title.toLowerCase();
      const body = entry.body.toLowerCase();
      let score = 0;
      for (const word of words) {
        if (title === word) score += 20;
        else if (title.startsWith(word)) score += 10;
        else if (title.includes(word)) score += 6;
        else if (body.includes(word)) score += 1;
        else return { entry, score: 0 };
      }
      return { entry, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry }) => entry);
}
