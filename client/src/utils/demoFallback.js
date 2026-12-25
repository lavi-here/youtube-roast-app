import { DEMO_PERSONAS, getDemoPersonaById } from '../../../server/services/demoData.js';
import { buildYouTubeSummary } from '../../../server/services/youtube.js';
import { buildFallbackRoast, normalizeIntensity } from '../../../server/services/roastLogic.js';

export const STATIC_PERSONA_LIST = DEMO_PERSONAS.map(({ id, name, handle, tagline, badge, color }) => ({
  id, name, handle, tagline, badge, color,
}));

/**
 * Generates a full Demo Mode roast result entirely in the browser so the
 * GitHub Pages static preview works even without a running Express backend.
 */
export function generateClientDemoRoast(personaId = 'lore-goblin', intensity = 'unhinged') {
  const persona = getDemoPersonaById(personaId);
  const raw = persona.data;
  const summary = buildYouTubeSummary(raw);
  const level = normalizeIntensity(intensity);

  return {
    mode: 'demo',
    source: 'static-demo-engine',
    model: 'browser-demo-fallback',
    intensity: level,
    summary,
    raw,
    roast: buildFallbackRoast(summary, level),
    generatedAt: new Date().toISOString(),
  };
}
