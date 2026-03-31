import { getWords, getSentences, getSyllableCount } from './analyzer';

export interface ReadabilityScores {
  fleschReadingEase: number;
  fleschKincaidGrade: number;
  fleschReadingEaseLabel: string;
}

function getFleschLabel(score: number): string {
  if (score >= 90) return 'Very Easy';
  if (score >= 80) return 'Easy';
  if (score >= 70) return 'Fairly Easy';
  if (score >= 60) return 'Standard';
  if (score >= 50) return 'Fairly Difficult';
  if (score >= 30) return 'Difficult';
  return 'Very Difficult';
}

export function computeReadability(text: string): ReadabilityScores {
  const words = getWords(text);
  const sentences = getSentences(text);

  const wordCount = words.length;
  const sentenceCount = sentences.length || 1;
  const totalSyllables = words.reduce((sum, w) => sum + getSyllableCount(w), 0);

  if (wordCount === 0) {
    return {
      fleschReadingEase: 0,
      fleschKincaidGrade: 0,
      fleschReadingEaseLabel: 'N/A',
    };
  }

  const avgSentenceLen = wordCount / sentenceCount;
  const avgSyllablesPerWord = totalSyllables / wordCount;

  // Flesch Reading Ease = 206.835 - 1.015 * ASL - 84.6 * ASW
  const fre = 206.835 - 1.015 * avgSentenceLen - 84.6 * avgSyllablesPerWord;
  const freClamp = Math.max(0, Math.min(100, fre));

  // Flesch-Kincaid Grade Level = 0.39 * ASL + 11.8 * ASW - 15.59
  const fkgl = 0.39 * avgSentenceLen + 11.8 * avgSyllablesPerWord - 15.59;

  return {
    fleschReadingEase: +freClamp.toFixed(2),
    fleschKincaidGrade: +Math.max(0, fkgl).toFixed(2),
    fleschReadingEaseLabel: getFleschLabel(freClamp),
  };
}
