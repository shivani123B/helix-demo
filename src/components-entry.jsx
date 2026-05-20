// Hero (entry) + Industry select (decide for me defaulted to all 4)

const { useState, useEffect, useRef } = React;

function BlueVerseMark({ size = 28 }) {
  // Abstract mark: a soft concentric ring crossed by a diagonal pulse.
  // Renders the brand accent. No logo recreation — original.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="11.5" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.25" />
      <circle cx="16" cy="16" r="6.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.25" />
      <circle cx="16" cy="16" r="2.25" fill="currentColor" />
      <path d="M5 22.5 L27 9.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

function ChromeHeader({ onRestart, showRestart }) {
  return (
    <header className="bv-header">
      <div className="bv-brand">
        <span className="bv-brand-mark"><BlueVerseMark size={22} /></span>
        <span className="bv-brand-name">BlueVerse</span>
        <span className="bv-brand-sep" aria-hidden="true">/</span>
        <span className="bv-brand-product">AI Journey</span>
      </div>
      <div className="bv-header-right">
        <span className="bv-header-meta">A 3-minute interactive transformation diagnostic</span>
        {showRestart && (
          <button className="bv-link-btn" onClick={onRestart}>Restart</button>
        )}
      </div>
    </header>
  );
}

function Hero({ onStart }) {
  return (
    <section className="bv-hero" data-screen-label="01 Hero">
      <div className="bv-hero-inner">
        <div className="bv-hero-eyebrow">
          <span className="bv-pulse-dot" aria-hidden="true"></span>
          <span>Interactive · 3 minutes · No signup</span>
        </div>
        <h1 className="bv-hero-headline">
          Decide where AI<br/>
          fits your business <span className="bv-hero-em">with AI.</span>
        </h1>
        <p className="bv-hero-sub">
          A guided diagnostic from BlueVerse. Answer a few questions about your industry and priorities
          — we'll compose your AI Opportunity Snapshot as you go.
        </p>
        <div className="bv-hero-cta">
          <button className="bv-btn-primary" onClick={onStart}>
            Start the journey
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M3 7h8m0 0L7.5 3.5M11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <span className="bv-hero-fine">No data leaves this page.</span>
        </div>

        <div className="bv-hero-stages">
          {window.JOURNEY.STAGES.map((s, i) => (
            <div className="bv-hero-stage" key={s.id}>
              <span className="bv-hero-stage-num">0{i + 1}</span>
              <span className="bv-hero-stage-name">{s.name}</span>
              <span className="bv-hero-stage-title">{s.title}</span>
            </div>
          ))}
        </div>
      </div>
      <HeroBackdrop />
    </section>
  );
}

function HeroBackdrop() {
  // Restrained ambient layer. No SVG illustration — a subtle grid + accent glow.
  return (
    <div className="bv-hero-backdrop" aria-hidden="true">
      <div className="bv-grid"></div>
      <div className="bv-glow"></div>
    </div>
  );
}

function IndustrySelect({ onPick, onBack }) {
  const list = Object.values(window.JOURNEY.INDUSTRIES);
  return (
    <section className="bv-industry" data-screen-label="02 Industry Select">
      <div className="bv-industry-inner">
        <button className="bv-back" onClick={onBack} aria-label="Back to intro">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M11 7H3m0 0 3.5-3.5M3 7l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Back
        </button>
        <div className="bv-industry-head">
          <span className="bv-mono-label">STEP 01 · CONTEXT</span>
          <h2>Which industry are you operating in?</h2>
          <p>The journey personalizes around your sector. Pick the one closest to your business.</p>
        </div>

        <div className="bv-industry-grid">
          {list.map((ind, i) => (
            <button key={ind.id} className="bv-ind-card" onClick={() => onPick(ind.id)}>
              <div className="bv-ind-card-top">
                <IndustryGlyph kind={ind.id} />
                <span className="bv-ind-card-num">0{i + 1}</span>
              </div>
              <div className="bv-ind-card-body">
                <h3>{ind.name}</h3>
                <p>{ind.blurb}</p>
              </div>
              <div className="bv-ind-card-foot">
                <span>{ind.accent}</span>
                <span className="bv-ind-card-arrow">→</span>
              </div>
            </button>
          ))}
        </div>

        <div className="bv-industry-foot">
          <span className="bv-mono-label">More industries — Insurance, Fashion, Telecom, Travel — available in the full assessment.</span>
        </div>
      </div>
    </section>
  );
}

function IndustryGlyph({ kind }) {
  // Abstract glyphs only — squares, circles, lines. No literal iconography.
  const common = { width: 28, height: 28, viewBox: "0 0 28 28", fill: "none" };
  if (kind === "retail") {
    return (
      <svg {...common} aria-hidden="true">
        <rect x="3" y="9" width="22" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
        <path d="M8 9V6.5A3 3 0 0 1 11 3.5h6a3 3 0 0 1 3 3V9" stroke="currentColor" strokeWidth="1.25" />
        <circle cx="11" cy="15" r="1" fill="currentColor" />
        <circle cx="17" cy="15" r="1" fill="currentColor" />
      </svg>
    );
  }
  if (kind === "banking") {
    return (
      <svg {...common} aria-hidden="true">
        <path d="M4 11 14 5l10 6" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M5 11v10M9 13v6M14 13v6M19 13v6M23 11v10" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        <path d="M3 23h22" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "healthcare") {
    return (
      <svg {...common} aria-hidden="true">
        <rect x="4" y="4" width="20" height="20" rx="2" stroke="currentColor" strokeWidth="1.25" />
        <path d="M14 9v10M9 14h10" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    );
  }
  // manufacturing
  return (
    <svg {...common} aria-hidden="true">
      <path d="M4 22V12l6 4V12l6 4V12l6 4v6H4Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
      <path d="M4 22h22" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      <circle cx="9" cy="19" r="0.9" fill="currentColor" />
      <circle cx="15" cy="19" r="0.9" fill="currentColor" />
      <circle cx="21" cy="19" r="0.9" fill="currentColor" />
    </svg>
  );
}

Object.assign(window, { Hero, IndustrySelect, ChromeHeader, BlueVerseMark, IndustryGlyph });
