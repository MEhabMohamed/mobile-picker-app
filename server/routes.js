const { Router } = require('express');
const { recommendationRouter } = require('./app/recommendation/routes');

const routes = Router();
routes.get('/health', (_req, res) => res.json({ status: 'ok', service: 'mobile-picker-app', timestamp: new Date().toISOString() }));
routes.use('/', recommendationRouter);

module.exports = { routes };

