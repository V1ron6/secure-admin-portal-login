require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const createAdminAuth = require('./middleware/adminAuth');
const createVerifier = require('./verify');

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

const adminAuth = createAdminAuth({
  verify: createVerifier({
    teamDomain: required('CF_ACCESS_TEAM_DOMAIN'),
    audience: required('CF_ACCESS_AUD'),
  }),
  allowedEmails: required('ADMIN_EMAILS').split(','),
  devEmail: process.env.NODE_ENV === 'development' ? process.env.DEV_ADMIN_EMAIL : undefined,
});

const app = express();
app.disable('x-powered-by');
app.use(helmet());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const admin = express.Router();
admin.use(adminAuth);
admin.use(rateLimit({ windowMs: 60_000, limit: 60, keyGenerator: (req) => req.admin.email }));
admin.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
admin.get('/stats', (req, res) => res.json({ usersCount: 1420, serverStatus: 'Healthy' }));
app.use('/api/admin', admin);

app.use((req, res) => res.status(404).json({ error: 'Not Found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

const server = app.listen(process.env.PORT || 5000);
process.on('SIGTERM', () => server.close(() => process.exit(0)));
