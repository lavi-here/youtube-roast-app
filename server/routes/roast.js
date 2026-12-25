import { Router } from 'express';
import { DEMO_PERSONAS, getDemoPersonaById } from '../services/demoData.js';
import { buildYouTubeSummary, fetchYouTubeUserData } from '../services/youtube.js';
import { generateRoast, normalizeIntensity } from '../services/gemini.js';

const router = Router();

router.get('/demo/personas', (_req, res) => {
  res.json({
    personas: DEMO_PERSONAS.map(({ id, name, handle, tagline, badge, color }) => ({
      id, name, handle, tagline, badge, color,
    })),
  });
});

router.get('/youtube/summary', async (req, res) => {
  try {
    const personaId = req.query.personaId;
    if (req.session.user?.accessToken && !personaId) {
      const raw = await fetchYouTubeUserData(req.session.user.accessToken);
      return res.json({
        mode: 'oauth',
        raw,
        summary: buildYouTubeSummary(raw),
      });
    }

    const persona = getDemoPersonaById(personaId);
    return res.json({
      mode: 'demo',
      persona: { id: persona.id, name: persona.name, handle: persona.handle, badge: persona.badge },
      raw: persona.data,
      summary: buildYouTubeSummary(persona.data),
    });
  } catch (err) {
    console.error('YouTube summary error:', err);
    return res.status(502).json({ error: err.message || 'Failed to load YouTube data.' });
  }
});

router.post('/roast', async (req, res) => {
  try {
    const intensity = normalizeIntensity(req.body?.intensity);
    const personaId = req.body?.personaId;
    let rawData;
    let mode = 'demo';

    if (req.session.user?.accessToken && !personaId) {
      rawData = await fetchYouTubeUserData(req.session.user.accessToken);
      mode = 'oauth';
    } else {
      rawData = getDemoPersonaById(personaId).data;
    }

    const summary = buildYouTubeSummary(rawData);
    const result = await generateRoast(summary, intensity);

    return res.json({
      mode,
      summary,
      raw: rawData,
      ...result,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Roast generation error:', err);
    return res.status(502).json({ error: err.message || 'Failed to generate roast.' });
  }
});

export default router;
