import { config } from '../config.js';

export const INTENSITY_GUIDES = {
  mild: 'Playful teasing, light Gen Z slang ("lowkey", "bestie", "no cap"), friendly roast that still stings a little.',
  unhinged: 'Ruthless, chaotic, terminally online Gen Z roast master. Punchy slang ("cooked", "brain rot", "delulu", "rent-free", "it\'s giving", "be so fr", "touch grass"), zero mercy but funny and creative — never hateful or abusive about protected traits.',
  nuclear: 'ABSOLUTE MAXIMUM CHAOS. Brutally hilarious, hyper-dramatic existential takedown of their watch habits like their algorithm is testifying against them in court. Still witty, clever, and safe (roast their taste, never slurs or harassment).',
};

export function normalizeIntensity(raw) {
  const key = String(raw || 'unhinged').toLowerCase();
  return INTENSITY_GUIDES[key] ? key : 'unhinged';
}

export function buildRoastPrompt(summary, intensity = 'unhinged') {
  const level = normalizeIntensity(intensity);
  const systemInstruction = [
    'You are ROTCHECK, a terminally online Gen Z YouTube Roast Master.',
    `Intensity level: ${level.toUpperCase()} — ${INTENSITY_GUIDES[level]}`,
    'Analyze the user\'s liked videos, subscriptions, and playlist names. Call out specific titles and patterns directly.',
    'Respond ONLY with valid JSON matching this exact schema (no markdown fences):',
    JSON.stringify({
      headline: 'Short all-caps punchy roast title (max 10 words)',
      roast: 'A sharp 3-5 sentence roast monologue calling out exact videos, channels, and playlist names',
      brainRotScore: 78,
      brainRotLabel: 'Short tier name like CHRONICALLY ONLINE / TERMINAL ROT / GRASS ALLERGIC',
      brainRotJustification: '1-2 witty sentences justifying the 0-100 score',
      redFlags: [
        { title: 'Red Flag headline', detail: 'Specific roast tied to their data', severity: 'CRITICAL | HIGH | MEDIUM' },
      ],
      diagnosis: {
        archetype: 'Unhinged 2-4 word internet archetype name',
        primarySymptom: 'Funny clinical-meme symptom sentence',
        existentialVerdict: '2-sentence existential personality diagnosis',
        prescription: 'Concrete funny recovery prescription',
      },
      shareQuote: 'One ultra-quotable under-140-char roast line for Twitter/Discord/Stories',
    }),
  ].join('\n');

  const userPrompt = `Roast this YouTube footprint:\n${JSON.stringify(summary, null, 2)}`;
  return { systemInstruction, userPrompt, level };
}

/**
 * Validate and sanitize a parsed roast payload so the UI never crashes
 * even if the model omits or slightly tweaks a field.
 */
export function sanitizeRoast(raw, fallback = {}) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const score = Math.max(0, Math.min(100, Math.round(Number(obj.brainRotScore ?? fallback.brainRotScore ?? 72))));
  const redFlags = Array.isArray(obj.redFlags) && obj.redFlags.length
    ? obj.redFlags.slice(0, 4).map(rf => ({
        title: String(rf?.title || 'Suspicious Watch History'),
        detail: String(rf?.detail || 'Your algorithm is sweating right now.'),
        severity: ['CRITICAL', 'HIGH', 'MEDIUM'].includes(String(rf?.severity).toUpperCase())
          ? String(rf.severity).toUpperCase()
          : 'HIGH',
      }))
    : (fallback.redFlags || []);

  return {
    headline: String(obj.headline || fallback.headline || 'YOUR ALGORITHM NEEDS THERAPY'),
    roast: String(obj.roast || fallback.roast || 'Your YouTube history is a cry for help wrapped in autoplay.'),
    brainRotScore: score,
    brainRotLabel: String(obj.brainRotLabel || scoreToLabel(score)),
    brainRotJustification: String(obj.brainRotJustification || fallback.brainRotJustification || 'Severe dopamine dependency detected.'),
    redFlags,
    diagnosis: {
      archetype: String(obj.diagnosis?.archetype || fallback.diagnosis?.archetype || 'Certified Tab Hoarder'),
      primarySymptom: String(obj.diagnosis?.primarySymptom || fallback.diagnosis?.primarySymptom || 'Opens 14 video essays and finishes zero.'),
      existentialVerdict: String(obj.diagnosis?.existentialVerdict || fallback.diagnosis?.existentialVerdict || 'You treat YouTube like a coping mechanism disguised as curiosity.'),
      prescription: String(obj.diagnosis?.prescription || fallback.diagnosis?.prescription || 'Close the tab and go stare at a literal tree for 20 minutes.'),
    },
    shareQuote: String(obj.shareQuote || fallback.shareQuote || `My YouTube Brain Rot Score is ${score}/100. Send help.`),
  };
}

export function scoreToLabel(score) {
  if (score >= 85) return 'TERMINAL BRAIN ROT';
  if (score >= 65) return 'CHRONICALLY ONLINE';
  if (score >= 45) return 'LOWKEY COOKED';
  return 'SURPRISINGLY SANE';
}

/**
 * Deterministic local roast builder used strictly when running Demo Mode
 * without a GEMINI_API_KEY configured.
 */
export function buildFallbackRoast(summary, intensity = 'unhinged') {
  const level = normalizeIntensity(intensity);
  const topTitle = summary.recentLikedTitles?.[0] || 'a suspiciously long video essay';
  const topSub = summary.subscriptionNames?.[0] || 'a mystery creator';
  const topPlaylist = summary.playlistNames?.[0] || 'Watch Later (graveyard)';
  const baseScore = Math.min(97, Math.max(48, 56 + (summary.stats?.playlistCount || 0) * 6 + Math.min(18, (summary.stats?.likedCount || 0) * 2)));
  const scoreAdjust = level === 'mild' ? -14 : level === 'nuclear' ? 11 : 0;
  const brainRotScore = Math.max(15, Math.min(99, baseScore + scoreAdjust));

  const toneLine = level === 'mild'
    ? `Lowkey bestie, ${topTitle} is kind of iconic, even if it screams "I forgot to sleep."`
    : level === 'nuclear'
      ? `Be so fr right now—liking "${topTitle}" should legally revoke your Wi-Fi privileges and summon a crisis counselor.`
      : `Bestie your watch history is genuinely cooked. Liking "${topTitle}" while subscribed to ${topSub} is peak unhinged behavior, no cap.`;

  return sanitizeRoast({
    headline: level === 'nuclear' ? 'YOUR ALGORITHM TESTIFIED AGAINST YOU' : level === 'mild' ? 'LOWKEY CHAOTIC, HIGHKEY RELATABLE' : 'YOUR FEED IS ABSOLUTELY COOKED',
    roast: `${toneLine} And let's talk about "${topPlaylist}" — you hoard playlists like they're emotionally supportive roommates you never actually talk to. At this point YouTube isn't recommending videos to you, it's running a live psychological study on your attention span.`,
    brainRotScore,
    brainRotLabel: scoreToLabel(brainRotScore),
    brainRotJustification: `${summary.stats?.likedCount || 0} liked videos, ${summary.stats?.subscriptionCount || 0} subs, and ${summary.stats?.totalPlaylistItems || 0} hoarded playlist entries indicate intense late-night dopamine scrolling.`,
    redFlags: [
      {
        title: 'Playlist Hoarding Syndrome',
        detail: `Keeping "${topPlaylist}" proves you mistake saving a video for actually watching it.`,
        severity: 'CRITICAL',
      },
      {
        title: `Unchecked ${topSub} Loyalty`,
        detail: `Your homepage is basically a shrine to ${topSub} and whoever the algorithm pushed next at 2:30 AM.`,
        severity: 'HIGH',
      },
      {
        title: 'Zero Attention Span Protection',
        detail: `Going straight from "${topTitle}" to autoplay roulette is how you lose an entire weekend.`,
        severity: level === 'mild' ? 'MEDIUM' : 'HIGH',
      },
    ],
    diagnosis: {
      archetype: summary.topCategories?.[0]?.name ? `${summary.topCategories[0].name} Goblin` : '3AM Algorithm Refugee',
      primarySymptom: 'Says "just one quick video" and wakes up to a 4-hour documentary.',
      existentialVerdict: 'You outsource your inner monologue to creators talking over gameplay or aesthetic b-roll. Deep down, you know the Watch Later playlist will never be cleared.',
      prescription: 'Touch literal grass for 30 minutes, leave your phone on DND, and delete at least one dusty playlist.',
    },
    shareQuote: `ROTCHECK gave my YouTube taste a ${brainRotScore}/100 Brain Rot Score (${scoreToLabel(brainRotScore)}). I am never recovering.`,
  });
}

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
