const crypto = require('crypto');
const { GoogleGenAI } = require('@google/genai');
const { cacheProvider } = require('../../lib/cache/init');
const { writeLog } = require('../../lib/core');

// Fastest active Gemini Flash models first for low-latency page loads
const DEFAULT_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
];

const CACHE_TTL_SECONDS = Math.max(
  60,
  parseInt(process.env.GEMINI_CACHE_TTL_SECONDS || '1800', 10) || 1800
);

// Fast L1 in-memory TTL cache so repeat queries / GPS re-sorts are instant even without Redis
const memoryCache = new Map();
const MAX_MEMORY_CACHE_ENTRIES = 100;

function getFromMemoryCache(key) {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value;
}

function setInMemoryCache(key, value) {
  if (memoryCache.size >= MAX_MEMORY_CACHE_ENTRIES) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) memoryCache.delete(oldestKey);
  }
  memoryCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_SECONDS * 1000 });
}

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
  return `mobilepicker:gemini:phones:v2:${hash}`;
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

function sanitizeStore(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const nameEn = String(raw.nameEn || '').trim();
  const nameAr = String(raw.nameAr || nameEn).trim();
  const lat = Number(raw.lat);
  const lon = Number(raw.lon);
  if (!nameEn || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  return {
    nameEn,
    nameAr,
    brand: String(raw.brand || 'All').trim(),
    lat,
    lon,
    regionEn: String(raw.regionEn || 'Cairo').trim(),
    regionAr: String(raw.regionAr || 'القاهرة').trim(),
    addressEn: String(raw.addressEn || '').trim(),
    addressAr: String(raw.addressAr || raw.addressEn || '').trim(),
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

  return `Egyptian smartphone market analyst. Recommend 4 real BRAND-NEW smartphones in Egypt + 8 real Egyptian retail store branches (across Cairo, Giza, Alexandria, Dakahlia, Gharbia) that sell them.

Preferences:
- Max Budget: ${preferences.budget} EGP (brand-new only, >= 5000 EGP)
- Use Case: ${effectiveUseCase}
- Preferred Color: ${effectiveColor}
- Priority: ${preferences.priority === 'battery' ? 'Battery' : 'Performance'}
- Ecosystem: ${preferences.ecosystem === 'sharing' ? 'Open/Sharing' : 'Security/Updates'}
- Excluded Brands (DO NOT include): ${excluded.length > 0 ? excluded.join(', ') : 'None'}
- Boycott Mode: ${preferences.boycottMode ? 'ON (exclude Apple & Tradeline)' : 'OFF'}

Return STRICT JSON only, concise values, ordered best match first:
{
  "phones": [
    {
      "id": "slug",
      "brand": "Brand",
      "modelEn": "Model Name",
      "modelAr": "الاسم بالعربي",
      "basePriceEgp": 18500,
      "useCases": ["gaming"],
      "colors": ["black"],
      "priority": "performance",
      "security": "sharing",
      "specsEn": {"screen":"","cpu":"","camera":"","battery":"","storage":""},
      "specsAr": {"screen":"","cpu":"","camera":"","battery":"","storage":""},
      "matchReasonsEn": ["short reason 1", "short reason 2"],
      "matchReasonsAr": ["سبب مختصر بالمصري 1", "سبب مختصر بالمصري 2"]
    }
  ],
  "stores": [
    {
      "nameEn": "Raya Shop - New Cairo",
      "nameAr": "راية شوب - التجمع الخامس",
      "brand": "All",
      "lat": 30.0275,
      "lon": 31.3995,
      "regionEn": "Cairo",
      "regionAr": "القاهرة",
      "addressEn": "Downtown Mall, New Cairo",
      "addressAr": "داون تاون مول، التجمع الخامس"
    }
  ]
}
Use regionEn values from: Cairo, Giza, Alexandria, Dakahlia, Gharbia.`;
}

async function generateWithFallback(ai, prompt) {
  const models = getModelsToTry();
  const useSearchGrounding = String(process.env.GEMINI_USE_SEARCH_GROUNDING || '').toLowerCase() === 'true';
  let lastError = null;

  for (const model of models) {
    if (useSearchGrounding) {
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
          const parsed = extractJsonObject(text);
          return { parsed, model, grounded: true };
        }
      } catch (err) {
        writeLog('WARN', 'GEMINI_GROUNDED', `Grounded call failed on ${model}: ${err.message}`);
        lastError = err;
      }
    }

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.2,
          maxOutputTokens: 4096,
        },
      });
      const text = response.text;
      if (text && text.trim()) {
        const parsed = extractJsonObject(text);
        return { parsed, model, grounded: false };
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

  // L1 in-memory cache check (<1ms)
  const memCached = getFromMemoryCache(cacheKey);
  if (memCached) {
    return { ...memCached, cache: 'MEM_HIT' };
  }

  // L2 Redis cache check (fails open immediately if offline)
  try {
    const cached = await cacheProvider.get(cacheKey);
    if (cached) {
      const parsedCache = JSON.parse(cached);
      if (Array.isArray(parsedCache.phones) && parsedCache.phones.length > 0) {
        setInMemoryCache(cacheKey, parsedCache);
        return { ...parsedCache, cache: 'REDIS_HIT' };
      }
    }
  } catch {
    // Redis unavailable — proceed to live Gemini call
  }

  const ai = new GoogleGenAI({ apiKey });
  const prompt = buildPrompt(preferences);
  const { parsed, model, grounded } = await generateWithFallback(ai, prompt);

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

  const rawStores = Array.isArray(parsed.stores) ? parsed.stores : [];
  const stores = rawStores
    .map(sanitizeStore)
    .filter(Boolean)
    .filter((s) => !preferences.boycottMode || (!s.nameEn.toLowerCase().includes('tradeline') && s.brand.toLowerCase() !== 'apple'));

  const result = {
    phones,
    stores,
    model,
    grounded,
    fetchedAt: new Date().toISOString(),
  };

  setInMemoryCache(cacheKey, result);
  cacheProvider.set(cacheKey, JSON.stringify(result), CACHE_TTL_SECONDS).catch(() => {});
  return { ...result, cache: 'MISS' };
}

module.exports = { fetchPhonesFromGemini };
