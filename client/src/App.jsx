import React, { useState, useEffect } from 'react';
import { LogOut } from 'lucide-react';
import Landing from './components/Landing.jsx';
import Dashboard from './components/Dashboard.jsx';

const LOADING_QUIPS = [
  'reading your cursed watch history...',
  'calculating terminal brain rot...',
  'consulting the algorithm council...',
  'judging your 2am video essays...',
];

export default function App() {
  const [auth, setAuth] = useState({ authenticated: false, user: null, capabilities: { googleOAuth: false, geminiApi: false } });
  const [personas, setPersonas] = useState([]);
  const [activePersonaId, setActivePersonaId] = useState(null);
  const [intensity, setIntensity] = useState('unhinged');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  }

  useEffect(() => {
    async function bootstrap() {
      try {
        const [meRes, personaRes] = await Promise.all([
          fetch('/api/auth/me', { credentials: 'include' }),
          fetch('/api/demo/personas'),
        ]);
        const me = await meRes.json();
        const pData = await personaRes.json();
        setAuth(me);
        setPersonas(pData.personas || []);

        const params = new URLSearchParams(window.location.search);
        if (params.get('auth') === 'ok' && me.authenticated) {
          runRoast({ intensity: 'unhinged', personaId: null });
          window.history.replaceState({}, '', '/');
        } else if (params.get('auth') && params.get('auth') !== 'ok') {
          setError(`Google sign-in did not complete (${params.get('auth')}). Try again or use Demo Mode.`);
          window.history.replaceState({}, '', '/');
        }
      } catch {
        setError('Could not connect to the backend API on port 4000. Make sure npm run dev is running.');
      }
    }
    bootstrap();
  }, []);

  async function runRoast({ intensity: targetIntensity = intensity, personaId = activePersonaId } = {}) {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ intensity: targetIntensity, personaId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Roast generation failed');
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSelectDemo(personaId) {
    setActivePersonaId(personaId);
    runRoast({ intensity, personaId });
  }

  function handleChangeIntensity(nextLevel) {
    setIntensity(nextLevel);
    runRoast({ intensity: nextLevel, personaId: activePersonaId });
  }

  function handleGoogleLogin() {
    if (!auth.capabilities.googleOAuth) {
      setError('Google OAuth is not configured in .env yet. Copy .env.example to .env and add your Google Cloud credentials, or jump into Demo Mode.');
      return;
    }
    window.location.href = '/api/auth/google';
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setAuth(prev => ({ ...prev, authenticated: false, user: null }));
    setResult(null);
    setActivePersonaId(null);
    notify('SIGNED OUT.');
  }

  const loadingText = LOADING_QUIPS[intensity.length % LOADING_QUIPS.length];

  return (
    <div>
      {/* Marquee banner */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i}>★ ROTCHECK ★ ZERO MERCY YOUTUBE ROASTER ★ BRAIN ROT DETECTOR ★ POWERED BY GEMINI</span>
          ))}
        </div>
      </div>

      <main className="page-wrap">
        <header className="topbar">
          <div className="brand-lockup">
            <div className="brand-badge">RC</div>
            <div>
              <div className="brand-name">ROTCHECK</div>
              <div className="mono" style={{ fontSize: '0.7rem', fontWeight: 700 }}>YOUTUBE TASTE INTERVENTION</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <span className={`pill ${auth.capabilities.geminiApi ? 'pill-lime' : 'pill-yellow'}`}>
              GEMINI: {auth.capabilities.geminiApi ? 'LIVE' : 'DEMO ENGINE'}
            </span>
            {auth.authenticated && (
              <>
                <span className="pill pill-cyan">{auth.user?.name}</span>
                <button className="btn btn-white btn-sm" onClick={handleLogout}>
                  <LogOut size={13} /> Logout
                </button>
              </>
            )}
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        {loading && !result ? (
          <div className="card card-lime" style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
            <h2 className="display" style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>ANALYZING YOUR DAMAGE...</h2>
            <p className="mono" style={{ fontWeight: 700 }}>{loadingText}</p>
          </div>
        ) : result ? (
          <Dashboard
            result={result}
            intensity={intensity}
            loading={loading}
            onChangeIntensity={handleChangeIntensity}
            onRegenerate={() => runRoast({ intensity, personaId: activePersonaId })}
            onBack={() => { setResult(null); setActivePersonaId(null); }}
            onNotify={notify}
          />
        ) : (
          <Landing
            personas={personas}
            capabilities={auth.capabilities}
            onSelectDemo={handleSelectDemo}
            onGoogleLogin={handleGoogleLogin}
            loading={loading}
          />
        )}
      </main>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
