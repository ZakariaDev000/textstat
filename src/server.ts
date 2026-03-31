import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';
import { analyze } from './analyzer';
import { computeReadability } from './readability';
import { getWordFrequency } from './frequency';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function readBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString()));
    req.on('error', reject);
  });
}

export function startServer(port: number = 3468): void {
  const publicDir = path.join(__dirname, '..', 'public');

  const server = http.createServer(async (req, res) => {
    // API endpoint
    if (req.method === 'POST' && req.url === '/api/analyze') {
      try {
        const body = await readBody(req);
        const { text, topN } = JSON.parse(body);
        const stats = analyze(text || '');
        const readability = computeReadability(text || '');
        const frequency = getWordFrequency(text || '', topN || 10);
        res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ stats, readability, frequency }));
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid request' }));
      }
      return;
    }

    // CORS preflight
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      res.end();
      return;
    }

    // Static files
    let filePath = req.url === '/' ? '/index.html' : req.url || '/index.html';
    const fullPath = path.join(publicDir, filePath);

    try {
      const data = fs.readFileSync(fullPath);
      const ext = path.extname(fullPath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'text/plain' });
      res.end(data);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
    }
  });

  server.listen(port, () => {
    console.log(`\x1b[36mTextStat web UI running at http://localhost:${port}\x1b[0m`);
    console.log('Press Ctrl+C to stop.');
  });
}
