#!/usr/bin/env node

import * as fs from 'fs';
import { analyze } from './analyzer';
import { computeReadability } from './readability';
import { getWordFrequency } from './frequency';
import { formatTable, formatJson, FullAnalysis } from './formatter';
import { startServer } from './server';

function parseArgs(args: string[]): { input?: string; json: boolean; freq: number; serve: boolean } {
  let input: string | undefined;
  let json = false;
  let freq = 10;
  let serve = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--json') {
      json = true;
    } else if (arg === '--freq') {
      freq = parseInt(args[++i], 10) || 10;
    } else if (arg === '--serve') {
      serve = true;
    } else if (!arg.startsWith('-')) {
      input = arg;
    }
  }

  return { input, json, freq, serve };
}

function getText(input?: string): Promise<string> {
  // If input is a file path, read the file
  if (input && fs.existsSync(input)) {
    return Promise.resolve(fs.readFileSync(input, 'utf-8'));
  }

  // If input is a string, use it directly
  if (input) {
    return Promise.resolve(input);
  }

  // Try reading from stdin (pipe)
  return new Promise((resolve, reject) => {
    if (process.stdin.isTTY) {
      console.error('Usage: textstat "text" | textstat file.txt | cat file.txt | textstat');
      console.error('       textstat --serve  (start web UI)');
      process.exit(1);
    }

    const chunks: Buffer[] = [];
    process.stdin.on('data', (chunk: Buffer) => chunks.push(chunk));
    process.stdin.on('end', () => resolve(Buffer.concat(chunks).toString()));
    process.stdin.on('error', reject);
  });
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.serve) {
    startServer(3468);
    return;
  }

  const text = await getText(args.input);

  if (!text.trim()) {
    console.error('Error: No text provided.');
    process.exit(1);
  }

  const stats = analyze(text);
  const readability = computeReadability(text);
  const frequency = getWordFrequency(text, args.freq);

  const analysis: FullAnalysis = { stats, readability, frequency };

  if (args.json) {
    console.log(formatJson(analysis));
  } else {
    console.log(formatTable(analysis));
  }
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
