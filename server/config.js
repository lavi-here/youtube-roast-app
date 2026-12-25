import 'dotenv/config';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID?.trim() || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET?.trim() || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim() || '';

function isRealValue(val) {
  return Boolean(val && !val.startsWith('your-') && !val.startsWith('replace-'));
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  sessionSecret: process.env.SESSION_SECRET || 'rotcheck-dev-session-secret-change-in-prod',
  googleClientId: isRealValue(GOOGLE_CLIENT_ID) ? GOOGLE_CLIENT_ID : '',
  googleClientSecret: isRealValue(GOOGLE_CLIENT_SECRET) ? GOOGLE_CLIENT_SECRET : '',
  googleRedirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:4000/api/auth/google/callback',
  geminiApiKey: isRealValue(GEMINI_API_KEY) ? GEMINI_API_KEY : '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  get isGoogleOAuthConfigured() {
    return Boolean(this.googleClientId && this.googleClientSecret);
  },
  get isGeminiConfigured() {
    return Boolean(this.geminiApiKey);
  },
};
