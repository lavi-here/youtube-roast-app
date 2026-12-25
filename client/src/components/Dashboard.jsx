import React, { useState } from 'react';
import { RefreshCw, Copy, Download, AlertTriangle, Stethoscope, ArrowLeft, Tv, Users, ListVideo } from 'lucide-react';
import { downloadRoastCardPng } from '../utils/shareCard.js';

const INTENSITIES = [
  { id: 'mild', label: 'Mild' },
  { id: 'unhinged', label: 'Unhinged' },
  { id: 'nuclear', label: 'Nuclear' },
];

export default function Dashboard({
  result,
  intensity,
  loading,
  onChangeIntensity,
  onRegenerate,
  onBack,
  onNotify,
}) {
  const [dataTab, setDataTab] = useState('liked');
  const { roast, summary, raw, source, mode } = result;

  const meterColor =
    roast.brainRotScore >= 85 ? 'var(--pink)' :
    roast.brainRotScore >= 65 ? 'var(--orange)' :
    roast.brainRotScore >= 45 ? 'var(--yellow)' : 'var(--lime)';

  async function handleCopy() {
    const text = [
      `ROTCHECK YOUTUBE ROAST (${intensity.toUpperCase()})`,
      `Brain Rot Score: ${roast.brainRotScore}/100 — ${roast.brainRotLabel}`,
      `"${roast.shareQuote}"`,
      `Diagnosis: ${roast.diagnosis.archetype}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      onNotify('ROAST COPIED TO CLIPBOARD!');
    } catch {
      onNotify('Could not access clipboard — copy manually.');
    }
  }

  function handleDownload() {
    downloadRoastCardPng({
      channelTitle: summary.channelTitle,
      roast,
      intensity,
    });
    onNotify('PNG SHARE CARD DOWNLOADED!');
  }

  return (
    <section>
      {/* Controls Bar */}
      <div className="controls-bar card card-yellow">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
          <button className="btn btn-white btn-sm" onClick={onBack}>
            <ArrowLeft size={14} /> Switch Profile
          </button>
          <div>
            <div className="mono" style={{ fontSize: '0.7rem', fontWeight: 700, opacity: 0.75 }}>
              {mode === 'oauth' ? 'LIVE GOOGLE OAUTH' : 'DEMO PERSONA'} · {source === 'gemini-api' ? 'GEMINI AI' : 'LOCAL DEMO ENGINE'}
            </div>
            <div className="display" style={{ fontSize: '1.15rem' }}>{summary.channelTitle}</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
          <div className="intensity-group" role="group" aria-label="Roast intensity">
            {INTENSITIES.map(level => (
              <button
                key={level.id}
                type="button"
                className={`intensity-btn ${intensity === level.id ? 'active' : ''}`}
                onClick={() => onChangeIntensity(level.id)}
                disabled={loading}
              >
                {level.label}
              </button>
            ))}
          </div>

          <button className="btn btn-pink btn-sm" onClick={onRegenerate} disabled={loading}>
            <RefreshCw size={14} /> {loading ? 'Cooking...' : 'Regenerate'}
          </button>
        </div>
      </div>

      {/* Top Grid: Brain Rot Score + Main Roast */}
      <div className="dashboard-top-grid">
        <div className="card card-lime">
          <div className="mono" style={{ fontSize: '0.75rem', fontWeight: 700 }}>BRAIN ROT METER</div>
          <div className="score-number" style={{ marginTop: '0.35rem' }}>
            {roast.brainRotScore}<span style={{ fontSize: '1.6rem' }}>/100</span>
          </div>
          <span className="pill pill-ink" style={{ background: '#0a0a0a', color: '#ccff00', marginTop: '0.5rem' }}>
            {roast.brainRotLabel}
          </span>
          <div className="meter-track" aria-label={`Brain Rot Score ${roast.brainRotScore} out of 100`}>
            <div
              className="meter-fill"
              style={{ width: `${roast.brainRotScore}%`, background: meterColor }}
            />
          </div>
          <p style={{ fontSize: '0.92rem', fontWeight: 600, lineHeight: 1.45 }}>
            {roast.brainRotJustification}
          </p>
        </div>

        <div className="card card-ink">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="pill pill-pink">{intensity.toUpperCase()} ROAST</span>
            <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--cyan)' }}>
              {summary.stats.likedCount} LIKES · {summary.stats.subscriptionCount} SUBS · {summary.stats.playlistCount} PLAYLISTS
            </span>
          </div>
          <h2 className="display" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)', color: 'var(--lime)', margin: '0.95rem 0 0.75rem', lineHeight: 1.05 }}>
            {roast.headline}
          </h2>
          <p style={{ fontSize: '1.02rem', lineHeight: 1.65, color: 'var(--paper)' }}>
            {roast.roast}
          </p>

          <div className="card" style={{ marginTop: '1.25rem', background: 'var(--paper)', color: 'var(--ink)', padding: '0.95rem 1.1rem' }}>
            <div className="mono" style={{ fontSize: '0.7rem', fontWeight: 700, opacity: 0.7 }}>SHAREABLE QUOTE</div>
            <div style={{ fontWeight: 700, fontSize: '0.96rem', marginTop: '0.2rem' }}>&ldquo;{roast.shareQuote}&rdquo;</div>
          </div>

          <div className="share-actions">
            <button className="btn btn-cyan btn-sm" onClick={handleCopy}>
              <Copy size={14} /> Copy Roast
            </button>
            <button className="btn btn-yellow btn-sm" onClick={handleDownload}>
              <Download size={14} /> Download Share Card (PNG)
            </button>
          </div>
        </div>
      </div>

      {/* Mid Grid: Red Flags + Existential Diagnosis */}
      <div className="dashboard-mid-grid">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={20} />
            <h3 className="display" style={{ fontSize: '1.45rem' }}>TOP RED FLAGS</h3>
          </div>
          <div className="flag-list">
            {roast.redFlags.map((flag, i) => (
              <article key={i} className="flag-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                  <strong style={{ fontSize: '1rem' }}>0{i + 1}. {flag.title}</strong>
                  <span className={`pill ${flag.severity === 'CRITICAL' ? 'pill-pink' : flag.severity === 'HIGH' ? 'pill-orange' : 'pill-yellow'}`}>
                    {flag.severity}
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.45 }}>{flag.detail}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="card card-cyan">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
            <Stethoscope size={20} />
            <h3 className="display" style={{ fontSize: '1.45rem' }}>EXISTENTIAL DIAGNOSIS</h3>
          </div>
          <div className="pill pill-yellow" style={{ marginBottom: '0.75rem' }}>
            ARCHETYPE: {roast.diagnosis.archetype.toUpperCase()}
          </div>

          <div className="diag-row">
            <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 700 }}>PRIMARY SYMPTOM</div>
            <p style={{ fontWeight: 600, marginTop: '0.2rem' }}>{roast.diagnosis.primarySymptom}</p>
          </div>
          <div className="diag-row">
            <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 700 }}>CLINICAL VERDICT</div>
            <p style={{ fontWeight: 500, marginTop: '0.2rem', lineHeight: 1.5 }}>{roast.diagnosis.existentialVerdict}</p>
          </div>
          <div className="diag-row">
            <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 700 }}>PRESCRIPTION</div>
            <p style={{ fontWeight: 700, marginTop: '0.2rem' }}>{roast.diagnosis.prescription}</p>
          </div>
        </div>
      </div>

      {/* Raw YouTube Footprint Inspector */}
      <div className="card">
        <div className="data-tabs">
          <button
            className={`intensity-btn ${dataTab === 'liked' ? 'active' : ''}`}
            onClick={() => setDataTab('liked')}
          >
            <Tv size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Liked Videos ({raw.likedVideos.length})
          </button>
          <button
            className={`intensity-btn ${dataTab === 'subs' ? 'active' : ''}`}
            onClick={() => setDataTab('subs')}
          >
            <Users size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Subscriptions ({raw.subscriptions.length})
          </button>
          <button
            className={`intensity-btn ${dataTab === 'playlists' ? 'active' : ''}`}
            onClick={() => setDataTab('playlists')}
          >
            <ListVideo size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Playlists ({raw.playlists.length})
          </button>
        </div>

        <div className="data-list">
          {dataTab === 'liked' && raw.likedVideos.map((v, i) => (
            <div key={i} className="data-tile">
              <strong style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{v.title}</strong>
              <span className="mono" style={{ fontSize: '0.74rem', opacity: 0.75 }}>
                {v.channel}{v.category ? ` · ${v.category}` : ''}
              </span>
            </div>
          ))}
          {dataTab === 'subs' && raw.subscriptions.map((s, i) => (
            <div key={i} className="data-tile">
              <strong style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.2rem' }}>{s.title}</strong>
              <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>{s.description || 'YouTube Creator'}</span>
            </div>
          ))}
          {dataTab === 'playlists' && raw.playlists.map((p, i) => (
            <div key={i} className="data-tile">
              <strong style={{ display: 'block', fontSize: '0.9rem', marginBottom: '0.2rem' }}>{p.title}</strong>
              <span className="mono" style={{ fontSize: '0.76rem', opacity: 0.8 }}>{p.itemCount} videos</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
