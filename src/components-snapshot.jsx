// Final snapshot — the personalized deliverable + CTA.

const { useState: useStateSnap, useEffect: useEffectSnap } = React;

function Snapshot({ industryId, picks, onRestart, motion }) {
  const industry = window.JOURNEY.INDUSTRIES[industryId];
  const snap = industry.snapshot;
  const STAGES = window.JOURNEY.STAGES;

  // Sequenced reveal: header → stats → opportunities → next steps → CTA
  const [phase, setPhase] = useStateSnap(0);
  useEffectSnap(() => {
    const steps = [180, 320, 480, 640, 820];
    const factor = motion === "low" ? 0.25 : motion === "high" ? 1.2 : 0.7;
    const timers = steps.map((t, i) => setTimeout(() => setPhase(i + 1), t * factor));
    return () => timers.forEach(clearTimeout);
  }, []);

  // Map picks → snapshot decisions per stage
  function picksFor(stageId) { return picks.filter(p => p.stageId === stageId); }

  return (
    <section className="bv-snap" data-screen-label="04 Snapshot">
      <div className="bv-snap-inner">
        <div className={`bv-snap-header ${phase >= 1 ? "is-in" : ""}`}>
          <span className="bv-mono-label">YOUR AI OPPORTUNITY SNAPSHOT · {industry.name.toUpperCase()}</span>
          <h2>{snap.headline}</h2>
          <p>Composed from your eight decisions across discovery, readiness, operations, and growth.</p>
        </div>

        {/* Headline ROI band */}
        <div className={`bv-snap-roi ${phase >= 2 ? "is-in" : ""}`}>
          <div className="bv-snap-roi-figure">
            <div className="bv-snap-roi-value">{snap.roi.value}</div>
            <div className="bv-snap-roi-label">{snap.roi.label}</div>
          </div>
          <div className="bv-snap-roi-sub">
            <span className="bv-mono-label">DIRECTIONAL ESTIMATE</span>
            <p>{snap.roi.sub}</p>
          </div>
        </div>

        {/* Three opportunity cards */}
        <div className={`bv-snap-opps ${phase >= 3 ? "is-in" : ""}`}>
          <div className="bv-snap-section-head">
            <span className="bv-mono-label">TOP OPPORTUNITIES</span>
            <h3>Where to start, in priority order</h3>
          </div>
          <div className="bv-snap-opps-grid">
            {snap.opportunities.map((o, i) => (
              <div key={i} className="bv-snap-opp" style={{ "--i": i }}>
                <div className="bv-snap-opp-num">0{i + 1}</div>
                <h4>{o.title}</h4>
                <p>{o.body}</p>
              </div>
            ))}
          </div>
        </div>

        {/* What we heard — picks summary */}
        <div className={`bv-snap-heard ${phase >= 4 ? "is-in" : ""}`}>
          <div className="bv-snap-section-head">
            <span className="bv-mono-label">WHAT WE HEARD</span>
            <h3>Captured signal from your journey</h3>
          </div>
          <div className="bv-snap-heard-grid">
            {STAGES.map((s, i) => {
              const ps = picksFor(s.id);
              return (
                <div key={s.id} className="bv-snap-heard-cell">
                  <div className="bv-snap-heard-head">
                    <span className="bv-snap-heard-num">0{i + 1}</span>
                    <span className="bv-snap-heard-name">{s.name}</span>
                  </div>
                  <ul>
                    {ps.map((p, idx) => (
                      <li key={idx}>
                        <span className="bv-chip bv-chip-static">{p.tag}</span>
                        <span className="bv-snap-heard-label">{p.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Next steps */}
        <div className={`bv-snap-next ${phase >= 4 ? "is-in" : ""}`}>
          <div className="bv-snap-section-head">
            <span className="bv-mono-label">RECOMMENDED NEXT STEPS</span>
            <h3>What we'd do in the first 90 days</h3>
          </div>
          <ol className="bv-snap-next-list">
            {snap.nextSteps.map((n, i) => (
              <li key={i}>
                <span className="bv-snap-next-num">0{i + 1}</span>
                <span className="bv-snap-next-text">{n}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* CTA */}
        <div className={`bv-snap-cta ${phase >= 5 ? "is-in" : ""}`}>
          <div className="bv-snap-cta-text">
            <h3>Want this turned into a real plan?</h3>
            <p>A BlueVerse partner will walk through your snapshot, sharpen the ROI band against your numbers, and outline a 90-day pilot.</p>
          </div>
          <div className="bv-snap-cta-actions">
            <button className="bv-btn-primary" onClick={() => alert("In the live experience, this opens a 30-minute strategy session calendar.")}>
              Book a 30-min strategy session
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3 7h8m0 0L7.5 3.5M11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button className="bv-btn-secondary" onClick={() => alert("In the live experience, this emails you the snapshot as a PDF.")}>
              Email me the snapshot
            </button>
            <button className="bv-link-btn" onClick={onRestart}>Start over with a different industry</button>
          </div>
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { Snapshot });
