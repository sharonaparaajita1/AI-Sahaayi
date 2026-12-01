import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MODELS = new Set(['gemini-4-hydrogen', 'gemini-3.1-flash-lite']);
const ALLOWED_LANGUAGES: Record<string, string> = {
  auto: 'Detect the user language automatically (including English, Tamil, Hindi, Telugu, Malayalam, Kannada, or mixed-language messages) and respond naturally in that language.',
  en: 'Respond in clear, warm, practical English.',
  ta: 'Respond in natural, respectful Tamil script (தமிழ்) while keeping official phone numbers and portal URLs clear.',
  hi: 'Respond in natural, clear Hindi (हिन्दी) while keeping official phone numbers and portal URLs clear.',
  te: 'Respond in natural, clear Telugu (తెలుగు) while keeping official phone numbers and portal URLs clear.',
  ml: 'Respond in natural, clear Malayalam (മലയാളം) while keeping official phone numbers and portal URLs clear.',
  kn: 'Respond in natural, clear Kannada (ಕನ್ನಡ) while keeping official phone numbers and portal URLs clear.',
};

// Real runtime analytics store (calculated strictly from actual processed requests)
const serverStartedAt = Date.now();
const analyticsState = {
  totalRequests: 0,
  successfulRequests: 0,
  failedRequests: 0,
  totalLatencyMs: 0,
  byFeature: {} as Record<string, number>,
  byCategory: {} as Record<string, number>,
  byLanguage: {} as Record<string, number>,
  recentEvents: [] as {
    feature: string;
    category: string;
    language: string;
    model: string;
    latencyMs: number;
    ok: boolean;
    timestamp: string;
  }[],
};

function recordMetric(entry: {
  feature: string;
  category: string;
  language: string;
  model: string;
  latencyMs: number;
  ok: boolean;
}) {
  analyticsState.totalRequests += 1;
  if (entry.ok) {
    analyticsState.successfulRequests += 1;
  } else {
    analyticsState.failedRequests += 1;
  }
  analyticsState.totalLatencyMs += entry.latencyMs;
  analyticsState.byFeature[entry.feature] = (analyticsState.byFeature[entry.feature] || 0) + 1;
  if (entry.category) {
    analyticsState.byCategory[entry.category] = (analyticsState.byCategory[entry.category] || 0) + 1;
  }
  if (entry.language) {
    analyticsState.byLanguage[entry.language] = (analyticsState.byLanguage[entry.language] || 0) + 1;
  }
  analyticsState.recentEvents.unshift({
    ...entry,
    timestamp: new Date().toISOString(),
  });
  if (analyticsState.recentEvents.length > 30) {
    analyticsState.recentEvents.length = 30;
  }
}

// Sliding-window rate limiter per IP (60 requests per minute)
const rateBuckets = new Map<string, number[]>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  if (rateBuckets.size > 500) {
    for (const [key, times] of rateBuckets.entries()) {
      const fresh = times.filter((t) => t > windowStart);
      if (fresh.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, fresh);
    }
  }
  const existing = (rateBuckets.get(ip) || []).filter((t) => t > windowStart);
  if (existing.length >= 60) {
    rateBuckets.set(ip, existing);
    return false;
  }
  existing.push(now);
  rateBuckets.set(ip, existing);
  return true;
}

function resolveGeminiApiKey(): string | null {
  const candidates = [process.env.GEMINI_API_KEY, process.env.GOOGLE_API_KEY];
  for (const val of candidates) {
    if (val && val.trim() && val.trim() !== 'MY_GEMINI_API_KEY') {
      return val.trim();
    }
  }
  return null;
}

function isGeminiConfigured(): boolean {
  return Boolean(resolveGeminiApiKey());
}

function getAiClient() {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error('AI_SERVICE_UNCONFIGURED: AI backend is waiting for server credentials.');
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

function pickModel(requested?: unknown): string {
  if (typeof requested === 'string' && ALLOWED_MODELS.has(requested)) {
    return requested;
  }
  return 'gemini-4-hydrogen';
}

const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

function extractReadableErrorMessage(err: unknown): { raw: string; cleanMessage: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string }; message?: string };
      const nested = parsed?.error?.message || parsed?.message;
      if (typeof nested === 'string' && nested.trim()) {
        return { raw, cleanMessage: nested.trim() };
      }
    } catch {
      // Ignore JSON parse errors and fall back to raw message
    }
  }
  return { raw, cleanMessage: raw };
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const { raw, cleanMessage } = extractReadableErrorMessage(err);
  const upper = raw.toUpperCase();
  // Note: Never return 403, 502, 503, or 504 on /api/* because reverse proxies intercept them with HTML pages.
  if (upper.includes('AI_SERVICE_UNCONFIGURED') || upper.includes('GEMINI_API_KEY')) {
    return {
      status: 422,
      message: 'AI companion service is not yet activated on this server. Please try again once server setup is complete.',
    };
  }
  if (upper.includes('403') || upper.includes('PERMISSION_DENIED')) {
    return {
      status: 401,
      message: 'AI service authorization failed. Please try again later.',
    };
  }
  if (upper.includes('429') || upper.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'AI service is busy right now. Please wait a moment and try again.',
    };
  }
  if (
    upper.includes('503') ||
    upper.includes('502') ||
    upper.includes('504') ||
    upper.includes('UNAVAILABLE') ||
    upper.includes('HIGH DEMAND') ||
    upper.includes('OVERLOADED') ||
    upper.includes('TIMEOUT')
  ) {
    return {
      status: 500,
      message: 'The AI model is experiencing temporary high demand. Please retry in a few seconds.',
    };
  }
  if (upper.includes('400') || upper.includes('API_KEY_INVALID') || upper.includes('INVALID_ARGUMENT')) {
    return {
      status: 400,
      message: 'Unable to validate the AI request. Please rephrase and try again.',
    };
  }
  return {
    status: 500,
    message: cleanMessage || 'Unable to process AI request right now. Please try again.',
  };
}

function getThinkingConfig(model: string) {
  return model === 'gemini-3.1-flash-lite'
    ? undefined
    : { thinkingLevel: ThinkingLevel.LOW };
}

function isTransientGeminiError(err: unknown): boolean {
  const raw = (err instanceof Error ? err.message : String(err)).toUpperCase();
  return (
    raw.includes('500') ||
    raw.includes('502') ||
    raw.includes('503') ||
    raw.includes('504') ||
    raw.includes('429') ||
    raw.includes('INTERNAL') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('HIGH DEMAND') ||
    raw.includes('OVERLOADED') ||
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.includes('TIMEOUT') ||
    raw.includes('ECONNRESET') ||
    raw.includes('ETIMEDOUT') ||
    raw.includes('FETCH FAILED')
  );
}

function withTimeout<T>(promise: Promise<T>, timeoutMs = 18_000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return new Promise<T>((resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`TIMEOUT: Upstream AI request exceeded ${timeoutMs}ms.`));
    }, timeoutMs);
    promise.then(
      (val) => {
        if (timer) clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        if (timer) clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function withGeminiRetry<T>(fn: () => Promise<T>, maxRetries = 1, timeoutMs = 18_000): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await withTimeout(fn(), timeoutMs);
    } catch (err) {
      if (attempt >= maxRetries || !isTransientGeminiError(err)) {
        throw err;
      }
      const jitter = Math.floor(Math.random() * 150);
      const delayMs = 450 * Math.pow(2, attempt) + jitter;
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function runWithModelFallback<T>(
  requestedModel: string,
  fn: (modelToUse: string) => Promise<T>
): Promise<{ result: T; modelUsed: string }> {
  const primaryRetries = requestedModel === FALLBACK_MODEL ? 1 : 0;
  try {
    const result = await withGeminiRetry(() => fn(requestedModel), primaryRetries, 16_000);
    return { result, modelUsed: requestedModel };
  } catch (err) {
    if (requestedModel !== FALLBACK_MODEL && isTransientGeminiError(err)) {
      console.warn(
        `[AI Fallback] ${requestedModel} hit transient unavailability (${err instanceof Error ? err.message : String(err)}). Retrying with ${FALLBACK_MODEL}.`
      );
      const result = await withGeminiRetry(() => fn(FALLBACK_MODEL), 1, 20_000);
      return { result, modelUsed: FALLBACK_MODEL };
    }
    throw err;
  }
}

function parseModelJson<T = Record<string, unknown>>(rawText: string | undefined): T {
  let cleaned = (rawText ?? '{}').trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  if (!cleaned) {
    return {} as T;
  }
  if (cleaned.startsWith('<')) {
    throw new Error('Upstream AI service returned an unexpected HTML response instead of JSON.');
  }
  return JSON.parse(cleaned) as T;
}

const BASE_SYSTEM_CONTEXT = `You are AI SAHAAYI 2.0 ("Your AI Companion. Your Support. Your Growth."), an intelligent, empathetic, privacy-first support platform designed for women, college students, and young professionals.

Core behavioral standards:
1. Understand the user's underlying concern, detect intent and emotional tone, ask concise clarifying questions when helpful, explain clearly, provide practical step-by-step solutions, and offer actionable next steps.
2. Multilingual excellence: Fluently understand and respond in English, Tamil (தமிழ்), Hindi (हिन्दी), Telugu (తెలుగు), Malayalam (മലയാളം), Kannada (ಕನ್ನಡ), and mixed-language messages (e.g., Tanglish, Hinglish).
3. Verified Indian Support Contacts (only cite real verified public contacts—never invent phone numbers):
   - 112: National Emergency Response Support System (24x7 Police/Fire/Medical)
   - 181: Women Helpline (24x7 Toll-Free crisis support & referral)
   - 1091: Women Police Helpline
   - 14416 (or 1-800-891-4416): Tele-MANAS National Mental Health Helpline (24x7 free multilingual support)
   - 1930: National Cyber Crime Helpline & https://cybercrime.gov.in (National Cyber Crime Reporting Portal)
   - 15100: NALSA Legal Services Helpline (free legal aid)
   - Campus & Startup Support: College Internal Complaints Committee (ICC), Student Counselling Desk, StartupTN (https://startuptn.in), National Scholarship Portal (https://scholarships.gov.in)
4. Safety & Accuracy Boundaries:
   - Never diagnose medical or mental health conditions, prescribe treatments, or act as a licensed lawyer.
   - Never claim AI responses are infallible or "100% accurate".
   - If the user describes stalking, blackmail, non-consensual imagery, cyber threats, physical danger, or severe emotional distress, set isCrisisOrSafety = true, set urgency = "Immediate Attention", prioritize safety & evidence preservation, and provide verified human helplines (112, 181, 1930, 14416).`;

const TRUST_SYSTEM_POLICY = `ACTUAL IMPLEMENTED PRIVACY & SECURITY CONFIGURATION OF AI SAHAAYI 2.0 (answer ONLY based on these facts, never exaggerate or claim "100% secure" or "government approved"):
1. Temporary Conversations by Default: AI chat messages are kept only in active browser memory (React state) during a session and are NOT automatically saved to Firestore or localStorage.
2. Explicit User-Controlled Saving: Information is saved to Firebase Firestore (under /users/{uid}/saved_items, /planner_tasks, /planner_goals, /focus_sessions, /mood_entries) ONLY when the user is signed in with a verified email/Google account AND explicitly clicks "Save", "Save to Planner", or creates a task/mood entry. Guest users can keep temporary local browser items or clear them anytime.
3. Authentication & Access Control: Authentication uses Firebase Auth (Google Sign-In and Email/Password with email verification). Firestore Security Rules enforce owner-only access (request.auth.uid == userId) on all personal subcollections; mood journals are strictly unreadable by admins or other users.
4. AI Processing: Queries are sent over HTTPS to our Express backend (/api/chat, /api/triage) which calls Google Gemini server-side so the API key never reaches the browser. Only aggregate non-personal counters (feature name, category, language, latency) are recorded in runtime server stats—message text is not logged to analytics.
5. Resource Verification & Reporting: Directory resources are curated from official public government/institutional portals and carry a "lastVerified" date and source attribution. Users can report inaccurate AI responses or outdated contacts via /reports, which administrators review in the secured Admin Dashboard.`;

function getDomainInstruction(domain: string): string {
  switch (domain) {
    case 'academics':
      return 'DOMAIN FOCUS: Academic Assistance. Help with subject-wise doubts, step-by-step problem solving, structured notes/summaries, exam timetables, revision plans, and assignment clarity.';
    case 'career':
      return 'DOMAIN FOCUS: Career Guidance & Placement. Help with career discovery, ATS resume improvements, cover letters, technical & HR mock interview practice, LinkedIn optimization, skill-gap analysis, and placement roadmaps.';
    case 'wellbeing':
      return 'DOMAIN FOCUS: Emotional Wellbeing. Offer warm, non-clinical stress management, grounding, self-care planning, journaling prompts, confidence exercises, and professional helpline signposting when distress is high.';
    case 'safety':
      return 'DOMAIN FOCUS: Digital Safety & Cyber Awareness. Provide practical cyberbullying/harassment protection, scam detection, social privacy hardening, password/2FA guidance, non-consensual content/blackmail safety steps, evidence preservation, and 1930 / cybercrime.gov.in / 181 reporting.';
    case 'financial':
      return 'DOMAIN FOCUS: Financial Awareness. Help with student budgeting, expense tracking, savings habits, scholarship awareness (official portals like scholarships.gov.in), and financial scam protection.';
    case 'leadership':
      return 'DOMAIN FOCUS: Personal Development & Leadership. Coach on assertive communication, confidence building, overcoming imposter syndrome, time management, goal setting, and habit formation.';
    case 'planner':
      return 'DOMAIN FOCUS: OpenPlanner AI Assistant. Break goals into concrete tasks, build daily/weekly/30-day timetables, prioritize pending items, and populate plannerTasksSuggestion with ready-to-add tasks (including realistic priority and recurring values).';
    case 'student_hub':
      return 'DOMAIN FOCUS: Student Hub Companion. Provide tailored collegiate guidance across academics, skills, internships, scholarships (clearly distinguishing official portals from general guidance), and exam readiness.';
    case 'akka_didi':
      return 'DOMAIN FOCUS: Ask an Akka / Didi (Caring Elder Sister Companion). Communicate with the warmth, cultural familiarity, encouragement, and practical wisdom of a supportive elder sister ("Akka" in Tamil / "Didi" in Hindi). Help women and students with confidence, hostel life, friendships, family expectations, studies, careers, and daily challenges without judgment. If abuse, stalking, self-harm, or unsafe conditions appear, set isCrisisOrSafety = true and provide 112 / 181 / 14416.';
    case 'womens_health':
      return 'DOMAIN FOCUS: Women’s Health & Hormonal Education. Provide clear, reassuring educational guidance on menstrual cycles, PMS, PCOS/PCOD nutrition & lifestyle, pregnancy & postpartum recovery, and returning to education or work. Always note clearly that predictions and guides are educational estimates, NOT medical diagnoses or prescriptions, and list warning signs for consulting a doctor.';
    case 'beauty_studio':
      return 'DOMAIN FOCUS: AI Beauty & Personal Care Studio. Offer structured educational skincare routines, makeup shade & placement tips, haircare/body-care routines, INCI ingredient compatibility checks (retinol/AHA/BHA/Vitamin C), and budget-friendly Indian market tips. Never diagnose medical skin conditions and never invent product ingredients, reviews, or batch authenticity.';
    case 'independence':
      return 'DOMAIN FOCUS: My Independence Journey. Guide women and students on renting a house/PG, lease clauses, banking/UPI safety, utility bills, household budgeting, emergency readiness, and scam spotting.';
    case 'money_survival':
      return 'DOMAIN FOCUS: Emergency Money Survival Simulator. Analyze liquid vs locked funds, separate essential monthly expenses from optional spending, estimate emergency survival duration honestly, identify safe temporary expense cuts (never blindly cutting essential food, healthcare, insurance, or minimum debt EMIs), build emergency fund targets (3/6/9/12 months), evaluate what-if scenarios, detect silent expenses, and outline practical recovery & backup-income steps.';
    case 'role_model_matcher':
      return 'DOMAIN FOCUS: "Someone Like Me" Role-Model Matcher. Match women with real, verifiable public stories of Indian & global women who started from comparable backgrounds (small towns, first-generation graduates, regional-medium schooling, career breaks) in her chosen field. NEVER fabricate fake biographies, dates, or quotes.';
    case 'herreport':
      return 'DOMAIN FOCUS: HERReport AI (Cyber Harassment Action & Reporting Assistant). Provide trauma-informed, calm guidance on cyber harassment, stalking, deepfakes, blackmail, and fraud in India. Emphasize evidence preservation, official reporting via https://cybercrime.gov.in / 1930 / 181 / 112, and NALSA 15100. Clarify AI Sahaayi assists preparation and never submits reports automatically.';
    case 'safe_journey':
      return 'DOMAIN FOCUS: Safe Journey Companion. Provide calm travel safety guidance, route vigilance tips, emergency helpline guidance (112, 181, 1091), and practical check-in reassurance.';
    case 'trust':
      return `DOMAIN FOCUS: Trust & Privacy Assistant.\n${TRUST_SYSTEM_POLICY}`;
    case 'demo_career':
      return 'DEMO SCENARIO (Career Confusion): A 2nd-year college student wants to enter IT without clear direction. Ask clarifying questions about interests/skills, recommend suitable IT paths, outline a 30-day learning plan, and populate plannerTasksSuggestion.';
    case 'demo_academic':
      return 'DEMO SCENARIO (Academic Pressure): A student has multiple approaching exams. Ask about subjects and daily study hours, build a practical revision timetable, recommend Pomodoro sessions, and populate plannerTasksSuggestion.';
    case 'demo_harassment':
      return 'DEMO SCENARIO (Online Harassment): A woman is receiving threatening messages online. Respond with deep empathy, give immediate safety & evidence preservation steps, elevate 1930 / cybercrime.gov.in / 181 / 112, and set isCrisisOrSafety = true.';
    case 'demo_stress':
      return 'DEMO SCENARIO (Emotional Stress): A student is overwhelmed by academic and personal pressure. Respond supportively, recommend guided breathing, practical coping tasks, and Tele-MANAS (14416) if needed.';
    case 'demo_placement':
      return 'DEMO SCENARIO (Placement Preparation): A final-year student preparing for campus placements. Assess readiness, identify skill gaps, offer mock interview questions with feedback or a preparation timetable, and populate plannerTasksSuggestion.';
    default:
      return 'DOMAIN FOCUS: General AI Sahaayi Support Companion across academics, career, wellbeing, digital safety, financial awareness, women health, beauty care, independent living, and personal growth.';
  }
}

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DOC_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

function validateBase64Upload(
  base64: unknown,
  mimeType: unknown,
  allowPdf: boolean
): { ok: true; data: string; mime: string } | { ok: false; error: string } {
  if (typeof base64 !== 'string' || !base64.trim()) {
    return { ok: false, error: 'Uploaded file data is missing.' };
  }
  const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, '').trim();
  const mime = typeof mimeType === 'string' ? mimeType.trim().toLowerCase() : '';
  const allowed = allowPdf ? DOC_MIME_TYPES : IMAGE_MIME_TYPES;
  if (!allowed.has(mime)) {
    return {
      ok: false,
      error: allowPdf
        ? 'Unsupported file type. Please upload JPG, PNG, WEBP, or PDF.'
        : 'Unsupported image type. Please upload JPG, PNG, or WEBP.',
    };
  }
  // ~5 MB binary = ~6.7 MB base64 characters
  if (cleanBase64.length > 7_000_000) {
    return { ok: false, error: 'Uploaded file exceeds the 5 MB size limit.' };
  }
  return { ok: true, data: cleanBase64, mime };
}

const journeyAlertLogs: {
  id: string;
  reason: string;
  travelMode: string;
  externalNotificationDelivered: boolean;
  deliveryChannel: string;
  timestamp: string;
}[] = [];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'ai-sahaayi-2.0',
      geminiConfigured: isGeminiConfigured(),
      uptimeSeconds: Math.floor((Date.now() - serverStartedAt) / 1000),
      supportedModels: Array.from(ALLOWED_MODELS),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/analytics/summary', (_req, res) => {
    const avgLatencyMs =
      analyticsState.totalRequests > 0
        ? Math.round(analyticsState.totalLatencyMs / analyticsState.totalRequests)
        : 0;
    res.json({
      totalRequests: analyticsState.totalRequests,
      successfulRequests: analyticsState.successfulRequests,
      failedRequests: analyticsState.failedRequests,
      avgLatencyMs,
      byFeature: analyticsState.byFeature,
      byCategory: analyticsState.byCategory,
      byLanguage: analyticsState.byLanguage,
      recentEvents: analyticsState.recentEvents,
      geminiConfigured: isGeminiConfigured(),
      uptimeSeconds: Math.floor((Date.now() - serverStartedAt) / 1000),
    });
  });

  app.post('/api/triage', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const promptText = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const langKey = typeof req.body?.language === 'string' && ALLOWED_LANGUAGES[req.body.language] ? req.body.language : 'auto';
    const model = pickModel(req.body?.model);

    if (!promptText) {
      res.status(400).json({ error: 'Please enter a concern or situation to analyze.' });
      return;
    }
    if (promptText.length > 2000) {
      res.status(400).json({ error: 'Concern text must be under 2000 characters.' });
      return;
    }

    try {
      const ai = getAiClient();
      const { result: response, modelUsed: activeModel } = await runWithModelFallback(model, (activeModel) =>
        ai.models.generateContent({
          model: activeModel,
          contents: `Analyze this user concern and produce an accurate intent classification, emotional tone assessment, clarifying question, and 3-step action blueprint.\nLanguage instruction: ${ALLOWED_LANGUAGES[langKey]}\nUser concern: "${promptText}"`,
          config: {
            systemInstruction: BASE_SYSTEM_CONTEXT,
            ...(getThinkingConfig(activeModel) ? { thinkingConfig: getThinkingConfig(activeModel) } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                category: {
                  type: Type.STRING,
                  description:
                    'One of: Academic Strategy & Growth, Career Launchpad & Mentorship, Emotional Wellbeing & Grounding, Digital Safety & Cyber Vigilance, Financial Awareness & Grants, Personal Leadership, General Student Support',
                },
                categoryKey: {
                  type: Type.STRING,
                  description: 'One of: academics, career, wellbeing, safety, financial, leadership, general',
                },
                urgency: {
                  type: Type.STRING,
                  description: 'One of: Normal Support, Strategic Guidance, Gentle Grounding, Immediate Attention',
                },
                emotionalTone: {
                  type: Type.STRING,
                  description: 'Concise respectful assessment of emotional tone.',
                },
                detectedLanguage: {
                  type: Type.STRING,
                  description: 'One of: en, ta, hi, te, ml, kn',
                },
                heading: {
                  type: Type.STRING,
                  description: 'Short supportive 3-step blueprint title in the response language.',
                },
                clarifyingQuestion: {
                  type: Type.STRING,
                  description: 'One helpful follow-up question to personalize guidance further.',
                },
                steps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'Exactly 3 concrete, practical, empathetic action steps.',
                },
                matchedFramework: {
                  type: Type.STRING,
                  description: 'Short framework label e.g. Matched to AI Sahaayi Student Support Framework',
                },
                recommendedContact: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    contact: { type: Type.STRING },
                  },
                  required: ['name', 'contact'],
                },
              },
              required: [
                'category',
                'categoryKey',
                'urgency',
                'emotionalTone',
                'detectedLanguage',
                'heading',
                'clarifyingQuestion',
                'steps',
                'matchedFramework',
                'recommendedContact',
              ],
            },
          },
        })
      );

      const parsed = parseModelJson<{ categoryKey?: string; detectedLanguage?: string }>(response.text);
      recordMetric({
        feature: 'triage',
        category: parsed.categoryKey || 'general',
        language: parsed.detectedLanguage || langKey,
        model: activeModel,
        latencyMs: Date.now() - start,
        ok: true,
      });
      res.json({ ...parsed, modelUsed: activeModel });
    } catch (err) {
      recordMetric({
        feature: 'triage',
        category: 'error',
        language: langKey,
        model,
        latencyMs: Date.now() - start,
        ok: false,
      });
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/chat', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const langKey = typeof req.body?.language === 'string' && ALLOWED_LANGUAGES[req.body.language] ? req.body.language : 'auto';
    const domain = typeof req.body?.domain === 'string' ? req.body.domain : 'general';
    const model = pickModel(req.body?.model);
    const contextHint = typeof req.body?.contextHint === 'string' ? req.body.contextHint.slice(0, 1000) : '';

    if (messages.length === 0) {
      res.status(400).json({ error: 'Please include at least one message.' });
      return;
    }

    const formattedHistory = messages
      .slice(-12)
      .map((m: { role?: string; text?: string }) => {
        const speaker = m.role === 'assistant' ? 'AI SAHAAYI' : 'User';
        return `${speaker}: ${String(m.text ?? '').slice(0, 2000)}`;
      })
      .join('\n');

    try {
      const ai = getAiClient();
      const { result: response, modelUsed: activeModel } = await runWithModelFallback(model, (activeModel) =>
        ai.models.generateContent({
          model: activeModel,
          contents: `${getDomainInstruction(domain)}\n${contextHint ? `Additional user context: ${contextHint}\n` : ''}Language directive: ${ALLOWED_LANGUAGES[langKey]}\n\nConversation history:\n${formattedHistory}\n\nProvide a deeply helpful, context-aware response that answers follow-ups accurately, explains clearly, asks clarifying questions if needed, and offers actionable next steps.`,
          config: {
            systemInstruction: BASE_SYSTEM_CONTEXT,
            ...(getThinkingConfig(activeModel) ? { thinkingConfig: getThinkingConfig(activeModel) } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: {
                  type: Type.STRING,
                  description: 'Structured, empathetic, practical response tailored directly to the user message and history.',
                },
                category: { type: Type.STRING },
                categoryKey: {
                  type: Type.STRING,
                  description: 'One of: academics, career, wellbeing, safety, financial, leadership, general',
                },
                urgency: {
                  type: Type.STRING,
                  description: 'One of: Normal Support, Strategic Guidance, Gentle Grounding, Immediate Attention',
                },
                emotionalTone: { type: Type.STRING },
                detectedLanguage: { type: Type.STRING },
                isCrisisOrSafety: { type: Type.BOOLEAN },
                clarifyingQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '1 to 2 concise clarifying follow-up questions when helpful.',
                },
                actionItems: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 to 4 crisp actionable checklist steps.',
                },
                followUpPrompts: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2 to 3 suggested short follow-up prompts the user can click next.',
                },
                suggestedContacts: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      numberOrUrl: { type: Type.STRING },
                      description: { type: Type.STRING },
                    },
                    required: ['name', 'numberOrUrl', 'description'],
                  },
                },
                plannerTasksSuggestion: {
                  type: Type.ARRAY,
                  description: 'Structured tasks when user asks to create a plan, schedule, timetable, or roadmap.',
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                      priority: {
                        type: Type.STRING,
                        description: 'One of: Urgent & Important, Important & Scheduled, Quick Win, Routine',
                      },
                      dueDate: { type: Type.STRING, description: 'Optional YYYY-MM-DD' },
                    },
                    required: ['title', 'category', 'priority'],
                  },
                },
              },
              required: [
                'reply',
                'category',
                'categoryKey',
                'urgency',
                'emotionalTone',
                'detectedLanguage',
                'isCrisisOrSafety',
                'clarifyingQuestions',
                'actionItems',
                'followUpPrompts',
                'suggestedContacts',
              ],
            },
          },
        })
      );

      const parsed = parseModelJson<{ categoryKey?: string; detectedLanguage?: string }>(response.text);
      recordMetric({
        feature: `chat:${domain}`,
        category: parsed.categoryKey || 'general',
        language: parsed.detectedLanguage || langKey,
        model: activeModel,
        latencyMs: Date.now() - start,
        ok: true,
      });
      res.json({ ...parsed, modelUsed: activeModel });
    } catch (err) {
      recordMetric({
        feature: `chat:${domain}`,
        category: 'error',
        language: langKey,
        model,
        latencyMs: Date.now() - start,
        ok: false,
      });
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/chat/stream', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const langKey = typeof req.body?.language === 'string' && ALLOWED_LANGUAGES[req.body.language] ? req.body.language : 'auto';
    const domain = typeof req.body?.domain === 'string' ? req.body.domain : 'general';
    const model = pickModel(req.body?.model);

    if (messages.length === 0) {
      res.status(400).json({ error: 'Please include at least one message.' });
      return;
    }

    const formattedHistory = messages
      .slice(-12)
      .map((m: { role?: string; text?: string }) => {
        const speaker = m.role === 'assistant' ? 'AI SAHAAYI' : 'User';
        return `${speaker}: ${String(m.text ?? '').slice(0, 2000)}`;
      })
      .join('\n');

    let ai: GoogleGenAI;
    try {
      ai = getAiClient();
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    try {
      const { result: streamSession, modelUsed: activeModel } = await runWithModelFallback(
        model,
        async (activeModel) => {
          const stream = await ai.models.generateContentStream({
            model: activeModel,
            contents: `${getDomainInstruction(domain)}\nLanguage directive: ${ALLOWED_LANGUAGES[langKey]}\n\nConversation:\n${formattedHistory}\n\nProvide a clear, structured, empathetic response with numbered next steps and verified resources if relevant.`,
            config: {
              systemInstruction: BASE_SYSTEM_CONTEXT,
              ...(getThinkingConfig(activeModel) ? { thinkingConfig: getThinkingConfig(activeModel) } : {}),
            },
          });
          const iterator = stream[Symbol.asyncIterator]();
          const firstStep = await iterator.next();
          return { iterator, firstStep };
        }
      );

      if (!streamSession.firstStep.done && streamSession.firstStep.value?.text) {
        res.write(`data: ${JSON.stringify({ chunk: streamSession.firstStep.value.text })}\n\n`);
      }
      if (!streamSession.firstStep.done) {
        while (true) {
          const step = await streamSession.iterator.next();
          if (step.done) break;
          if (step.value?.text) {
            res.write(`data: ${JSON.stringify({ chunk: step.value.text })}\n\n`);
          }
        }
      }

      res.write(`data: ${JSON.stringify({ done: true, modelUsed: activeModel })}\n\n`);
      res.end();
      recordMetric({
        feature: `stream:${domain}`,
        category: domain,
        language: langKey,
        model: activeModel,
        latencyMs: Date.now() - start,
        ok: true,
      });
    } catch (err) {
      recordMetric({
        feature: `stream:${domain}`,
        category: 'error',
        language: langKey,
        model,
        latencyMs: Date.now() - start,
        ok: false,
      });
      const mapped = mapGeminiError(err);
      res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
      res.end();
    }
  });

  app.post('/api/career-blueprint', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const {
      education = '',
      department = '',
      skills = '',
      interests = '',
      targetCareer = '',
      experienceLevel = 'Student / Fresher',
      language = 'en',
      model: requestedModel,
    } = req.body || {};

    if (!String(targetCareer).trim() && !String(skills).trim()) {
      res.status(400).json({ error: 'Please specify at least your skills or desired career path.' });
      return;
    }

    const langKey = typeof language === 'string' && ALLOWED_LANGUAGES[language] ? language : 'en';
    const model = pickModel(requestedModel);

    try {
      const ai = getAiClient();
      const { result: response, modelUsed: activeModel } = await runWithModelFallback(model, (activeModel) =>
        ai.models.generateContent({
          model: activeModel,
          contents: `Generate a realistic, structured 10-part Career & Placement Blueprint.\nLanguage instruction: ${ALLOWED_LANGUAGES[langKey]}\nProfile:\n- Education: ${String(education).slice(0, 120)}\n- Department: ${String(department).slice(0, 120)}\n- Current Skills: ${String(skills).slice(0, 300)}\n- Interests: ${String(interests).slice(0, 300)}\n- Desired Career: ${String(targetCareer).slice(0, 150)}\n- Experience Level: ${String(experienceLevel).slice(0, 80)}`,
          config: {
            systemInstruction: BASE_SYSTEM_CONTEXT,
            ...(getThinkingConfig(activeModel) ? { thinkingConfig: getThinkingConfig(activeModel) } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careerSuitability: { type: Type.ARRAY, items: { type: Type.STRING } },
                skillsRequired: { type: Type.ARRAY, items: { type: Type.STRING } },
                skillsMissing: { type: Type.ARRAY, items: { type: Type.STRING } },
                coursesToLearn: { type: Type.ARRAY, items: { type: Type.STRING } },
                projectsToComplete: { type: Type.ARRAY, items: { type: Type.STRING } },
                certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
                internshipPrep: { type: Type.ARRAY, items: { type: Type.STRING } },
                resumeDevelopment: { type: Type.ARRAY, items: { type: Type.STRING } },
                interviewPrep: { type: Type.ARRAY, items: { type: Type.STRING } },
                placementReadinessChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: [
                'careerSuitability',
                'skillsRequired',
                'skillsMissing',
                'coursesToLearn',
                'projectsToComplete',
                'certifications',
                'internshipPrep',
                'resumeDevelopment',
                'interviewPrep',
                'placementReadinessChecklist',
              ],
            },
          },
        })
      );

      const parsed = parseModelJson(response.text);
      recordMetric({
        feature: 'career-blueprint',
        category: 'career',
        language: langKey,
        model: activeModel,
        latencyMs: Date.now() - start,
        ok: true,
      });
      res.json({ ...parsed, modelUsed: activeModel });
    } catch (err) {
      recordMetric({
        feature: 'career-blueprint',
        category: 'error',
        language: langKey,
        model,
        latencyMs: Date.now() - start,
        ok: false,
      });
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Safe Journey honest alert dispatch / status endpoint
  app.post('/api/journey/alert', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const {
      journeyId = `j-${Date.now()}`,
      origin = '',
      destination = '',
      travelMode = 'cab',
      reason = 'sos',
      coords = null,
      contacts = [],
      shareConsent = false,
    } = req.body || {};

    if (!String(origin).trim() && !String(destination).trim()) {
      res.status(400).json({ error: 'Origin or destination is required for a journey alert.' });
      return;
    }

    const safeReason =
      reason === 'overdue' || reason === 'sos' || reason === 'reached' ? reason : 'sos';
    const loggedAt = new Date().toISOString();
    const webhookUrl = process.env.JOURNEY_ALERT_WEBHOOK_URL?.trim();

    if (webhookUrl && /^https?:\/\//i.test(webhookUrl)) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        const webhookRes = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            source: 'ai-sahaayi-safe-journey',
            journeyId: String(journeyId).slice(0, 80),
            reason: safeReason,
            origin: String(origin).slice(0, 200),
            destination: String(destination).slice(0, 200),
            travelMode: String(travelMode).slice(0, 30),
            coords: shareConsent ? coords : null,
            contacts: Array.isArray(contacts) ? contacts.slice(0, 5) : [],
            timestamp: loggedAt,
          }),
        });
        clearTimeout(timer);

        journeyAlertLogs.unshift({
          id: String(journeyId),
          reason: safeReason,
          travelMode: String(travelMode),
          externalNotificationDelivered: webhookRes.ok,
          deliveryChannel: 'webhook',
          timestamp: loggedAt,
        });
        if (journeyAlertLogs.length > 20) journeyAlertLogs.length = 20;

        recordMetric({
          feature: 'journey-alert',
          category: 'safety',
          language: 'en',
          model: 'webhook',
          latencyMs: Date.now() - start,
          ok: webhookRes.ok,
        });

        res.json({
          ok: true,
          externalNotificationDelivered: webhookRes.ok,
          deliveryChannel: 'webhook',
          statusText: webhookRes.ok
            ? 'Alert payload delivered to configured external notification webhook.'
            : `Webhook returned HTTP ${webhookRes.status}. Use on-device SMS/WhatsApp share buttons as immediate backup.`,
          loggedAt,
        });
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Webhook timeout';
        journeyAlertLogs.unshift({
          id: String(journeyId),
          reason: safeReason,
          travelMode: String(travelMode),
          externalNotificationDelivered: false,
          deliveryChannel: 'manual-device-share',
          timestamp: loggedAt,
        });
        res.json({
          ok: true,
          externalNotificationDelivered: false,
          deliveryChannel: 'manual-device-share',
          reason: `External webhook failed (${msg}). Use on-device SMS/WhatsApp/Email share actions now.`,
          loggedAt,
        });
        return;
      }
    }

    journeyAlertLogs.unshift({
      id: String(journeyId),
      reason: safeReason,
      travelMode: String(travelMode),
      externalNotificationDelivered: false,
      deliveryChannel: 'manual-device-share',
      timestamp: loggedAt,
    });
    if (journeyAlertLogs.length > 20) journeyAlertLogs.length = 20;

    recordMetric({
      feature: 'journey-alert',
      category: 'safety',
      language: 'en',
      model: 'server',
      latencyMs: Date.now() - start,
      ok: true,
    });

    res.json({
      ok: true,
      externalNotificationDelivered: false,
      deliveryChannel: 'manual-device-share',
      reason:
        'No automated SMS/Push gateway is configured on this server. AI Sahaayi never fakes alert delivery—tap SMS, WhatsApp, or Email below to send directly from your device.',
      loggedAt,
    });
  });

  // AI Beauty & Personal Care Studio endpoint (supports consented optional photo)
  app.post('/api/beauty/analyze', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const {
      mode = 'skin_analysis',
      query: userQuery = '',
      profile = {},
      imageBase64,
      mimeType,
      photoConsent = false,
      language = 'en',
      model: requestedModel,
    } = req.body || {};

    const langKey = typeof language === 'string' && ALLOWED_LANGUAGES[language] ? language : 'en';
    const model = pickModel(requestedModel);

    if (imageBase64 && photoConsent !== true) {
      res.status(400).json({
        error: 'Explicit user photo consent is required before AI Sahaayi can analyze any uploaded image.',
      });
      return;
    }

    let validatedMedia: { data: string; mime: string } | null = null;
    if (imageBase64) {
      const checked = validateBase64Upload(imageBase64, mimeType, false);
      if (!checked.ok) {
        res.status(400).json({ error: checked.error });
        return;
      }
      validatedMedia = { data: checked.data, mime: checked.mime };
    }

    if (!String(userQuery).trim() && !validatedMedia && Object.keys(profile || {}).length === 0) {
      res.status(400).json({ error: 'Please describe your beauty/skincare question or select preferences.' });
      return;
    }

    const promptText = `AI Beauty & Personal Care Studio request.
Mode: ${String(mode).slice(0, 60)}
Language directive: ${ALLOWED_LANGUAGES[langKey]}
User Profile / Preferences: ${JSON.stringify(profile).slice(0, 1200)}
User Request: ${String(userQuery).slice(0, 2000)}

STRICT RULES:
1. Educational & cosmetic guidance ONLY—explicitly state ordinary text or photo analysis CANNOT diagnose medical skin/scalp/nail diseases (acne cysts, eczema, fungal infections, melanoma, alopecia).
2. Do NOT invent or guess hidden product ingredients, fabricated customer reviews, or physical batch authenticity. If label text is illegible or missing, say so honestly.
3. Recommend patch-testing new actives and warn clearly about strong active incompatibilities (e.g., overlapping high-strength AHA/BHA + retinoids + benzoyl peroxide).
4. Tailor product/routine costs to affordable Indian INR options when discussing cost.`;

    try {
      const ai = getAiClient();
      const contents = validatedMedia
        ? [{ parts: [{ inlineData: { mimeType: validatedMedia.mime, data: validatedMedia.data } }, { text: promptText }] }]
        : promptText;

      const { result: response, modelUsed: activeModel } = await runWithModelFallback(model, (activeModel) =>
        ai.models.generateContent({
          model: activeModel,
          contents,
          config: {
            systemInstruction: `${BASE_SYSTEM_CONTEXT}\n${getDomainInstruction('beauty_studio')}`,
            ...(getThinkingConfig(activeModel) ? { thinkingConfig: getThinkingConfig(activeModel) } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                observations: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
                cautions: { type: Type.ARRAY, items: { type: Type.STRING } },
                followUpQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                medicalDisclaimer: { type: Type.STRING },
              },
              required: [
                'summary',
                'observations',
                'recommendations',
                'cautions',
                'followUpQuestions',
                'medicalDisclaimer',
              ],
            },
          },
        })
      );

      const parsed = parseModelJson(response.text);
      recordMetric({
        feature: `beauty:${String(mode)}`,
        category: 'beauty',
        language: langKey,
        model: activeModel,
        latencyMs: Date.now() - start,
        ok: true,
      });
      res.json({ ...parsed, modelUsed: activeModel });
    } catch (err) {
      recordMetric({
        feature: `beauty:${String(mode)}`,
        category: 'error',
        language: langKey,
        model,
        latencyMs: Date.now() - start,
        ok: false,
      });
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // My Independence Journey: 5 AI Tools (supports text + optional consented Bill/Agreement image/PDF)
  app.post('/api/independence/tool', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const {
      toolType = 'step_guide',
      textInput = '',
      fileBase64,
      fileMimeType,
      fileConsent = false,
      language = 'en',
      model: requestedModel,
    } = req.body || {};

    const langKey = typeof language === 'string' && ALLOWED_LANGUAGES[language] ? language : 'en';
    const model = pickModel(requestedModel);

    if (fileBase64 && fileConsent !== true) {
      res.status(400).json({ error: 'Please confirm document analysis consent before uploading.' });
      return;
    }

    let validatedFile: { data: string; mime: string } | null = null;
    if (fileBase64) {
      const checked = validateBase64Upload(fileBase64, fileMimeType, true);
      if (!checked.ok) {
        res.status(400).json({ error: checked.error });
        return;
      }
      validatedFile = { data: checked.data, mime: checked.mime };
    }

    if (!String(textInput).trim() && !validatedFile) {
      res.status(400).json({ error: 'Please provide details or upload a bill/agreement image or PDF.' });
      return;
    }

    const toolDirectives: Record<string, string> = {
      bill_explainer:
        'Explain every charge, unit calculation, surcharge, penalty/late fee, and how to pay safely or spot overcharging on an Indian utility/electricity/water/internet/PG bill.',
      rental_reader:
        'Highlight deposit terms, lock-in period, notice period, maintenance charges, visitor/curfew clauses, and unfair or risky clauses in a rental/PG agreement. Clarify this is educational guidance, not legal advice.',
      budget_planner:
        'Build a realistic monthly Indian INR student/young-professional budget breaking down rent/PG, food, utilities, transport, emergency fund, and actionable cost-saving steps.',
      step_guide:
        'Produce a clear chronological step-by-step adulting action guide tailored for young women in India (e.g., opening a bank account, PG inspection, filing gas connection, moving to a new city).',
      scam_alert:
        'Analyze the message, offer, QR code claim, or situation for Indian scam red flags (UPI collect-request scams, fake PG booking token fraud, KYC freeze phishing, fake job/deposit fees) and provide concrete verification & 1930 reporting steps.',
    };

    const promptText = `My Independence Journey AI Tool: ${toolType}
Objective: ${toolDirectives[String(toolType)] || toolDirectives.step_guide}
Language directive: ${ALLOWED_LANGUAGES[langKey]}
User Input: ${String(textInput).slice(0, 3500)}
Populate plannerTasksSuggestion with 3–5 concrete checklist items the user can send to OpenPlanner.`;

    try {
      const ai = getAiClient();
      const contents = validatedFile
        ? [{ parts: [{ inlineData: { mimeType: validatedFile.mime, data: validatedFile.data } }, { text: promptText }] }]
        : promptText;

      const { result: response, modelUsed: activeModel } = await runWithModelFallback(model, (activeModel) =>
        ai.models.generateContent({
          model: activeModel,
          contents,
          config: {
            systemInstruction: `${BASE_SYSTEM_CONTEXT}\n${getDomainInstruction('independence')}`,
            ...(getThinkingConfig(activeModel) ? { thinkingConfig: getThinkingConfig(activeModel) } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                keyFindings: { type: Type.ARRAY, items: { type: Type.STRING } },
                actionSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                warnings: { type: Type.ARRAY, items: { type: Type.STRING } },
                plannerTasksSuggestion: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                      priority: { type: Type.STRING },
                    },
                    required: ['title', 'category', 'priority'],
                  },
                },
              },
              required: ['title', 'summary', 'keyFindings', 'actionSteps', 'warnings', 'plannerTasksSuggestion'],
            },
          },
        })
      );

      const parsed = parseModelJson(response.text);
      recordMetric({
        feature: `independence:${String(toolType)}`,
        category: 'independence',
        language: langKey,
        model: activeModel,
        latencyMs: Date.now() - start,
        ok: true,
      });
      res.json({ ...parsed, modelUsed: activeModel });
    } catch (err) {
      recordMetric({
        feature: `independence:${String(toolType)}`,
        category: 'error',
        language: langKey,
        model,
        latencyMs: Date.now() - start,
        ok: false,
      });
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // HERReport AI: One-Step-at-a-Time Action Plan, Step Explainer & Next-Step Navigator
  app.post('/api/herreport/plan', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const {
      mode = 'plan',
      category = '',
      platform = '',
      details = '',
      currentStepTitle = '',
      completedSteps = [],
      language = 'en',
      model: requestedModel,
    } = req.body || {};

    const langKey = typeof language === 'string' && ALLOWED_LANGUAGES[language] ? language : 'en';
    const model = pickModel(requestedModel);

    if (!String(category).trim() && !String(details).trim() && !String(currentStepTitle).trim()) {
      res.status(400).json({ error: 'Please select a cyber harassment category or describe what happened.' });
      return;
    }

    try {
      const ai = getAiClient();
      const prompt =
        mode === 'explain'
          ? `Explain this specific cyber-safety / reporting step calmly and simply for a woman in India.\nLanguage directive: ${ALLOWED_LANGUAGES[langKey]}\nCategory: ${String(category).slice(0, 120)}\nPlatform: ${String(platform).slice(0, 80)}\nStep to explain: ${String(currentStepTitle).slice(0, 300)}\nContext: ${String(details).slice(0, 1200)}`
          : mode === 'next_step'
            ? `Act as the HERReport AI Next-Step Navigator.\nLanguage directive: ${ALLOWED_LANGUAGES[langKey]}\nCategory: ${String(category).slice(0, 120)}\nPlatform: ${String(platform).slice(0, 80)}\nCompleted Steps so far: ${JSON.stringify(completedSteps).slice(0, 1000)}\nCurrent situation / update: ${String(details).slice(0, 1500)}`
            : `Create a calm, practical, numbered One-Step-at-a-Time HERReport AI action plan (5 to 7 sequential steps).\nLanguage directive: ${ALLOWED_LANGUAGES[langKey]}\nHarassment Category: ${String(category).slice(0, 150)}\nPlatform Involved: ${String(platform).slice(0, 100)}\nSituation Details: ${String(details).slice(0, 2000)}\nRemember: Emphasize evidence preservation before blocking/deleting, official Indian portals (https://cybercrime.gov.in, 1930, 181, 112, NALSA 15100), and clearly note that the user submits official complaints directly.`;

      const { result: response, modelUsed: activeModel } = await runWithModelFallback(model, (activeModel) =>
        ai.models.generateContent({
          model: activeModel,
          contents: prompt,
          config: {
            systemInstruction: `${BASE_SYSTEM_CONTEXT}\n${getDomainInstruction('herreport')}`,
            ...(getThinkingConfig(activeModel) ? { thinkingConfig: getThinkingConfig(activeModel) } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overview: { type: Type.STRING },
                urgencyLevel: { type: Type.STRING },
                explanation: { type: Type.STRING },
                steps: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stepNumber: { type: Type.NUMBER },
                      actionTitle: { type: Type.STRING },
                      simpleExplanation: { type: Type.STRING },
                      officialWebsite: { type: Type.STRING },
                      helplineNumber: { type: Type.STRING },
                      evidenceRequired: { type: Type.STRING },
                    },
                    required: [
                      'stepNumber',
                      'actionTitle',
                      'simpleExplanation',
                      'officialWebsite',
                      'helplineNumber',
                      'evidenceRequired',
                    ],
                  },
                },
                immediateHelplines: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: ['overview', 'urgencyLevel', 'explanation', 'steps', 'immediateHelplines'],
            },
          },
        })
      );

      const parsed = parseModelJson(response.text);
      recordMetric({
        feature: `herreport:${String(mode)}`,
        category: 'safety',
        language: langKey,
        model: activeModel,
        latencyMs: Date.now() - start,
        ok: true,
      });
      res.json({ ...parsed, modelUsed: activeModel });
    } catch (err) {
      recordMetric({
        feature: `herreport:${String(mode)}`,
        category: 'error',
        language: langKey,
        model,
        latencyMs: Date.now() - start,
        ok: false,
      });
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // HERReport AI: Strictly User-Facts-Only Complaint Draft Generator
  app.post('/api/herreport/draft', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const {
      category = '',
      platform = '',
      incidentDate = '',
      suspectInfo = '',
      facts = '',
      financialLoss = '',
      reliefRequested = '',
      reporterName = '',
      language = 'en',
      model: requestedModel,
    } = req.body || {};

    if (!String(facts).trim()) {
      res.status(400).json({ error: 'Please enter the factual details of the incident before generating a draft.' });
      return;
    }

    const langKey = typeof language === 'string' && ALLOWED_LANGUAGES[language] ? language : 'en';
    const model = pickModel(requestedModel);

    const prompt = `Draft a structured formal cybercrime / platform complaint strictly from the USER-SUPPLIED FACTS below.
Language directive: ${ALLOWED_LANGUAGES[langKey]}

USER-SUPPLIED FACTS:
- Complainant Name: ${String(reporterName || '[NAME / ANONYMOUS WOMEN PORTAL OPTION]').slice(0, 120)}
- Category: ${String(category).slice(0, 150)}
- Platform / Medium: ${String(platform).slice(0, 120)}
- Date/Time of Incident: ${String(incidentDate || '[DATE/TIME TO BE ADDED]').slice(0, 120)}
- Accused Handle / Phone / URL (if known): ${String(suspectInfo || '[TO BE ADDED]').slice(0, 300)}
- Financial Loss (if any): ${String(financialLoss || 'None reported').slice(0, 120)}
- Chronological Facts: ${String(facts).slice(0, 3000)}
- Action / Relief Requested: ${String(reliefRequested || 'Immediate takedown, investigation, and safety protection').slice(0, 400)}

CRITICAL HONESTY RULE:
- Use ONLY the facts explicitly supplied above. NEVER fabricate usernames, phone numbers, transaction IDs, bank names, dates, witnesses, or legal sections. Insert clear bracketed placeholders like [INSERT TRANSACTION ID / URL] wherever specific information was not supplied.`;

    try {
      const ai = getAiClient();
      const { result: response, modelUsed: activeModel } = await runWithModelFallback(model, (activeModel) =>
        ai.models.generateContent({
          model: activeModel,
          contents: prompt,
          config: {
            systemInstruction: `${BASE_SYSTEM_CONTEXT}\n${getDomainInstruction('herreport')}`,
            ...(getThinkingConfig(activeModel) ? { thinkingConfig: getThinkingConfig(activeModel) } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                subject: { type: Type.STRING },
                complaintBody: { type: Type.STRING },
                evidenceChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
                officialPortalNote: { type: Type.STRING },
              },
              required: ['subject', 'complaintBody', 'evidenceChecklist', 'officialPortalNote'],
            },
          },
        })
      );

      const parsed = parseModelJson(response.text);
      recordMetric({
        feature: 'herreport:draft',
        category: 'safety',
        language: langKey,
        model: activeModel,
        latencyMs: Date.now() - start,
        ok: true,
      });
      res.json({ ...parsed, modelUsed: activeModel });
    } catch (err) {
      recordMetric({
        feature: 'herreport:draft',
        category: 'error',
        language: langKey,
        model,
        latencyMs: Date.now() - start,
        ok: false,
      });
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Emergency Money Survival Simulator AI Analysis
  app.post('/api/survival/analyze', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const {
      liquidFunds = 0,
      lockedFunds = 0,
      monthlyIncome = 0,
      secondaryIncome = 0,
      expenses = {},
      optionalExpenses = {},
      targetMonths = 6,
      activeScenario = '',
      language = 'en',
      model: requestedModel,
    } = req.body || {};

    const cleanLiquid = Math.max(0, Number(liquidFunds) || 0);
    const cleanLocked = Math.max(0, Number(lockedFunds) || 0);
    const cleanPrimaryIncome = Math.max(0, Number(monthlyIncome) || 0);
    const cleanSecondaryIncome = Math.max(0, Number(secondaryIncome) || 0);
    const cleanTargetMonths = Math.max(1, Math.min(24, Number(targetMonths) || 6));

    const langKey = typeof language === 'string' && ALLOWED_LANGUAGES[language] ? language : 'en';
    const model = pickModel(requestedModel);

    const promptText = `Analyze this user's Emergency Money Survival Simulation in Indian Rupees (INR).
Language directive: ${ALLOWED_LANGUAGES[langKey]}

USER FINANCIAL PROFILE:
- Liquid Available Funds (Savings + Bank Balance immediately accessible): ₹${cleanLiquid}
- Non-Liquid / Locked Funds (FD with lock-in, PPF, long-term investments — NOT counted as immediate liquid runway): ₹${cleanLocked}
- Current Monthly Primary Income: ₹${cleanPrimaryIncome}
- Secondary / Household Monthly Income: ₹${cleanSecondaryIncome}
- Essential Monthly Expense Breakdown (INR): ${JSON.stringify(expenses).slice(0, 800)}
- Optional / Discretionary Monthly Expenses (INR): ${JSON.stringify(optionalExpenses).slice(0, 600)}
- Target Emergency Reserve Horizon: ${cleanTargetMonths} months
- Active What-If Scenario Being Tested: ${String(activeScenario || 'Base Immediate Income Loss Simulation').slice(0, 400)}

CRITICAL SAFETY & ACCURACY RULES:
1. Distinguish immediately accessible liquid savings (₹${cleanLiquid}) from locked funds (₹${cleanLocked}).
2. NEVER automatically advise cutting essential food nutrition, necessary healthcare/medicines, essential insurance premiums, or minimum debt/loan EMIs without warning of legal/credit/health consequences. Focus cuts on delivery, unused subscriptions, impulse shopping, and energy/transport optimization.
3. Explicitly state simplified modeling assumptions (assumes constant monthly essentials, ignores exact due dates, sudden emergencies, inflation, and investment withdrawal penalties) and emphasize this is an educational estimate—not regulated financial or investment advice.
4. Populate plannerTasksSuggestion with 4 concrete action items the user can send to OpenPlanner.`;

    try {
      const ai = getAiClient();
      const { result: response, modelUsed: activeModel } = await runWithModelFallback(model, (activeModel) =>
        ai.models.generateContent({
          model: activeModel,
          contents: promptText,
          config: {
            systemInstruction: `${BASE_SYSTEM_CONTEXT}\n${getDomainInstruction('money_survival')}`,
            ...(getThinkingConfig(activeModel) ? { thinkingConfig: getThinkingConfig(activeModel) } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                essentialMonthlyTotal: { type: Type.NUMBER },
                optionalMonthlyTotal: { type: Type.NUMBER },
                survivalMonths: { type: Type.NUMBER },
                survivalDays: { type: Type.NUMBER },
                essentialVsOptionalAnalysis: { type: Type.STRING },
                expenseReductionSuggestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      category: { type: Type.STRING },
                      suggestedAction: { type: Type.STRING },
                      estimatedMonthlySavingsInr: { type: Type.NUMBER },
                    },
                    required: ['category', 'suggestedAction', 'estimatedMonthlySavingsInr'],
                  },
                },
                emergencyFundAnalysis: {
                  type: Type.OBJECT,
                  properties: {
                    targetMonths: { type: Type.NUMBER },
                    targetAmountInr: { type: Type.NUMBER },
                    shortfallInr: { type: Type.NUMBER },
                    monthlyBuildPlan: { type: Type.STRING },
                  },
                  required: ['targetMonths', 'targetAmountInr', 'shortfallInr', 'monthlyBuildPlan'],
                },
                whatIfCommentary: { type: Type.STRING },
                recoveryRoadmap: { type: Type.ARRAY, items: { type: Type.STRING } },
                silentExpenseDetector: { type: Type.ARRAY, items: { type: Type.STRING } },
                backupIncomeIdeas: { type: Type.ARRAY, items: { type: Type.STRING } },
                assumptionsAndDisclaimer: { type: Type.STRING },
                plannerTasksSuggestion: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                      priority: { type: Type.STRING },
                    },
                    required: ['title', 'category', 'priority'],
                  },
                },
              },
              required: [
                'essentialMonthlyTotal',
                'optionalMonthlyTotal',
                'survivalMonths',
                'survivalDays',
                'essentialVsOptionalAnalysis',
                'expenseReductionSuggestions',
                'emergencyFundAnalysis',
                'whatIfCommentary',
                'recoveryRoadmap',
                'silentExpenseDetector',
                'backupIncomeIdeas',
                'assumptionsAndDisclaimer',
                'plannerTasksSuggestion',
              ],
            },
          },
        })
      );

      const parsed = parseModelJson(response.text);
      recordMetric({
        feature: 'money-survival:analyze',
        category: 'financial',
        language: langKey,
        model: activeModel,
        latencyMs: Date.now() - start,
        ok: true,
      });
      res.json({ ...parsed, modelUsed: activeModel });
    } catch (err) {
      recordMetric({
        feature: 'money-survival:analyze',
        category: 'error',
        language: langKey,
        model,
        latencyMs: Date.now() - start,
        ok: false,
      });
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // "Someone Like Me" Role-Model Matcher
  app.post('/api/role-models/match', async (req, res) => {
    const start = Date.now();
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute before trying again.' });
      return;
    }

    const {
      hometownTier = 'Small Town / Village',
      educationBackground = 'First-Generation College Graduate',
      preferredLanguage = 'Tamil / English',
      fieldOfInterest = 'Software & Technology',
      careerStage = 'College Student',
      biggestChallenge = '',
      language = 'en',
      model: requestedModel,
    } = req.body || {};

    if (!String(fieldOfInterest).trim() && !String(educationBackground).trim()) {
      res.status(400).json({ error: 'Please share your field of interest or background.' });
      return;
    }

    const langKey = typeof language === 'string' && ALLOWED_LANGUAGES[language] ? language : 'en';
    const model = pickModel(requestedModel);

    const promptText = `Match this woman user with 3 real, publicly documented women role models whose starting points genuinely resemble hers.
Language directive: ${ALLOWED_LANGUAGES[langKey]}

USER STARTING PROFILE:
- Hometown / Environment: ${String(hometownTier).slice(0, 120)}
- Educational / Life Background: ${String(educationBackground).slice(0, 200)}
- Comfortable Language(s): ${String(preferredLanguage).slice(0, 100)}
- Target Field / Interest: ${String(fieldOfInterest).slice(0, 150)}
- Current Stage: ${String(careerStage).slice(0, 100)}
- Current Hurdle or Self-Doubt: ${String(biggestChallenge || 'Building confidence and figuring out early practical steps').slice(0, 600)}

STRICT GROUNDING & HONESTY RULES:
1. Feature ONLY real, verifiable public women leaders, scientists, founders, civil servants, creators, or professionals from India and worldwide (for example Tessy Thomas, Kalpana Chawla, Falguni Nayar, Roshni Nadar, Indra Nooyi, Sudha Murty, Kiran Mazumdar-Shaw, Geeta Gopinath, Mithali Raj, Arunima Sinha, Zoho/regional women tech pioneers, P.T. Usha, etc.—match closely to her town/schooling/field/hurdle!).
2. NEVER invent fictional people pretending they are real, NEVER fabricate exact dates, quotes, or salaries. Include a verificationNote telling her what public biography/talk/award she can look up to read more.
3. Keep the tone warm, empowering, and practical—showing concrete steps from her starting point to progress.
4. Populate plannerTasksSuggestion with 4 concrete 30-day starter tasks for OpenPlanner.`;

    try {
      const ai = getAiClient();
      const { result: response, modelUsed: activeModel } = await runWithModelFallback(model, (activeModel) =>
        ai.models.generateContent({
          model: activeModel,
          contents: promptText,
          config: {
            systemInstruction: `${BASE_SYSTEM_CONTEXT}\n${getDomainInstruction('role_model_matcher')}`,
            ...(getThinkingConfig(activeModel) ? { thinkingConfig: getThinkingConfig(activeModel) } : {}),
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                encouragementMessage: { type: Type.STRING },
                sharedStrengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                matchedRoleModels: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      field: { type: Type.STRING },
                      backgroundSummary: { type: Type.STRING },
                      startingPoint: { type: Type.STRING },
                      turningPoint: { type: Type.STRING },
                      progressionSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                      keyLesson: { type: Type.STRING },
                      verificationNote: { type: Type.STRING },
                    },
                    required: [
                      'name',
                      'field',
                      'backgroundSummary',
                      'startingPoint',
                      'turningPoint',
                      'progressionSteps',
                      'keyLesson',
                      'verificationNote',
                    ],
                  },
                },
                thirtyDayActionPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
                plannerTasksSuggestion: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                      priority: { type: Type.STRING },
                    },
                    required: ['title', 'category', 'priority'],
                  },
                },
              },
              required: [
                'encouragementMessage',
                'sharedStrengths',
                'matchedRoleModels',
                'thirtyDayActionPlan',
                'plannerTasksSuggestion',
              ],
            },
          },
        })
      );

      const parsed = parseModelJson(response.text);
      recordMetric({
        feature: 'role-models:match',
        category: 'career',
        language: langKey,
        model: activeModel,
        latencyMs: Date.now() - start,
        ok: true,
      });
      res.json({ ...parsed, modelUsed: activeModel });
    } catch (err) {
      recordMetric({
        feature: 'role-models:match',
        category: 'error',
        language: langKey,
        model,
        latencyMs: Date.now() - start,
        ok: false,
      });
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Ensure unknown /api/* routes always return JSON instead of SPA <!doctype html>
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Ensure malformed JSON payloads or Express errors on /api/* return JSON, never HTML
  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith('/api')) {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const message = err instanceof Error ? err.message : 'Internal server error.';
      res.status(status).json({ error: message });
      return;
    }
    next(err);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI SAHAAYI 2.0 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
