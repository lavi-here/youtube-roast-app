import { config } from '../config.js';
import {
  INTENSITY_GUIDES,
  normalizeIntensity,
  buildRoastPrompt,
  sanitizeRoast,
  scoreToLabel,
  buildFallbackRoast,
} from './roastLogic.js';

export {
  INTENSITY_GUIDES,
  normalizeIntensity,
  buildRoastPrompt,
  sanitizeRoast,
  scoreToLabel,
  buildFallbackRoast,
};

/**
 * Call Google Gemini API to generate the roast, or fall back cleanly when
 * GEMINI_API_KEY is not configured.
 */
export async function generateRoast(summary, intensity = 'unhinged') {
  const { systemInstruction, userPrompt, level } = buildRoastPrompt(summary, intensity);

  if (!config.isGeminiConfigured) {
    return {
      roast: buildFallbackRoast(summary, level),
      source: 'demo-engine',
      model: 'local-demo-fallback',
      intensity: level,
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.geminiModel)}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: level === 'nuclear' ? 1.1 : level === 'unhinged' ? 0.95 : 0.75,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API failed (${res.status}): ${errText.slice(0, 220)}`);
  }

  const json = await res.json();
  const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    const match = rawText.match(/\{[\s\S]*\}/);
    parsed = match ? JSON.parse(match[0]) : {};
  }

  return {
    roast: sanitizeRoast(parsed, buildFallbackRoast(summary, level)),
    source: 'gemini-api',
    model: config.geminiModel,
    intensity: level,
  };
}
