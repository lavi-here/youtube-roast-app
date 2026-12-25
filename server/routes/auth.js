import { Router } from 'express';
import crypto from 'node:crypto';
import { config } from '../config.js';

const router = Router();
const SCOPES = [
  'openid',
  'email',
  'profile',
  'https://www.googleapis.com/auth/youtube.readonly',
].join(' ');

router.get('/google', (req, res) => {
  if (!config.isGoogleOAuthConfigured) {
    return res.status(503).json({
      error: 'Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env, or use Demo Mode.',
    });
  }

  const state = crypto.randomBytes(24).toString('hex');
  req.session.oauthState = state;

  const params = new URLSearchParams({
    client_id: config.googleClientId,
    redirect_uri: config.googleRedirectUri,
    response_type: 'code',
    scope: SCOPES,
    access_type: 'offline',
    include_granted_scopes: 'true',
    prompt: 'consent',
    state,
  });

  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

router.get('/google/callback', async (req, res) => {
  try {
    const { code, state, error } = req.query;
    if (error) {
      return res.redirect(`${config.clientUrl}/?auth=denied`);
    }
    if (!code || !state || state !== req.session.oauthState) {
      return res.redirect(`${config.clientUrl}/?auth=state_mismatch`);
    }
    delete req.session.oauthState;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: config.googleClientId,
        client_secret: config.googleClientSecret,
        redirect_uri: config.googleRedirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      return res.redirect(`${config.clientUrl}/?auth=token_error`);
    }

    const tokens = await tokenRes.json();
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    const profile = profileRes.ok ? await profileRes.json() : {};

    req.session.user = {
      name: profile.name || 'YouTube User',
      email: profile.email || '',
      picture: profile.picture || '',
      accessToken: tokens.access_token,
      authenticatedAt: new Date().toISOString(),
    };

    return res.redirect(`${config.clientUrl}/?auth=ok`);
  } catch (err) {
    console.error('OAuth callback error:', err);
    return res.redirect(`${config.clientUrl}/?auth=server_error`);
  }
});

router.get('/me', (req, res) => {
  const user = req.session.user;
  return res.json({
    authenticated: Boolean(user?.accessToken),
    user: user ? { name: user.name, email: user.email, picture: user.picture } : null,
    capabilities: {
      googleOAuth: config.isGoogleOAuthConfigured,
      geminiApi: config.isGeminiConfigured,
    },
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('rotcheck.sid');
    res.json({ ok: true });
  });
});

export default router;
