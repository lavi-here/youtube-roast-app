import test from 'node:test';
import assert from 'node:assert/strict';
import { buildYouTubeSummary } from '../services/youtube.js';
import { buildRoastPrompt, sanitizeRoast, buildFallbackRoast, normalizeIntensity } from '../services/gemini.js';
import { DEMO_PERSONAS } from '../services/demoData.js';

test('buildYouTubeSummary aggregates channels, categories, and playlist totals', () => {
  const persona = DEMO_PERSONAS[0];
  const summary = buildYouTubeSummary(persona.data);
  assert.equal(summary.stats.likedCount, persona.data.likedVideos.length);
  assert.equal(summary.stats.subscriptionCount, persona.data.subscriptions.length);
  assert.equal(summary.stats.playlistCount, persona.data.playlists.length);
  assert.ok(summary.stats.totalPlaylistItems > 0);
  assert.ok(summary.topChannels.length > 0);
});

test('normalizeIntensity defaults unknown values to unhinged', () => {
  assert.equal(normalizeIntensity('mild'), 'mild');
  assert.equal(normalizeIntensity('NUCLEAR'), 'nuclear');
  assert.equal(normalizeIntensity('bogus'), 'unhinged');
});

test('buildRoastPrompt embeds intensity rules and user JSON', () => {
  const summary = buildYouTubeSummary(DEMO_PERSONAS[1].data);
  const { systemInstruction, userPrompt, level } = buildRoastPrompt(summary, 'nuclear');
  assert.equal(level, 'nuclear');
  assert.match(systemInstruction, /NUCLEAR/);
  assert.match(userPrompt, /Sigma Productivity Bro/);
});

test('sanitizeRoast clamps brainRotScore and fills missing fields safely', () => {
  const cleaned = sanitizeRoast({ brainRotScore: 145, redFlags: [{ title: 'Flag', detail: 'bad', severity: 'invalid' }] });
  assert.equal(cleaned.brainRotScore, 100);
  assert.equal(cleaned.redFlags[0].severity, 'HIGH');
  assert.ok(cleaned.diagnosis.archetype.length > 0);
});

test('buildFallbackRoast reacts to intensity level', () => {
  const summary = buildYouTubeSummary(DEMO_PERSONAS[0].data);
  const mild = buildFallbackRoast(summary, 'mild');
  const nuclear = buildFallbackRoast(summary, 'nuclear');
  assert.ok(nuclear.brainRotScore > mild.brainRotScore);
  assert.ok(nuclear.redFlags.length >= 3);
});
