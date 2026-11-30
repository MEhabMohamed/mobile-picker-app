require('dotenv').config();
const { createApp } = require('./server/app');
const { env, writeLog } = require('./server/lib/core');

const app = createApp();
const server = app.listen(env.port, () => {
  console.log(`Mobile Picker backend running on port ${env.port} (${env.nodeEnv})`);
  writeLog('INFO', 'SERVER_INIT', `Server started on port ${env.port}`);
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
