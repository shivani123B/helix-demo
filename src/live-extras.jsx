// live-extras.jsx — industry select + final snapshot view for the live experience.

const { useState: useStateLE, useEffect: useEffectLE } = React;

function LiveIndustrySelect({ onPick }) {
  const list = Object.values(window.LIVE_JOURNEY.INDUSTRIES);
  return (
    <section className="lv-industry" data-screen-label="LV 02 Industry">
      <div className="lv-industry-inner">
        <div className="lv-industry-head">
          <span className="lv-mono-label">PICK A SCENARIO · STEP 1 OF 4</span>
          <h2>Which kind of business should we work on?</h2>
          <p>Each scenario brings a real artifact your colleagues might handle. The AI will reason on it in front of you.</p>
        </div>

        <div className="lv-industry-grid">
          {list.map((ind) => (
            <button key={ind.id} className="lv-ind-card" onClick={() => onPick(ind.id)}>
              <div className="lv-ind-card-image">
                <img src={ind.image.src} alt={ind.image.caption} />
              </div>
              <div className="lv-ind-card-body">
                <div className="lv-ind-card-name">{ind.name}</div>
                <div className="lv-ind-card-blurb">{ind.blurb}</div>
                <div className="lv-ind-card-meta">
                  <span className="lv-mono-label">ARTIFACT</span>
                  <span>{ind.image.caption}</span>
                </div>
              </div>
              <div className="lv-ind-card-foot">
                <span>Begin</span>
                <span className="lv-ind-card-arrow">→</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function LiveSnapshot({ industry, turns, onRestart, onPickAnother }) {
  const [phase, setPhase] = useStateLE(0);
  useEffectLE(() => {
    const t = [setTimeout(() => setPhase(1), 200), setTimeout(() => setPhase(2), 500), setTimeout(() => setPhase(3), 800)];
    return () => t.forEach(clearTimeout);
  }, []);

  const STAGES = window.LIVE_JOURNEY.STAGES;
  const byStage = {};
  turns.forEach(t => { byStage[t.stage.id] = t; });

  const discovery = byStage.discovery;
  const readiness = byStage.readiness;
  const operations = byStage.operations;
  const growth = byStage.growth;

  return (
    <section className="lv-snap" data-screen-label="LV 04 Snapshot">
      <div className="lv-snap-inner">

        <div className={`lv-snap-head ${phase >= 1 ? "is-in" : ""}`}>
          <div className="lv-snap-head-top">
            <div className="lv-snap-industry-pill">
              <span className="lv-mono-label">INDUSTRY</span>
              <span className="lv-snap-industry-name">{industry.name}</span>
            </div>
            <div className="lv-snap-date">
              <span className="lv-mono-label">GENERATED</span>
              <span>{new Date().toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</span>
            </div>
          </div>
          <h2>AI Opportunity Snapshot</h2>
          <p>Composed by Qwen 3.5 running locally in your browser, reasoning on your choices and a real {industry.name.toLowerCase()} artifact.</p>
        </div>

        <div className={`lv-snap-row ${phase >= 2 ? "is-in" : ""}`}>
          <div className="lv-snap-card">
            <div className="lv-snap-card-head">
              <span className="lv-mono-label">STAGE 01 · DISCOVERY</span>
              <h3>Where AI fits first</h3>
            </div>
            <StageOutput turn={discovery} kind="list" emptyHint="No clean answer for this stage. Re-run with the 2B model for stronger output." />
          </div>

          <div className="lv-snap-card">
            <div className="lv-snap-card-head">
              <span className="lv-mono-label">STAGE 02 · READINESS</span>
              <h3>How to become AI-driven</h3>
            </div>
            <StageOutput turn={readiness} kind="paragraph" emptyHint="No clean answer for this stage. Re-run with the 2B model for stronger output." />
          </div>
        </div>

        <div className={`lv-snap-row ${phase >= 3 ? "is-in" : ""}`}>
          <div className="lv-snap-card lv-snap-card-wide">
            <div className="lv-snap-card-head">
              <span className="lv-mono-label">STAGE 03 · OPERATIONS · MULTIMODAL ANALYSIS</span>
              <h3>The model reasoned on a real artifact</h3>
            </div>
            <div className="lv-snap-multimodal">
              <div className="lv-snap-multimodal-image">
                <img src={industry.image.src} alt={industry.image.caption} />
                <span className="lv-mono-label">{industry.image.caption}</span>
              </div>
              <div className="lv-snap-multimodal-out">
                <StageOutput turn={operations} kind="labelled" emptyHint="The model didn't return a structured artifact analysis. Re-run with the 2B model for sharper vision output." />
              </div>
            </div>
          </div>

          <div className="lv-snap-card">
            <div className="lv-snap-card-head">
              <span className="lv-mono-label">STAGE 04 · GROWTH</span>
              <h3>Customer-facing AI ideas</h3>
            </div>
            <StageOutput turn={growth} kind="list" emptyHint="No clean answer for this stage. Re-run with the 2B model for stronger output." />
          </div>
        </div>

        <div className={`lv-snap-cta ${phase >= 3 ? "is-in" : ""}`} data-no-print="true">
          <div>
            <h3>Want this on your actual data, not a demo artifact?</h3>
            <p>Helix helps enterprises move from interesting AI demos to AI inside real workflows. Same approach, your data, your governance.</p>
          </div>
          <div className="lv-snap-cta-actions">
            <a className="lv-btn-primary" href="https://www.ltm.com/services/blueverse" target="_blank" rel="noopener noreferrer">
              Talk to a Helix partner
              <ArrowRight />
            </a>
            <button className="lv-btn-secondary" onClick={() => window.print()}>
              <DownloadIcon />
              Download as PDF
            </button>
            <button className="lv-btn-secondary" onClick={onPickAnother}>Try a different industry</button>
            <button className="lv-link-btn" onClick={onRestart}>Start over</button>
          </div>
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { LiveIndustrySelect, LiveSnapshot });

function StageOutput({ turn, kind, emptyHint }) {
  if (!turn) return <div className="lv-snap-empty">— pending</div>;
  if (turn.incomplete || !turn.parsed || turn.parsed.length === 0) {
    return <div className="lv-snap-empty">{emptyHint}</div>;
  }
  if (kind === "list") {
    return (
      <div className="lv-snap-list">
        {turn.parsed.slice(0, 3).map((p, i) => (
          <div key={i} className="lv-snap-list-item">
            <span className="lv-snap-list-num">0{i + 1}</span>
            <div>
              {p.title && <div className="lv-snap-list-title">{p.title}</div>}
              {p.body && <div className="lv-snap-list-body">{p.body}</div>}
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (kind === "paragraph") {
    return (
      <div className="lv-snap-paragraphs">
        {turn.parsed.map((p, i) => (
          <div key={i} className="lv-snap-paragraph">
            {p.title && <div className="lv-snap-paragraph-title">{p.title}</div>}
            <p>{p.body}</p>
          </div>
        ))}
      </div>
    );
  }
  // labelled
  return (
    <>
      {turn.parsed.map((p, i) => (
        <div key={i} className="lv-snap-labelled">
          <div className="lv-snap-labelled-label">{p.title}</div>
          <div className="lv-snap-labelled-body">{p.body}</div>
        </div>
      ))}
    </>
  );
}

window.StageOutput = StageOutput;

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M7 2v7m0 0L4 6m3 3 3-3M2.5 11h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
window.DownloadIcon = DownloadIcon;
