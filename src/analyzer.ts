export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  avgWordLength: number;
  avgSentenceLength: number;
  readingTimeSeconds: number;
  speakingTimeSeconds: number;
  longestWord: string;
  shortestWord: string;
  uniqueWords: number;
  vocabularyRichness: number;
}

function getWords(text: string): string[] {
  return text.match(/[a-zA-ZÀ-ÿ0-9''-]+/g) || [];
}

function getSentences(text: string): string[] {
  const matches = text.match(/[^.!?]+[.!?]+/g);
  if (!matches) {
    return text.trim().length > 0 ? [text.trim()] : [];
  }
  return matches.map(s => s.trim()).filter(s => s.length > 0);
}

function getParagraphs(text: string): string[] {
  return text.split(/\n\s*\n/).map(p => p.trim()).filter(p => p.length > 0);
}

function getSyllableCount(word: string): number {
  word = word.toLowerCase().replace(/[^a-z]/g, '');
  if (word.length <= 2) return 1;

  // Remove trailing silent e
  word = word.replace(/e$/, '');

  // Count vowel groups
  const vowelGroups = word.match(/[aeiouy]+/g);
  let count = vowelGroups ? vowelGroups.length : 1;

  return Math.max(1, count);
}

export function analyze(text: string): TextStats {
  const words = getWords(text);
  const sentences = getSentences(text);
  const paragraphs = getParagraphs(text);

  const wordCount = words.length;
  const sentenceCount = sentences.length || 1;

  const totalWordLength = words.reduce((sum, w) => sum + w.length, 0);

  const uniqueWordsSet = new Set(words.map(w => w.toLowerCase()));

  const sortedByLength = [...words].sort((a, b) => a.length - b.length);

  return {
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, '').length,
    words: wordCount,
    sentences: sentences.length,
    paragraphs: paragraphs.length || 1,
    avgWordLength: wordCount > 0 ? +(totalWordLength / wordCount).toFixed(2) : 0,
    avgSentenceLength: wordCount > 0 ? +(wordCount / sentenceCount).toFixed(2) : 0,
    readingTimeSeconds: Math.ceil((wordCount / 200) * 60),
    speakingTimeSeconds: Math.ceil((wordCount / 130) * 60),
    longestWord: sortedByLength.length > 0 ? sortedByLength[sortedByLength.length - 1] : '',
    shortestWord: sortedByLength.length > 0 ? sortedByLength[0] : '',
    uniqueWords: uniqueWordsSet.size,
    vocabularyRichness: wordCount > 0 ? +(uniqueWordsSet.size / wordCount).toFixed(4) : 0,
  };
}

export { getWords, getSentences, getSyllableCount };
