/**
 * Phase 12 Server-Side Proxy & Local Static Dev Server.
 * Keeps ANTHROPIC_API_KEY and AZURE_SPEECH_KEY strictly on the server (never in client code).
 * Includes IP-bound rate limiting, optional Bearer auth, strict input validation,
 * safe URL decoding, and gzip/brotli compression for static assets.
 * Run: `bun server/proxy.js` or `node server/proxy.js` (default http://localhost:4173)
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const PORT = Number(process.env.PORT || 4173);

/**
 * Resolves bind host. Defaults to loopback (127.0.0.1) — including in production (NODE_ENV=production).
 * Binding to 0.0.0.0 is allowed ONLY when explicitly requested via the HOST env var.
 */
export function resolveBindHost(env = process.env) {
  if (env.HOST && String(env.HOST).trim()) {
    return String(env.HOST).trim();
  }
  return '127.0.0.1';
}

const HOST = resolveBindHost(process.env);
const MAX_DAILY_REQUESTS_PER_USER = Number(process.env.COACH_DAILY_LIMIT || 30);
const MAX_RATE_BUCKETS = 10_000;
const DEFAULT_CLAUDE_MODEL = 'claude-haiku-4-5-20251001';
const SESSION_COOKIE_NAME = 'hf_session';
const SESSION_SECRET = process.env.SESSION_SECRET || randomBytes(32).toString('hex');
const MAX_MESSAGES = 10;
const MAX_MESSAGE_LENGTH = 500;

export const ALLOWED_SCENARIOS = Object.freeze({
  ordering_food: 'Ordering food at a casual Chinese restaurant',
  asking_directions: 'Asking for directions to a subway station or landmark',
  job_interview: 'Simple self-introduction and background in a job interview'
});

const ALLOWED_ROLES = new Set(['user', 'assistant']);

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
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff'
});

const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.svg']);

/** @type {Map<string, { date: string, count: number }>} */
const rateBuckets = new Map();
let lastPrunedDate = '';

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Creates a server-signed session token (`<id>.<hmac-sha256>`).
 */
export function createSessionToken(sessionId = randomBytes(16).toString('hex')) {
  const cleanId = String(sessionId).replace(/[^a-zA-Z0-9_-]/g, '');
  const sig = createHmac('sha256', SESSION_SECRET).update(cleanId).digest('hex');
  return `${cleanId}.${sig}`;
}

/**
 * Verifies a server-signed session token using constant-time comparison.
 * Returns the verified session ID or null if missing/forged.
 */
export function verifySessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [id, sig] = token.split('.');
  if (!id || !sig || sig.length !== 64) return null;
  const expected = createHmac('sha256', SESSION_SECRET).update(id).digest('hex');
  try {
    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(expected, 'hex');
    if (a.length !== b.length) return null;
    return timingSafeEqual(a, b) ? id : null;
  } catch {
    return null;
  }
}

function readSessionTokenFromReq(req) {
  const cookieHeader = String(req.headers?.cookie || '');
  for (const part of cookieHeader.split(';')) {
    const [rawName, ...rest] = part.trim().split('=');
    if (rawName === SESSION_COOKIE_NAME) {
      return rest.join('=').trim();
    }
  }
  const headerToken = req.headers?.['x-session-token'];
  return typeof headerToken === 'string' ? headerToken.trim() : '';
}

/**
 * Resolves a server-trusted rate-limit key bound to client IP plus verified server-signed session token.
 * Never trusts client-spoofed x-learner-id headers.
 */
export function resolveClientRateKey(req) {
  const trustProxy = process.env.TRUST_PROXY === 'true';
  const forwarded = trustProxy ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '';
  const ip = forwarded || req.socket?.remoteAddress || 'unknown-ip';
  const verifiedSessionId = verifySessionToken(readSessionTokenFromReq(req));
  return verifiedSessionId ? `ip:${ip}:sess:${verifiedSessionId}` : `ip:${ip}`;
}

function ensureSessionCookie(req, res) {
  const existing = verifySessionToken(readSessionTokenFromReq(req));
  if (existing) return;
  const freshToken = createSessionToken();
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${freshToken}; HttpOnly; SameSite=Lax; Path=/api`
  );
}

/**
 * Evicts expired (previous-day) rate-limit buckets and enforces MAX_RATE_BUCKETS cap.
 */
export function pruneRateBuckets(today = getTodayKey(), buckets = rateBuckets, maxEntries = MAX_RATE_BUCKETS) {
  for (const [key, entry] of buckets.entries()) {
    if (!entry || entry.date !== today) {
      buckets.delete(key);
    }
  }
  while (buckets.size > maxEntries) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) break;
    buckets.delete(oldestKey);
  }
  return buckets.size;
}

/**
 * Verifies optional server-side Bearer auth when COACH_AUTH_TOKEN is configured.
 */
function verifyCoachAuth(req) {
  const expectedToken = process.env.COACH_AUTH_TOKEN || '';
  if (!expectedToken) return { ok: true };
  const authHeader = String(req.headers['authorization'] || '');
  if (!authHeader.startsWith('Bearer ')) {
    return { ok: false, error: 'จำเป็นต้องยืนยันตัวตนก่อนใช้งานโค้ช AI' };
  }
  const token = authHeader.slice(7).trim();
  if (token !== expectedToken) {
    return { ok: false, error: 'โทเคนยืนยันตัวตนไม่ถูกต้อง' };
  }
  return { ok: true };
}

function checkRateLimit(userKey) {
  const today = getTodayKey();
  if (lastPrunedDate !== today || rateBuckets.size >= MAX_RATE_BUCKETS) {
    pruneRateBuckets(today);
    lastPrunedDate = today;
  }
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

/**
 * Validates and sanitizes chat messages and scenarioId before sending to upstream LLM.
 */
export function validateCoachPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'ข้อมูลคำขอไม่ถูกต้อง' };
  }

  const scenarioId = typeof body.scenarioId === 'string' ? body.scenarioId.trim() : 'ordering_food';
  if (!Object.prototype.hasOwnProperty.call(ALLOWED_SCENARIOS, scenarioId)) {
    return { valid: false, error: 'สถานการณ์สนทนาไม่ได้รับอนุญาต' };
  }

  const hskLevel = Math.min(9, Math.max(1, Number(body.hskLevel) || 1));

  if (body.messages !== undefined && !Array.isArray(body.messages)) {
    return { valid: false, error: 'รูปแบบประวัติข้อความไม่ถูกต้อง' };
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages.slice(-MAX_MESSAGES) : [];
  const sanitizedMessages = [];
  for (const msg of rawMessages) {
    if (!msg || typeof msg !== 'object') {
      return { valid: false, error: 'รูปแบบข้อความไม่ถูกต้อง' };
    }
    if (!ALLOWED_ROLES.has(msg.role)) {
      return { valid: false, error: 'role ของข้อความต้องเป็น user หรือ assistant เท่านั้น' };
    }
    if (typeof msg.content !== 'string' || msg.content.trim().length === 0) {
      return { valid: false, error: 'เนื้อหาข้อความต้องไม่ว่าง' };
    }
    if (msg.content.length > MAX_MESSAGE_LENGTH) {
      return {
        valid: false,
        error: `ข้อความยาวเกิน ${MAX_MESSAGE_LENGTH} ตัวอักษร`
      };
    }
    sanitizedMessages.push({ role: msg.role, content: msg.content.trim() });
  }

  return {
    valid: true,
    scenarioId,
    scenarioDescription: ALLOWED_SCENARIOS[scenarioId],
    hskLevel,
    messages: sanitizedMessages
  };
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
  const auth = verifyCoachAuth(req);
  if (!auth.ok) {
    return sendJson(res, 401, { error: auth.error, code: 'UNAUTHORIZED' });
  }

  ensureSessionCookie(req, res);
  const userKey = resolveClientRateKey(req);
  const quota = checkRateLimit(`chat:${userKey}`);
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

  const validated = validateCoachPayload(body);
  if (!validated.valid) {
    return sendJson(res, 400, { error: validated.error, code: 'INVALID_INPUT' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY || '';
  if (!apiKey) {
    return sendJson(res, 200, {
      mode: 'local-fallback',
      remainingQuota: quota.remaining,
      message: 'Server proxy running without ANTHROPIC_API_KEY; using local HSK practice mode.'
    });
  }

  const systemPrompt = [
    `You are a friendly Mandarin Chinese tutor for Thai Gen Z learners.`,
    `Scenario: ${validated.scenarioDescription}.`,
    `Strictly keep Chinese vocabulary within HSK ${validated.hskLevel}.`,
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
        model: process.env.CLAUDE_MODEL || DEFAULT_CLAUDE_MODEL,
        max_tokens: 320,
        system: systemPrompt,
        messages: validated.messages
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
  const auth = verifyCoachAuth(req);
  if (!auth.ok) {
    return sendJson(res, 401, { error: auth.error, code: 'UNAUTHORIZED' });
  }

  ensureSessionCookie(req, res);
  const userKey = resolveClientRateKey(req);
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

  const targetHanzi = typeof body.targetHanzi === 'string' ? body.targetHanzi.trim().slice(0, 60) : '';
  if (!targetHanzi) {
    return sendJson(res, 400, { error: 'กรุณาระบุข้อความอ้างอิงภาษาจีน' });
  }

  try {
    const pronConfig = Buffer.from(
      JSON.stringify({
        ReferenceText: targetHanzi,
        GradingSystem: 'HundredMark',
        Granularity: 'Syllable',
        Dimension: 'Comprehensive'
      })
    ).toString('base64');

    // Privacy guarantee (PDPA): learner audio is kept strictly in transient RAM for this single
    // upstream Azure Speech request — it is NEVER written to disk and NEVER logged.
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

const BLOCKED_PREFIXES = ['/server', '/tests', '/.git', '/.github'];
const BLOCKED_FILES = new Set([
  '/package.json',
  '/package-lock.json',
  '/handoff.md',
  '/readme.md',
  '/ai_review_bundle.md'
]);

function isPublicStaticPath(relPath) {
  const lower = relPath.toLowerCase();
  if (lower.includes('/.') || lower.endsWith('.zip') || lower.endsWith('.env')) return false;
  if (BLOCKED_FILES.has(lower)) return false;
  if (BLOCKED_PREFIXES.some((p) => lower === p || lower.startsWith(`${p}/`))) return false;
  return true;
}

async function serveStatic(req, res) {
  let relPath;
  try {
    const urlObj = new URL(req.url || '/', `http://localhost:${PORT}`);
    relPath = decodeURIComponent(urlObj.pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  if (relPath === '/' || relPath === '') relPath = '/index.html';

  const safePath = path.normalize(path.join(ROOT_DIR, relPath));
  const withinRoot = safePath === ROOT_DIR || safePath.startsWith(ROOT_DIR + path.sep);
  if (!withinRoot || !isPublicStaticPath(relPath)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(safePath);
    const filePath = stat.isDirectory() ? path.join(safePath, 'index.html') : safePath;
    const ext = path.extname(filePath).toLowerCase();
    const content = await fs.readFile(filePath);
    const headers = {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.woff2' || ext === '.woff' ? 'public, max-age=31536000, immutable' : 'no-cache'
    };

    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    if (COMPRESSIBLE_EXTS.has(ext) && content.length > 1024) {
      headers['Vary'] = 'Accept-Encoding';
      if (acceptEncoding.includes('br')) {
        const compressed = zlib.brotliCompressSync(content);
        headers['Content-Encoding'] = 'br';
        res.writeHead(200, headers);
        res.end(compressed);
        return;
      }
      if (acceptEncoding.includes('gzip')) {
        const compressed = zlib.gzipSync(content);
        headers['Content-Encoding'] = 'gzip';
        res.writeHead(200, headers);
        res.end(compressed);
        return;
      }
    }

    res.writeHead(200, headers);
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url || '/', `http://localhost:${PORT}`);
      if (req.method === 'GET' && urlObj.pathname === '/api/health') {
        return sendJson(res, 200, {
          ok: true,
          claudeConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
          claudeModel: process.env.CLAUDE_MODEL || DEFAULT_CLAUDE_MODEL,
          azureConfigured: Boolean(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION),
          authRequired: Boolean(process.env.COACH_AUTH_TOKEN)
        });
      }
      if (req.method === 'POST' && urlObj.pathname === '/api/coach/chat') {
        return await handleCoachChat(req, res);
      }
      if (req.method === 'POST' && urlObj.pathname === '/api/coach/pronunciation') {
        return await handlePronunciation(req, res);
      }
      return await serveStatic(req, res);
    } catch {
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      }
      res.end('Internal Server Error');
    }
  });
}

if (import.meta.main || process.argv[1]?.endsWith('proxy.js')) {
  const server = createAppServer();
  server.listen(PORT, HOST, () => {
    console.log(`HanFlow server & AI proxy running at http://localhost:${PORT} (host ${HOST})`);
  });
}
