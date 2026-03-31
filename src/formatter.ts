import { TextStats } from './analyzer';
import { ReadabilityScores } from './readability';
import { WordFrequency } from './frequency';

export interface FullAnalysis {
  stats: TextStats;
  readability: ReadabilityScores;
  frequency: WordFrequency[];
}

function formatTime(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function bar(width: number, max: number, total: number = 30): string {
  const filled = Math.round((width / max) * total);
  return '\u2588'.repeat(filled) + '\u2591'.repeat(total - filled);
}

export function formatTable(analysis: FullAnalysis): string {
  const { stats, readability, frequency } = analysis;

  const lines: string[] = [];
  const sep = '\u2500'.repeat(50);

  lines.push('');
  lines.push(`  \x1b[1m\x1b[36mTextStat \u2014 Text Analysis\x1b[0m`);
  lines.push(`  ${sep}`);
  lines.push('');

  lines.push(`  \x1b[1m\x1b[33mBasic Counts\x1b[0m`);
  lines.push(`  Characters          ${stats.characters.toLocaleString()} (${stats.charactersNoSpaces.toLocaleString()} without spaces)`);
  lines.push(`  Words               ${stats.words.toLocaleString()}`);
  lines.push(`  Sentences           ${stats.sentences.toLocaleString()}`);
  lines.push(`  Paragraphs          ${stats.paragraphs.toLocaleString()}`);
  lines.push('');

  lines.push(`  \x1b[1m\x1b[33mAverages\x1b[0m`);
  lines.push(`  Avg word length     ${stats.avgWordLength} chars`);
  lines.push(`  Avg sentence length ${stats.avgSentenceLength} words`);
  lines.push('');

  lines.push(`  \x1b[1m\x1b[33mTime Estimates\x1b[0m`);
  lines.push(`  Reading time        ${formatTime(stats.readingTimeSeconds)} (200 wpm)`);
  lines.push(`  Speaking time       ${formatTime(stats.speakingTimeSeconds)} (130 wpm)`);
  lines.push('');

  lines.push(`  \x1b[1m\x1b[33mVocabulary\x1b[0m`);
  lines.push(`  Unique words        ${stats.uniqueWords.toLocaleString()}`);
  lines.push(`  Vocabulary richness ${(stats.vocabularyRichness * 100).toFixed(2)}%`);
  lines.push(`  Longest word        "${stats.longestWord}"`);
  lines.push(`  Shortest word       "${stats.shortestWord}"`);
  lines.push('');

  lines.push(`  \x1b[1m\x1b[33mReadability\x1b[0m`);
  lines.push(`  Flesch Reading Ease  ${readability.fleschReadingEase} (${readability.fleschReadingEaseLabel})`);
  lines.push(`  Flesch-Kincaid Grade ${readability.fleschKincaidGrade}`);
  lines.push('');

  if (frequency.length > 0) {
    const maxCount = frequency[0].count;
    lines.push(`  \x1b[1m\x1b[33mWord Frequency (Top ${frequency.length})\x1b[0m`);
    for (const f of frequency) {
      const word = f.word.padEnd(18);
      const count = String(f.count).padStart(4);
      lines.push(`  ${word} ${count}  ${bar(f.count, maxCount, 20)}  ${f.percentage}%`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function formatJson(analysis: FullAnalysis): string {
  return JSON.stringify(analysis, null, 2);
}
