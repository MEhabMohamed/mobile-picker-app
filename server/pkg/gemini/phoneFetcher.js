const crypto = require('crypto');
const { GoogleGenAI } = require('@google/genai');
const { cacheProvider } = require('../../lib/cache/init');
const { writeLog } = require('../../lib/core');

const DEFAULT_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.7-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
];

const CACHE_TTL_SECONDS = Math.max(
  60,
  parseInt(process.env.GEMINI_CACHE_TTL_SECONDS || '1800', 10) || 1800
);

function getModelsToTry() {
  const configured = (process.env.GEMINI_MODEL || '').trim();
  const list = configured ? [configured, ...DEFAULT_MODELS] : [...DEFAULT_MODELS];
  return [...new Set(list.filter(Boolean))];
}

function getApiKey() {
  return (process.env.GEMINI_API_KEY || '').trim();
}

function buildCacheKey(preferences) {
  const normalized = {
    budget: Math.round(Number(preferences.budget) || 0),
    useCase: String(preferences.useCase || '').toLowerCase().trim(),
    customUseCase: String(preferences.customUseCase || '').toLowerCase().trim(),
    color: String(preferences.color || '').toLowerCase().trim(),
    customColor: String(preferences.customColor || '').toLowerCase().trim(),
    priority: String(preferences.priority || '').toLowerCase().trim(),
    ecosystem: String(preferences.ecosystem || '').toLowerCase().trim(),
    dislikedBrands: [...(preferences.dislikedBrands || [])]
      .map((b) => String(b).toLowerCase().trim())
      .filter(Boolean)
      .sort(),
    boycottMode: Boolean(preferences.boycottMode),
  };
  const hash = crypto
    .createHash('sha256')
    .update(JSON.stringify(normalized))
    .digest('hex')
    .slice(0, 24);
  return `mobilepicker:gemini:phones:v1:${hash}`;
}

function extractJsonObject(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) throw new Error('Empty response from Gemini');

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error('Failed to parse JSON response from Gemini');
  }
}

function slugifyId(brand, modelEn, index) {
  const base = `${brand || ''}-${modelEn || ''}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `phone-${index + 1}`;
}

function sanitizePhone(raw, index, preferences) {
  if (!raw || typeof raw !== 'object') return null;

  const brand = String(raw.brand || '').trim();
  const modelEn = String(raw.modelEn || raw.model || '').trim();
  const modelAr = String(raw.modelAr || modelEn).trim();
  const priceNum = Number(String(raw.basePriceEgp ?? raw.priceEgp ?? '').replace(/,/g, ''));

  if (!brand || !modelEn || !Number.isFinite(priceNum) || priceNum < 5000) {
    return null;
  }

  const specsEnRaw = raw.specsEn && typeof raw.specsEn === 'object' ? raw.specsEn : {};
  const specsArRaw = raw.specsAr && typeof raw.specsAr === 'object' ? raw.specsAr : {};

  const specsEn = {
    screen: String(specsEnRaw.screen || 'N/A').trim(),
    cpu: String(specsEnRaw.cpu || 'N/A').trim(),
    camera: String(specsEnRaw.camera || 'N/A').trim(),
    battery: String(specsEnRaw.battery || 'N/A').trim(),
    storage: String(specsEnRaw.storage || 'N/A').trim(),
  };

  const specsAr = {
    screen: String(specsArRaw.screen || specsEn.screen).trim(),
    cpu: String(specsArRaw.cpu || specsEn.cpu).trim(),
    camera: String(specsArRaw.camera || specsEn.camera).trim(),
    battery: String(specsArRaw.battery || specsEn.battery).trim(),
    storage: String(specsArRaw.storage || specsEn.storage).trim(),
  };

  const useCases = Array.isArray(raw.useCases)
    ? raw.useCases.map((u) => String(u).toLowerCase().trim()).filter(Boolean)
    : [];

  const colors = Array.isArray(raw.colors)
    ? raw.colors.map((c) => String(c).toLowerCase().trim()).filter(Boolean)
    : [];

  const priority = raw.priority === 'battery' || raw.priority === 'performance'
    ? raw.priority
    : preferences.priority || 'performance';

  const security = raw.security === 'security' || raw.security === 'sharing'
    ? raw.security
    : preferences.ecosystem || 'security';

  const matchReasonsEn = Array.isArray(raw.matchReasonsEn)
    ? raw.matchReasonsEn.map((r) => String(r).trim()).filter(Boolean)
    : [];

  const matchReasonsAr = Array.isArray(raw.matchReasonsAr)
    ? raw.matchReasonsAr.map((r) => String(r).trim()).filter(Boolean)
    : [];

  return {
    id: String(raw.id || '').trim() || slugifyId(brand, modelEn, index),
    brand,
    modelEn,
    modelAr,
    basePriceEgp: Math.round(priceNum),
    isLivePrice: true,
    useCases,
    colors,
    priority,
    security,
    specsEn,
    specsAr,
    matchReasonsEn,
    matchReasonsAr,
  };
}

function buildPrompt(preferences) {
  const effectiveUseCase =
    preferences.useCase === 'other' && preferences.customUseCase
      ? preferences.customUseCase
      : preferences.useCase || 'personal';

  const effectiveColor =
    preferences.color === 'other' && preferences.customColor
      ? preferences.customColor
      : preferences.color || 'black';

  const excluded = [...(preferences.dislikedBrands || [])];
  if (preferences.boycottMode && !excluded.some((b) => b.toLowerCase() === 'apple')) {
    excluded.push('Apple');
  }

  return `You are an expert smartphone market analyst for Egypt (Mobizil, Raya Shop, B.TECH, Dream 2000, 2B, Amazon Egypt).
Find and recommend 5 real, currently available BRAND-NEW (never used/refurbished) smartphones in the Egyptian market that best match the user's preferences.

User Preferences:
- Maximum Budget: ${preferences.budget} EGP (brand-new official/retail Egypt market price)
- Primary Use Case: ${effectiveUseCase}
- Preferred Color: ${effectiveColor}
- Top Priority: ${preferences.priority === 'battery' ? 'Longer Battery Life' : 'High Processing Speed / Performance'}
- Ecosystem Preference: ${preferences.ecosystem === 'sharing' ? 'Open Ecosystem / Sharing & Customization (expandable storage, fast charging, IR blaster)' : 'Security & Long-term Software Support'}
- Excluded / Disliked Brands (MUST NOT include any of these): ${excluded.length > 0 ? excluded.join(', ') : 'None'}
- Boycott Mode: ${preferences.boycottMode ? 'ON (strictly exclude Apple)' : 'OFF'}

Rules:
1. Return ONLY real smartphones sold brand-new in Egypt with realistic current EGP prices close to or under ${preferences.budget} EGP (at least 5,000 EGP).
2. NEVER include any phone from the excluded brands list.
3. Order the array from the #1 best overall match first, followed by 4 strong alternatives.
4. Provide accurate, real technical specifications in BOTH English (specsEn) and natural Egyptian Arabic (specsAr).
5. Provide 2-4 concise, specific match reasons per phone in BOTH English (matchReasonsEn) and natural Egyptian Arabic (matchReasonsAr).
6. Return STRICTLY valid JSON (no prose outside JSON) matching this exact schema:
{
  "phones": [
    {
      "id": "brand-model-slug",
      "brand": "Samsung",
      "modelEn": "Exact English Model Name",
      "modelAr": "اسم الموديل بالعربي",
      "basePriceEgp": 18500,
      "useCases": ["photography", "gaming", "work", "personal"],
      "colors": ["black", "blue", "white"],
      "priority": "battery or performance",
      "security": "security or sharing",
      "specsEn": {
        "screen": "Size, panel type, refresh rate",
        "cpu": "Exact chipset name",
        "camera": "Rear camera setup",
        "battery": "Capacity mAh and charging wattage",
        "storage": "RAM / Storage options"
      },
      "specsAr": {
        "screen": "تفاصيل الشاشة بالعربي",
        "cpu": "تفاصيل المعالج بالعربي",
        "camera": "تفاصيل الكاميرا بالعربي",
        "battery": "تفاصيل البطارية والشحن بالعربي",
        "storage": "الرام والمساحة بالعربي"
      },
      "matchReasonsEn": [
        "Specific reason 1",
        "Specific reason 2"
      ],
      "matchReasonsAr": [
        "سبب مناسب بالعامية المصرية 1",
        "سبب مناسب بالعامية المصرية 2"
      ]
    }
  ]
}`;
}

async function generateWithFallback(ai, prompt) {
  const models = getModelsToTry();
  let lastError = null;

  for (const model of models) {
    // Attempt 1: Google Search grounding for live Egyptian market prices & latest models
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          temperature: 0.2,
        },
      });
      const text = response.text;
      if (text && text.trim()) {
        return { text, model, grounded: true };
      }
    } catch (err) {
      writeLog('WARN', 'GEMINI_GROUNDED', `Grounded call failed on ${model}: ${err.message}`);
      lastError = err;
    }

    // Attempt 2: Direct structured JSON mode on the same model
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });
      const text = response.text;
      if (text && text.trim()) {
        return { text, model, grounded: false };
      }
    } catch (err) {
      writeLog('WARN', 'GEMINI_JSON', `JSON call failed on ${model}: ${err.message}`);
      lastError = err;
    }
  }

  throw lastError || new Error('All Gemini model attempts failed.');
}

async function fetchPhonesFromGemini(preferences) {
  const apiKey = getApiKey();
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY is not configured in .env');
    err.statusCode = 503;
    throw err;
  }

  const cacheKey = buildCacheKey(preferences);
  try {
    const cached = await cacheProvider.get(cacheKey);
    if (cached) {
      const parsedCache = JSON.parse(cached);
      if (Array.isArray(parsedCache.phones) && parsedCache.phones.length > 0) {
        return { ...parsedCache, cache: 'HIT' };
      }
    }
  } catch {
    // Redis unavailable — proceed to live Gemini call
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildPrompt(preferences);
  const { text, model, grounded } = await generateWithFallback(ai, prompt);

  const parsed = extractJsonObject(text);
  const rawList = Array.isArray(parsed) ? parsed : parsed.phones;
  if (!Array.isArray(rawList) || rawList.length === 0) {
    throw new Error('Gemini returned an empty smartphone list.');
  }

  const excludedSet = new Set(
    (preferences.dislikedBrands || []).map((b) => String(b).toLowerCase().trim()).filter(Boolean)
  );
  if (preferences.boycottMode) excludedSet.add('apple');

  const phones = rawList
    .map((item, idx) => sanitizePhone(item, idx, preferences))
    .filter(Boolean)
    .filter((p) => !excludedSet.has(p.brand.toLowerCase()));

  if (phones.length === 0) {
    throw new Error('No valid smartphones remained after filtering Gemini results.');
  }

  const result = {
    phones,
    model,
    grounded,
    fetchedAt: new Date().toISOString(),
  };

  cacheProvider.set(cacheKey, JSON.stringify(result), CACHE_TTL_SECONDS).catch(() => {});
  return { ...result, cache: 'MISS' };
}

module.exports = { fetchPhonesFromGemini };
