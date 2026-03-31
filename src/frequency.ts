import { getWords } from './analyzer';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'is', 'it', 'as', 'be', 'was', 'are',
  'were', 'been', 'has', 'have', 'had', 'do', 'does', 'did', 'will',
  'would', 'could', 'should', 'may', 'might', 'shall', 'can', 'not',
  'no', 'nor', 'so', 'if', 'then', 'than', 'too', 'very', 'just',
  'about', 'above', 'after', 'again', 'all', 'also', 'am', 'any',
  'because', 'before', 'between', 'both', 'each', 'few', 'get',
  'got', 'he', 'her', 'here', 'him', 'his', 'how', 'i', 'into',
  'its', 'let', 'me', 'more', 'most', 'my', 'new', 'now', 'off',
  'old', 'only', 'other', 'our', 'out', 'over', 'own', 'same',
  'she', 'some', 'still', 'such', 'take', 'that', 'their', 'them',
  'these', 'they', 'this', 'those', 'through', 'under', 'up', 'us',
  'use', 'way', 'we', 'well', 'what', 'when', 'where', 'which',
  'while', 'who', 'why', 'you', 'your', 'much', 'many', 'even',
  'there', 'being', 'one', 'two', 'three', 'four', 'five',
]);

export interface WordFrequency {
  word: string;
  count: number;
  percentage: number;
}

export function getWordFrequency(text: string, topN: number = 10): WordFrequency[] {
  const words = getWords(text);
  const freq = new Map<string, number>();

  for (const word of words) {
    const lower = word.toLowerCase();
    if (lower.length < 2 || STOP_WORDS.has(lower)) continue;
    freq.set(lower, (freq.get(lower) || 0) + 1);
  }

  const total = words.length;
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topN)
    .map(([word, count]) => ({
      word,
      count,
      percentage: +(count / total * 100).toFixed(2),
    }));
}
