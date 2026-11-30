require('dotenv').config();
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { cacheProvider } = require('./cache/init.js');

function parseOrigins(raw) {
  if (!raw) return ['http://localhost:8080', 'http://localhost:3000'];
  return raw.split(',').map((o) => o.trim()).filter(Boolean);
}

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '8080', 10),
  cors: { origins: parseOrigins(process.env.CORS_ORIGINS) },
  gemini: {
    apiKey: (process.env.GEMINI_API_KEY || '').trim(),
    model: (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim(),
    cacheTtlSeconds: parseInt(process.env.GEMINI_CACHE_TTL_SECONDS || '1800', 10) || 1800,
  },
};

const LOG_FILE = path.join(__dirname, '../../app.log');
function writeLog(level, category, message, stack = '') {
  const safeMsg = String(message || '').slice(0, 500);
  const safeStack = String(stack || '').slice(0, 1000);
  const line = `[${new Date().toISOString()}] [${level}] [${category}] ${safeMsg}${safeStack ? `\nStack: ${safeStack}` : ''}\n`;
  fs.appendFile(LOG_FILE, line, () => {});
}

function securityHeaders(_req, res, next) {
  res.removeHeader('X-Powered-By');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}

function correlationId(req, res, next) {
  const id = String(req.headers['x-correlation-id'] || crypto.randomUUID());
  res.setHeader('X-Correlation-Id', id);
  next();
}

function createRateLimiter({ windowMs = 60_000, max = 60, message = 'Too many requests.', prefix = 'mobilepicker:rl' } = {}) {
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  return async (req, res, next) => {
    const key = `${prefix}:${req.ip || 'unknown'}`;
    try {
      const count = await cacheProvider.incr(key);
      if (count === 1) await cacheProvider.expire(key, windowSec);
      if (count > max) return res.status(429).json({ error: message });
    } catch (err) {
      console.warn('[rate-limit] Redis unavailable, failing open:', err.message);
    }
    next();
  };
}

function errorHandler(err, req, res, _next) {
  writeLog('ERROR', 'HTTP_MIDDLEWARE', err.message, err.stack);
  res.status(err.statusCode || 500).json({ error: err.statusCode && err.statusCode < 500 ? err.message : 'Internal server error' });
}

module.exports = { env, writeLog, securityHeaders, correlationId, createRateLimiter, errorHandler };

