const express = require('express');
const cors = require('cors');
const path = require('path');
const { env, securityHeaders, correlationId, createRateLimiter, errorHandler } = require('./lib/core');
const { routes } = require('./routes');

function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(securityHeaders);
  app.use(cors({ origin: env.cors.origins, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(correlationId);
  app.use('/api', createRateLimiter({ windowMs: 60_000, max: 100 }), routes);

  const publicDir = path.join(__dirname, '../public');
  app.use(express.static(publicDir));
  app.use((_req, res) => res.status(404).sendFile(path.join(publicDir, 'index.html')));
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };

