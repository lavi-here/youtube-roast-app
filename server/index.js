import express from 'express';
import cors from 'cors';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import authRoutes from './routes/auth.js';
import roastRoutes from './routes/roast.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(session({
  name: 'rotcheck.sid',
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    maxAge: 1000 * 60 * 60 * 6,
  },
}));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ROTCHECK API',
    googleOAuthConfigured: config.isGoogleOAuthConfigured,
    geminiConfigured: config.isGeminiConfigured,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api', roastRoutes);

// Serve built frontend in production
const distDir = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

if (process.env.NODE_ENV !== 'test') {
  app.listen(config.port, () => {
    console.log(`ROTCHECK server listening on http://localhost:${config.port}`);
    console.log(`  Google OAuth: ${config.isGoogleOAuthConfigured ? 'CONFIGURED' : 'not set (Demo Mode active)'}`);
    console.log(`  Gemini API:   ${config.isGeminiConfigured ? 'CONFIGURED' : 'not set (Demo fallback active)'}`);
  });
}

export default app;
