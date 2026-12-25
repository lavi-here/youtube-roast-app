import React from 'react';
import { Flame, Skull, ShieldAlert, Sparkles } from 'lucide-react';

export default function Landing({ personas, capabilities, onSelectDemo, onGoogleLogin, loading }) {
  return (
    <section>
      <div className="hero-grid">
        <div>
          <span className="pill pill-yellow" style={{ transform: 'rotate(-2deg)' }}>
            <Sparkles size={13} /> POWERED BY GEMINI + YOUTUBE API v3
          </span>

          <h1 className="hero-title">
            LET AI <span className="highlight-pink">DESTROY</span><br />
            YOUR <span className="highlight-box">YOUTUBE</span> TASTE
          </h1>

          <p style={{ fontSize: '1.1rem', maxWidth: 560, lineHeight: 1.55, fontWeight: 500, marginBottom: '1.5rem' }}>
            Sign in with Google OAuth so we can judge your liked videos, unhinged subscriptions, and dusty
            &ldquo;Watch Later&rdquo; playlists. Receive your official <strong>Brain Rot Score (0–100)</strong>,
            top red flags, and a shareable roast card.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
            <button
              className="btn btn-pink"
              onClick={onGoogleLogin}
              disabled={loading}
              title={capabilities.googleOAuth ? 'Sign in with Google' : 'Configure GOOGLE_CLIENT_ID in .env to enable live OAuth'}
            >
              <Flame size={18} />
              {capabilities.googleOAuth ? 'Sign In With Google' : 'Google OAuth (Needs .env)'}
            </button>

            <button
              className="btn btn-lime"
              onClick={() => onSelectDemo(personas[0]?.id || 'lore-goblin')}
              disabled={loading}
            >
              <Skull size={18} />
              Try Demo Mode Now
            </button>
          </div>

          {!capabilities.googleOAuth && (
            <p className="mono" style={{ fontSize: '0.78rem', marginTop: '0.85rem', opacity: 0.8 }}>
              <ShieldAlert size={13} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Live OAuth keys aren&apos;t set in <code>.env</code> yet — Demo Mode runs the full dashboard instantly!
            </p>
          )}
        </div>

        <aside className="card card-yellow" style={{ transform: 'rotate(1deg)' }}>
          <div className="mono" style={{ fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.6rem' }}>
            SAMPLE DIAGNOSTIC PREVIEW
          </div>
          <div style={{ fontSize: '3.2rem', fontWeight: 800, lineHeight: 1 }} className="display">
            89<span style={{ fontSize: '1.4rem' }}>/100</span>
          </div>
          <div className="pill pill-pink" style={{ margin: '0.65rem 0 0.85rem' }}>
            TERMINAL BRAIN ROT
          </div>
          <p style={{ fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.45 }}>
            &ldquo;612 videos in Watch Later since 2019? Bestie that&apos;s not a playlist, that&apos;s a museum of broken promises.&rdquo;
          </p>
          <div style={{ marginTop: '1rem', paddingTop: '0.8rem', borderTop: '2.5px dashed #0a0a0a', fontSize: '0.82rem' }} className="mono">
            STATUS: CHRONICALLY ONLINE · NO CURE FOUND
          </div>
        </aside>
      </div>

      {/* Demo persona selector */}
      <div className="card card-ink">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
          <div>
            <h2 className="display" style={{ fontSize: '1.6rem', color: 'var(--lime)' }}>
              PICK A DEMO VICTIM (NO LOGIN NEEDED)
            </h2>
            <p className="mono" style={{ fontSize: '0.8rem', opacity: 0.85, marginTop: '0.25rem' }}>
              Test-drive the full roast engine with pre-built chaotic watch histories:
            </p>
          </div>
          <span className="pill pill-cyan" style={{ color: '#0a0a0a' }}>3 PERSONAS READY</span>
        </div>

        <div className="persona-grid">
          {personas.map(p => (
            <button
              key={p.id}
              type="button"
              className="persona-card"
              onClick={() => onSelectDemo(p.id)}
              disabled={loading}
              style={{ color: '#0a0a0a' }}
            >
              <span
                className="pill"
                style={{ background: p.color, color: p.color === '#FF2E97' ? '#fff' : '#0a0a0a', marginBottom: '0.75rem' }}
              >
                {p.badge}
              </span>
              <h3 className="display" style={{ fontSize: '1.35rem', marginBottom: '0.25rem' }}>{p.name}</h3>
              <div className="mono" style={{ fontSize: '0.76rem', opacity: 0.7, marginBottom: '0.6rem' }}>{p.handle}</div>
              <p style={{ fontSize: '0.9rem', fontWeight: 500, marginBottom: '1rem' }}>{p.tagline}</p>
              <div className="mono" style={{ fontWeight: 700, fontSize: '0.8rem' }}>ROAST THIS PROFILE →</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
