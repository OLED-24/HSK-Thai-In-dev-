/**
 * Phase 12 Server-Side Proxy & Local Static Dev Server.
 * Keeps ANTHROPIC_API_KEY and AZURE_SPEECH_KEY strictly on the server (never in client code).
 * Run: `bun server/proxy.js` or `node server/proxy.js` (default http://localhost:4173)
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';
const MAX_DAILY_REQUESTS_PER_USER = Number(process.env.COACH_DAILY_LIMIT || 30);

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg'
});

/** @type {Map<string, { date: string, count: number }>} */
const rateBuckets = new Map();

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function checkRateLimit(userKey) {
  const today = getTodayKey();
  const bucket = rateBuckets.get(userKey);
  if (!bucket || bucket.date !== today) {
    rateBuckets.set(userKey, { date: today, count: 1 });
    return { allowed: true, remaining: MAX_DAILY_REQUESTS_PER_USER - 1 };
  }
  if (bucket.count >= MAX_DAILY_REQUESTS_PER_USER) {
    return { allowed: false, remaining: 0 };
  }
  bucket.count += 1;
  return { allowed: true, remaining: MAX_DAILY_REQUESTS_PER_USER - bucket.count };
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 2 * 1024 * 1024) {
      throw new Error('Request body too large');
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

async function handleCoachChat(req, res) {
  const userKey = String(req.headers['x-learner-id'] || req.socket.remoteAddress || 'anon');
  const quota = checkRateLimit(userKey);
  if (!quota.allowed) {
    return sendJson(res, 429, {
      error: 'ใช้งานโค้ช AI ครบโควตาวันนี้แล้ว กรุณาลองใหม่พรุ่งนี้',
      code: 'RATE_LIMIT_EXCEEDED'
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'ข้อมูลคำขอไม่ถูกต้อง' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY || '';
  if (!apiKey) {
    return sendJson(res, 200, {
      mode: 'local-fallback',
      remainingQuota: quota.remaining,
      message: 'Server proxy running without ANTHROPIC_API_KEY; using local HSK practice mode.'
    });
  }

  const hskLevel = Math.min(6, Math.max(1, Number(body.hskLevel) || 1));
  const systemPrompt = [
    `You are a friendly Mandarin Chinese tutor for Thai Gen Z learners.`,
    `Scenario: ${body.scenarioId || 'ordering_food'}.`,
    `Strictly keep Chinese vocabulary within HSK ${hskLevel}.`,
    `Respond ONLY with valid JSON: {"replyHanzi":"...","replyPinyin":"...","replyThai":"...","correction":{"hasIssue":boolean,"correctedHanzi":"...","explanationThai":"..."}}.`
  ].join(' ');

  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: process.env.CLAUDE_MODEL || 'claude-3-5-haiku-latest',
        max_tokens: 320,
        system: systemPrompt,
        messages: (Array.isArray(body.messages) ? body.messages : []).slice(-10)
      })
    });

    if (!upstream.ok) {
      return sendJson(res, 502, {
        error: 'เชื่อมต่อโค้ช AI ไม่สำเร็จชั่วคราว',
        upstreamStatus: upstream.status
      });
    }

    const json = await upstream.json();
    const text = json?.content?.[0]?.text || '{}';
    const parsed = JSON.parse(text);
    return sendJson(res, 200, {
      mode: 'claude-proxy',
      remainingQuota: quota.remaining,
      ...parsed
    });
  } catch {
    return sendJson(res, 502, {
      error: 'ไม่สามารถประมวลผลคำตอบจากโค้ช AI ได้ในขณะนี้'
    });
  }
}

async function handlePronunciation(req, res) {
  const userKey = String(req.headers['x-learner-id'] || req.socket.remoteAddress || 'anon');
  const quota = checkRateLimit(`pron:${userKey}`);
  if (!quota.allowed) {
    return sendJson(res, 429, {
      error: 'ประเมินการออกเสียงครบโควตาวันนี้แล้ว กรุณาลองใหม่พรุ่งนี้'
    });
  }

  const azureKey = process.env.AZURE_SPEECH_KEY || '';
  const azureRegion = process.env.AZURE_SPEECH_REGION || '';
  if (!azureKey || !azureRegion) {
    return sendJson(res, 200, {
      mode: 'local-fallback',
      remainingQuota: quota.remaining,
      message: 'Azure Pronunciation Assessment key not configured; using local pitch analysis.'
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'ข้อมูลเสียงไม่ถูกต้อง' });
  }

  try {
    const pronConfig = Buffer.from(
      JSON.stringify({
        ReferenceText: body.targetHanzi || '',
        GradingSystem: 'HundredMark',
        Granularity: 'Syllable',
        Dimension: 'Comprehensive'
      })
    ).toString('base64');

    const audioBytes = Buffer.from(body.audioBase64 || '', 'base64');
    const url = `https://${azureRegion}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=zh-CN`;

    const upstream = await fetch(url, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': azureKey,
        'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
        'Pronunciation-Assessment': pronConfig
      },
      body: audioBytes
    });

    if (!upstream.ok) {
      return sendJson(res, 502, { error: 'เชื่อมต่อ Azure Speech ไม่สำเร็จ' });
    }
    const data = await upstream.json();
    return sendJson(res, 200, {
      mode: 'azure-proxy',
      remainingQuota: quota.remaining,
      azureRaw: data
    });
  } catch {
    return sendJson(res, 502, { error: 'ประเมินเสียงไม่สำเร็จในขณะนี้' });
  }
}

async function serveStatic(req, res) {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  let relPath = decodeURIComponent(urlObj.pathname);
  if (relPath === '/' || relPath === '') relPath = '/index.html';

  const safePath = path.normalize(path.join(ROOT_DIR, relPath));
  if (!safePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(safePath);
    const filePath = stat.isDirectory() ? path.join(safePath, 'index.html') : safePath;
    const ext = path.extname(filePath).toLowerCase();
    const content = await fs.readFile(filePath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    const urlObj = new URL(req.url || '/', `http://localhost:${PORT}`);
    if (req.method === 'GET' && urlObj.pathname === '/api/health') {
      return sendJson(res, 200, {
        ok: true,
        claudeConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
        azureConfigured: Boolean(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION)
      });
    }
    if (req.method === 'POST' && urlObj.pathname === '/api/coach/chat') {
      return handleCoachChat(req, res);
    }
    if (req.method === 'POST' && urlObj.pathname === '/api/coach/pronunciation') {
      return handlePronunciation(req, res);
    }
    return serveStatic(req, res);
  });
}

if (import.meta.main || process.argv[1]?.endsWith('proxy.js')) {
  const server = createAppServer();
  server.listen(PORT, HOST, () => {
    console.log(`HSK ไทย server & AI proxy running at http://localhost:${PORT} (host ${HOST})`);
  });
}
