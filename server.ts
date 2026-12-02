import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import compression from 'compression';
import cors from 'cors';
import helmet from 'helmet';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PROD = NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;

// ---------------------------------------------------------------------------
// 1. Structured Cloud-Logging-Compatible Logger (never logs secrets)
// ---------------------------------------------------------------------------
function log(severity: 'INFO' | 'WARNING' | 'ERROR', message: string, meta?: Record<string, unknown>) {
  const entry = {
    severity,
    message,
    timestamp: new Date().toISOString(),
    ...(meta || {}),
  };
  if (severity === 'ERROR') {
    console.error(JSON.stringify(entry));
  } else if (severity === 'WARNING') {
    console.warn(JSON.stringify(entry));
  } else {
    console.log(JSON.stringify(entry));
  }
}

// ---------------------------------------------------------------------------
// 2. Server-Side Gemini Client (key stays strictly on server)
// ---------------------------------------------------------------------------
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// ---------------------------------------------------------------------------
// 3. Bounded LRU + TTL Cache & In-Flight Deduplication (for 3,000+ users)
// ---------------------------------------------------------------------------
interface TranslationPayload {
  ar: string;
  phonetic?: string;
  note?: string;
  cached?: boolean;
}

interface CacheEntry {
  value: TranslationPayload;
  expiresAt: number;
}

const MAX_CACHE_ENTRIES = 5000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const translationCache = new Map<string, CacheEntry>();
const inFlightTranslations = new Map<string, Promise<TranslationPayload>>();

function getCachedTranslation(key: string): TranslationPayload | null {
  const entry = translationCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    translationCache.delete(key);
    return null;
  }
  // Refresh LRU order
  translationCache.delete(key);
  translationCache.set(key, entry);
  return { ...entry.value, cached: true };
}

function setCachedTranslation(key: string, value: TranslationPayload): void {
  if (translationCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = translationCache.keys().next().value;
    if (oldestKey) translationCache.delete(oldestKey);
  }
  translationCache.set(key, {
    value,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

// ---------------------------------------------------------------------------
// 4. Bounded Request Queue (Concurrency Limiter for Gemini Calls)
// ---------------------------------------------------------------------------
const MAX_CONCURRENT_AI_CALLS = 15;
const MAX_QUEUE_SIZE = 150;
let activeAiCalls = 0;
const waitQueue: Array<{ resolve: () => void; reject: (err: Error) => void }> = [];

async function acquireAiSlot(): Promise<void> {
  if (activeAiCalls < MAX_CONCURRENT_AI_CALLS) {
    activeAiCalls++;
    return;
  }
  if (waitQueue.length >= MAX_QUEUE_SIZE) {
    const err = new Error('QUEUE_OVERLOADED');
    throw err;
  }
  await new Promise<void>((resolve, reject) => {
    waitQueue.push({ resolve, reject });
  });
  activeAiCalls++;
}

function releaseAiSlot(): void {
  activeAiCalls = Math.max(0, activeAiCalls - 1);
  const next = waitQueue.shift();
  if (next) {
    next.resolve();
  }
}

// ---------------------------------------------------------------------------
// 5. Exponential Backoff with Jitter Retry Helper
// ---------------------------------------------------------------------------
async function withExponentialBackoff<T>(
  operation: () => Promise<T>,
  maxAttempts = 3
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      const msg = err instanceof Error ? err.message : String(err);

      // Do not retry non-transient client/auth errors
      if (status === 400 || status === 401 || status === 403 || msg.includes('API_KEY_INVALID')) {
        throw err;
      }

      if (attempt < maxAttempts) {
        const baseDelay = 400 * Math.pow(2, attempt - 1);
        const jitter = Math.floor(Math.random() * 200);
        await new Promise((r) => setTimeout(r, baseDelay + jitter));
      }
    }
  }
  throw lastError;
}

// ---------------------------------------------------------------------------
// 6. Per-IP Sliding-Window Rate Limiter (Memory-Bounded for 3,000+ Users)
// ---------------------------------------------------------------------------
interface RateLimitBucket {
  count: number;
  resetAt: number;
}

function createRateLimiter(options: { windowMs: number; maxRequests: number; label: string }) {
  const buckets = new Map<string, RateLimitBucket>();
  const MAX_TRACKED_IPS = 15000;

  // Periodic stale bucket cleanup every 2 minutes
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [ip, bucket] of buckets.entries()) {
      if (now >= bucket.resetAt) {
        buckets.delete(ip);
      }
    }
  }, 120_000);
  cleanupTimer.unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    let bucket = buckets.get(ip);

    if (!bucket || now >= bucket.resetAt) {
      if (buckets.size >= MAX_TRACKED_IPS) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey) buckets.delete(oldestKey);
      }
      bucket = { count: 1, resetAt: now + options.windowMs };
      buckets.set(ip, bucket);
    } else {
      bucket.count += 1;
    }

    const remaining = Math.max(0, options.maxRequests - bucket.count);
    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(bucket.resetAt / 1000)));

    if (bucket.count > options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      log('WARNING', 'Rate limit exceeded', { label: options.label, ip });
      res.status(429).json({
        error: 'تم تجاوز الحد المسموح من الطلبات مؤقتاً. انتظر بضع ثوانٍ وحاول مرة أخرى.',
        code: 'RATE_LIMITED',
        retryAfterSeconds: retryAfterSec,
      });
      return;
    }

    next();
  };
}

// ---------------------------------------------------------------------------
// 7. Express App Setup
// ---------------------------------------------------------------------------
async function createApp() {
  const app = express();
  const httpServer = http.createServer(app);

  // Trust Cloud Run / reverse proxy headers for accurate IP and HTTPS detection
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Compression for fast mobile loading
  app.use(compression());

  // HTTPS redirect in production (skip internal health checks)
  if (IS_PROD) {
    app.use((req, res, next) => {
      if (req.path === '/api/health' || req.path === '/healthz') {
        next();
        return;
      }
      const proto = req.headers['x-forwarded-proto'];
      if (proto && proto !== 'https') {
        res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
        return;
      }
      next();
    });
  }

  // Security headers via Helmet (iframe-safe & Google Fonts / Firebase compatible)
  app.use(
    helmet({
      frameguard: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      contentSecurityPolicy: IS_PROD
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: [
                "'self'",
                "'unsafe-inline'",
                'https://apis.google.com',
                'https://www.gstatic.com',
                'https://accounts.google.com',
              ],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
              imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
              connectSrc: [
                "'self'",
                'https://*.googleapis.com',
                'https://*.gstatic.com',
                'https://*.firebaseio.com',
                'https://*.firebaseapp.com',
                'wss://*.firebaseio.com',
              ],
              frameSrc: [
                "'self'",
                'https://*.firebaseapp.com',
                'https://accounts.google.com',
                'https://*.google.com',
              ],
              workerSrc: ["'self'", 'blob:'],
              manifestSrc: ["'self'"],
            },
          }
        : false,
    })
  );

  // Strict CORS configuration
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    '/api',
    cors({
      origin: (origin, callback) => {
        // Allow same-origin requests (no Origin header) or dev mode
        if (!origin || !IS_PROD) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      maxAge: 86400,
    })
  );

  // Larger JSON body limit for pasting full doctor lectures in Admin Assistant
  app.use('/api/admin', express.json({ limit: '256kb' }));

  // Body parsing with strict size limit for public endpoints
  app.use(express.json({ limit: '16kb' }));

  // Request timing & structured access logging for API routes
  app.use('/api', (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      if (req.path !== '/health') {
        log('INFO', 'API request', {
          method: req.method,
          path: req.originalUrl,
          status: res.statusCode,
          latencyMs: Date.now() - start,
        });
      }
    });
    next();
  });

  // General API rate limit
  const generalApiLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 120,
    label: 'api_general',
  });
  const translateLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 25,
    label: 'api_translate',
  });
  const adminAssistantLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 20,
    label: 'api_admin_assistant',
  });

  app.use('/api', generalApiLimiter);

  // -------------------------------------------------------------------------
  // Health Check Endpoints (Cloud Run startup & liveness probes)
  // -------------------------------------------------------------------------
  const healthHandler = (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'university-study-hub',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  };
  app.get('/api/health', healthHandler);
  app.get('/healthz', healthHandler);

  // -------------------------------------------------------------------------
  // Server-Side AI Translation API (/api/translate)
  // Rate-limited, Queued, Cached, Deduplicated, Retried with Backoff
  // -------------------------------------------------------------------------
  app.post('/api/translate', translateLimiter, async (req: Request, res: Response) => {
    const rawText = req.body?.text;
    const rawContext = req.body?.context;

    if (typeof rawText !== 'string') {
      res.status(400).json({ error: 'النص المطلوب ترجمته غير صالح.' });
      return;
    }

    const text = rawText.replace(/\s+/g, ' ').trim();
    if (text.length < 1 || text.length > 150) {
      res.status(400).json({ error: 'يجب أن يكون النص بين حرف واحد و150 حرفاً.' });
      return;
    }

    const context =
      typeof rawContext === 'string' ? rawContext.replace(/\s+/g, ' ').trim().slice(0, 120) : 'University Economics & Business Studies';

    const cacheKey = `${text.toLowerCase()}::${context.toLowerCase()}`;

    // 1. Check LRU + TTL cache
    const cached = getCachedTranslation(cacheKey);
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      res.status(200).json(cached);
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'خدمة الترجمة الذكية بالذكاء الاصطناعي غير مفعلة حالياً على السيرفر.',
        code: 'AI_NOT_CONFIGURED',
      });
      return;
    }

    try {
      // 2. Deduplicate identical concurrent requests across users
      let pending = inFlightTranslations.get(cacheKey);
      if (!pending) {
        pending = (async () => {
          await acquireAiSlot();
          try {
            const result = await withExponentialBackoff(async () => {
              const response = await ai.models.generateContent({
                model: 'gemini-4-hydrogen',
                contents: `Translate and briefly explain this university study term or phrase into clear Arabic for an Egyptian university student.\nCourse context: ${context}\nText: "${text}"`,
                config: {
                  systemInstruction:
                    'You are a precise bilingual Arabic-English university study dictionary. Return concise, accurate Arabic translation, IPA phonetic transcription if English, and a 1-sentence study note in Arabic.',
                  thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                  responseMimeType: 'application/json',
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      ar: {
                        type: Type.STRING,
                        description: 'Clear Arabic translation of the word or phrase.',
                      },
                      phonetic: {
                        type: Type.STRING,
                        description: 'IPA pronunciation for English terms, or empty string.',
                      },
                      note: {
                        type: Type.STRING,
                        description: 'Short 1-sentence academic study note in Arabic.',
                      },
                    },
                    required: ['ar'],
                  },
                },
              });

              const parsed = JSON.parse((response.text ?? '{}').trim()) as TranslationPayload;
              if (!parsed.ar || typeof parsed.ar !== 'string') {
                throw new Error('EMPTY_MODEL_RESPONSE');
              }
              return {
                ar: parsed.ar.trim(),
                phonetic: typeof parsed.phonetic === 'string' ? parsed.phonetic.trim() : undefined,
                note: typeof parsed.note === 'string' ? parsed.note.trim() : undefined,
              };
            });

            setCachedTranslation(cacheKey, result);
            return result;
          } finally {
            releaseAiSlot();
          }
        })();

        inFlightTranslations.set(cacheKey, pending);
        pending.finally(() => {
          inFlightTranslations.delete(cacheKey);
        });
      }

      const translation = await pending;
      res.setHeader('X-Cache', 'MISS');
      res.status(200).json(translation);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 500;

      if (msg === 'QUEUE_OVERLOADED') {
        res.setHeader('Retry-After', '3');
        res.status(503).json({
          error: 'يوجد ضغط عالٍ حالياً على خدمة الترجمة. حاول مرة أخرى بعد 3 ثوانٍ.',
          code: 'SERVER_BUSY',
        });
        return;
      }

      log('ERROR', 'Translation API failed', { status, error: msg });

      if (status === 429) {
        res.status(429).json({
          error: 'وصلت خدمة الذكاء الاصطناعي للحد الأقصى للطلبات حالياً. حاول بعد لحظات.',
          code: 'UPSTREAM_QUOTA',
        });
        return;
      }

      res.status(502).json({
        error: 'تعذّر الاتصال بخدمة الترجمة الذكية مؤقتاً. حاول مرة أخرى.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  // -------------------------------------------------------------------------
  // Server-Side AI Admin Command Assistant (/api/admin/assistant)
  // Parses Egyptian Arabic commands OR pasted raw doctor lecture files into
  // structured subjects, lectures, and slides using gemini-4-hydrogen (free tier)
  // -------------------------------------------------------------------------
  app.post('/api/admin/assistant', adminAssistantLimiter, async (req: Request, res: Response) => {
    const rawMessage = req.body?.message;
    const rawCatalog = req.body?.currentCatalog;
    const rawHistory = req.body?.history;

    if (typeof rawMessage !== 'string') {
      res.status(400).json({ error: 'من فضلك اكتب الأمر أو الصق نص المحاضرة أولاً.' });
      return;
    }

    const message = rawMessage.trim();
    if (message.length < 2 || message.length > 60_000) {
      res.status(400).json({ error: 'طول الرسالة يجب أن يكون بين حرفين و60,000 حرف.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'خدمة المساعد الذكي غير مفعّلة على السيرفر حالياً. يمكنك استخدام أزرار الإضافة اليدوية مجاناً بالكامل.',
        code: 'AI_UNAVAILABLE',
      });
      return;
    }

    const safeCatalogSummary =
      typeof rawCatalog === 'string'
        ? rawCatalog.slice(0, 8000)
        : JSON.stringify(rawCatalog || {}).slice(0, 8000);

    const safeHistory = Array.isArray(rawHistory)
      ? rawHistory
          .slice(-6)
          .filter(
            (h: unknown): h is { role: string; text: string } =>
              Boolean(h && typeof h === 'object' && typeof (h as { text?: unknown }).text === 'string')
          )
          .map((h) => `${h.role === 'user' ? 'المالك' : 'المساعد'}: ${h.text.slice(0, 400)}`)
          .join('\n')
      : '';

    const systemInstruction = `You are the smart AI Content Manager inside "منصة المذاكرة الجامعية الشاملة" (University Study Hub).
The app owner talks to you in casual Egyptian Arabic (like ChatGPT) to add lectures, add slides, edit slides, delete lectures, or add new university subjects.

CRITICAL CONTENT RULES (MUST FOLLOW 100%):
1. NEVER drop or summarize away ANY wording from the professor's pasted text. Put the exact professor wording verbatim in "slideText".
2. Every slide "title" MUST contain the English title followed by its Arabic translation (e.g., "Opportunity Cost - تكلفة الفرصة البديلة").
3. STRICT BILINGUAL LINE SEPARATION:
   - "sentenceTranslations": array of { "english": "...", "arabic": "..." }
   - "lecturerExplanationEn": English alone, "lecturerExplanationAr": Arabic alone, "lecturerExplanation": copy of English (or Arabic if Arabic-only).
   - "aiExplanation": { "points": [{ "en": "...", "ar": "..." }], "summary": "..." }
   - "extraImportantInfo": [{ "en": "...", "ar": "..." }]
4. TERMINOLOGY ("terminology"): array of { "term", "arabic", "phonetic", "pronunciationAr", "similarMeaningList": [{ "word", "translationAr" }], "similarFormList": [{ "word", "translationAr" }] } — ALWAYS translate every similar word to Arabic!
5. Choose the right "actionType":
   - "create_lecture": fill "subjectId" and "lecture" (with id, subjectId, lectureNumber, title, titleAr, partInfo, description, slides[]).
   - "add_slides": fill "subjectId", "targetLectureId", and "slides" array.
   - "update_slide": fill "subjectId", "targetLectureId", and "slides" array with matching slideNumber.
   - "delete_lecture": fill "subjectId" and "targetLectureId".
   - "create_subject": fill "subject" ({ id, nameAr, nameEn, code, description }).
   - "chat_only": when user is only asking a question or greeting without requesting a change (omit lecture/slides/subject).
6. Match existing subject IDs from the provided catalog whenever possible (economics, political_science, math_1, accounting, business_admin_1, law, or custom subjects).
7. Reply in warm, clear, concise Egyptian Arabic inside "replyAr".

Return ONLY a valid JSON object matching:
{
  "replyAr": "string",
  "actionType": "create_lecture" | "add_slides" | "update_slide" | "delete_lecture" | "create_subject" | "chat_only",
  "subjectId": "optional string",
  "targetLectureId": "optional string",
  "lecture": { "id": "...", "subjectId": "...", "lectureNumber": 2, "title": "...", "titleAr": "...", "partInfo": "...", "description": "...", "slides": [] },
  "slides": [],
  "subject": { "id": "...", "nameAr": "...", "nameEn": "...", "code": "...", "description": "..." }
}`;

    try {
      await acquireAiSlot();
      let responseText = '';
      try {
        const result = await withExponentialBackoff(
          async () =>
            ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: `Current Catalog:\n${safeCatalogSummary}\n\n${
                safeHistory ? `Recent Conversation:\n${safeHistory}\n\n` : ''
              }Owner Command / Lecture Content:\n${message}`,
              config: {
                systemInstruction,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                responseMimeType: 'application/json',
              },
            }),
          2
        );
        responseText = (result.text ?? '').trim();
      } finally {
        releaseAiSlot();
      }

      if (!responseText) {
        res.status(502).json({ error: 'لم يتمكن المساعد من توليد رد صالح. حاول مرة أخرى.' });
        return;
      }

      const cleanedJson = responseText
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim();
      const parsed = JSON.parse(cleanedJson);
      if (!parsed || typeof parsed !== 'object' || typeof parsed.replyAr !== 'string') {
        res.status(502).json({ error: 'لم يتمكن المساعد من تنسيق الرد بشكل صحيح. حاول مرة أخرى.' });
        return;
      }
      res.status(200).json(parsed);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      const msg = err instanceof Error ? err.message : String(err);

      if (msg === 'QUEUE_OVERLOADED') {
        res.status(503).json({
          error: 'الخدمة مزدحمة حالياً. حاول مرة أخرى بعد ثوانٍ.',
          code: 'SERVER_BUSY',
        });
        return;
      }

      log('ERROR', 'Admin assistant API failed', { status, error: msg });

      if (status === 429) {
        res.status(429).json({
          error: 'وصلت خدمة الذكاء الاصطناعي للحد المجاني المؤقت الآن. يمكنك الانتظار دقيقة أو الإضافة يدوياً بالأزرار مجاناً.',
          code: 'UPSTREAM_QUOTA',
        });
        return;
      }

      res.status(502).json({
        error: 'تعذّر تنفيذ الأمر الذكي حالياً. تأكد من الاتصال وحاول مرة أخرى، أو استخدم زر الإضافة اليدوية.',
        code: 'UPSTREAM_ERROR',
      });
    }
  });

  // Unknown /api/* endpoints return JSON 404 (never HTML)
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found', code: 'NOT_FOUND' });
  });

  // -------------------------------------------------------------------------
  // Frontend Serving & SPA Fallback Routing (Zero Server 404s!)
  // -------------------------------------------------------------------------
  if (!IS_PROD) {
    // Self-unregister any stale dev-sw.js previously cached in user browsers so /admin & proxy redirects never stall
    app.get('/dev-sw.js', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.send(
        "self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>{e.waitUntil(self.registration.unregister().then(()=>self.clients.matchAll({type:'window'})).then(cs=>cs.forEach(c=>c.navigate(c.url))));});"
      );
    });

    // Development: mount Vite as middleware inside Express on port 3000
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production: serve prebuilt static files from dist/ with smart caching
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');

    // Also serve dist/ under /ABDO-APP when built with base '/ABDO-APP/' for GitHub Pages compatibility
    app.use(
      '/ABDO-APP/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
        fallthrough: false,
      })
    );
    app.use(
      '/ABDO-APP',
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('sw.js') ||
            filePath.endsWith('registerSW.js') ||
            filePath.endsWith('manifest.webmanifest') ||
            filePath.endsWith('index.html')
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
        },
      })
    );

    // Hashed assets get 1-year immutable cache (huge bandwidth & CPU savings at 3,000+ users)
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
        fallthrough: false,
      })
    );

    // Support relative ./assets/... requests when landing directly on nested SPA routes (e.g. /subject/law)
    app.get(/^\/[^/]+\/assets\/(.+)$/, (req: Request, res: Response, next: NextFunction) => {
      const assetRel = req.params[0];
      if (!assetRel || assetRel.includes('..')) {
        next();
        return;
      }
      const assetPath = path.join(distDir, 'assets', assetRel);
      if (fs.existsSync(assetPath)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.sendFile(assetPath);
        return;
      }
      next();
    });

    // Other public static files (icons, manifest, service worker)
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          if (
            filePath.endsWith('sw.js') ||
            filePath.endsWith('registerSW.js') ||
            filePath.endsWith('manifest.webmanifest') ||
            filePath.endsWith('index.html')
          ) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
        },
      })
    );

    // SPA Fallback: every non-API GET route returns index.html (React handles valid routes & friendly 404 page)
    app.get('*', (_req: Request, res: Response) => {
      if (!fs.existsSync(indexHtmlPath)) {
        res.status(503).send('Application build not found. Please run npm run build.');
        return;
      }
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(indexHtmlPath);
    });
  }

  // Global Express Error Middleware
  app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
    log('ERROR', 'Unhandled Express error', {
      path: req.originalUrl,
      message: err.message,
    });
    if (req.originalUrl.startsWith('/api')) {
      res.status(500).json({ error: 'حدث خطأ غير متوقع في السيرفر.' });
      return;
    }
    res
      .status(500)
      .type('html')
      .send(
        '<!doctype html><html lang="ar" dir="rtl"><body style="font-family:sans-serif;text-align:center;padding:48px"><h1>حدث خطأ مؤقت</h1><p>من فضلك أعد تحميل الصفحة بعد لحظات.</p><button onclick="location.reload()">تحديث الصفحة</button></body></html>'
      );
  });

  return httpServer;
}

// ---------------------------------------------------------------------------
// 8. Start Server & Graceful Shutdown
// ---------------------------------------------------------------------------
const server = await createApp();
server.listen(PORT, '0.0.0.0', () => {
  log('INFO', `University Study Hub server listening`, {
    port: PORT,
    env: NODE_ENV,
  });
});

// Tune HTTP keep-alive timeouts for Google Cloud Run load balancer
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

function shutdown(signal: string) {
  log('INFO', `Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    log('INFO', 'HTTP server closed cleanly.');
    process.exit(0);
  });
  setTimeout(() => {
    log('WARNING', 'Forced shutdown after timeout.');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  log('ERROR', 'Unhandled Promise Rejection', {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
});

process.on('uncaughtException', (err) => {
  log('ERROR', 'Uncaught Exception', { message: err.message });
});
