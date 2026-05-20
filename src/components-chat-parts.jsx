// Sub-components of the chat experience: ChatPane (left) and InsightPanel (right).

const { useEffect: useEffectChat2 } = React;

function ChatPane({ industry, stages, stageIdx, stepIdx, log, typing, awaiting, onPick, onBack, scrollRef, done }) {
  return (
    <div className="bv-chatpane">
      <div className="bv-chatpane-head">
        <button className="bv-back" onClick={onBack}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M11 7H3m0 0 3.5-3.5M3 7l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Industry
        </button>
        <div className="bv-chatpane-ident">
          <span className="bv-chatpane-avatar"><BlueVerseMark size={18} /></span>
          <div>
            <div className="bv-chatpane-name">BlueVerse AI</div>
            <div className="bv-chatpane-sub">{industry.name} · AI transformation consult</div>
          </div>
        </div>
        <StageStepper stages={stages} stageIdx={stageIdx} />
      </div>

      <div className="bv-chatpane-scroll" ref={scrollRef}>
        <div className="bv-chatpane-stream">
          {log.map((m, i) => <MessageRow key={i} m={m} />)}
          {typing && <TypingIndicator />}
          {awaiting && !typing && (
            <OptionList key={`${stageIdx}-${stepIdx}`} options={awaiting.options} onPick={onPick} />
          )}
          {done && (
            <div className="bv-chatpane-done">
              <span className="bv-pulse-dot" aria-hidden="true"></span>
              <span>Composing your snapshot…</span>
            </div>
          )}
          <div className="bv-chatpane-padbottom" />
        </div>
      </div>
    </div>
  );
}

function StageStepper({ stages, stageIdx }) {
  return (
    <div className="bv-stepper" role="progressbar" aria-valuenow={stageIdx + 1} aria-valuemin={1} aria-valuemax={stages.length}>
      {stages.map((s, i) => {
        const state = i < stageIdx ? "done" : i === stageIdx ? "active" : "todo";
        return (
          <div key={s.id} className={`bv-stepper-cell bv-stepper-${state}`}>
            <span className="bv-stepper-num">{i < stageIdx ? "✓" : `0${i + 1}`}</span>
            <span className="bv-stepper-name">{s.name}</span>
          </div>
        );
      })}
    </div>
  );
}

function MessageRow({ m }) {
  if (m.kind === "stage-divider") {
    return (
      <div className="bv-stage-divider">
        <div className="bv-stage-divider-line" />
        <div className="bv-stage-divider-text">
          <span className="bv-mono-label">{m.text}</span>
          <span className="bv-stage-divider-sub">{m.sub}</span>
        </div>
        <div className="bv-stage-divider-line" />
      </div>
    );
  }
  if (m.role === "ai") {
    return (
      <div className="bv-msg bv-msg-ai bv-msg-reveal">
        <span className="bv-msg-avatar"><BlueVerseMark size={14} /></span>
        <div className="bv-msg-bubble bv-msg-bubble-ai">{m.text}</div>
      </div>
    );
  }
  // user
  return (
    <div className="bv-msg bv-msg-user bv-msg-reveal">
      <div className="bv-msg-bubble bv-msg-bubble-user">{m.text}</div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="bv-msg bv-msg-ai">
      <span className="bv-msg-avatar"><BlueVerseMark size={14} /></span>
      <div className="bv-msg-bubble bv-msg-bubble-ai bv-typing">
        <span></span><span></span><span></span>
      </div>
    </div>
  );
}

function OptionList({ options, onPick }) {
  return (
    <div className="bv-opts bv-opts-reveal">
      <div className="bv-opts-label">
        <span className="bv-mono-label">Choose one — your pick will shape the snapshot</span>
      </div>
      <div className="bv-opts-grid">
        {options.map((o, i) => (
          <button key={i} className="bv-opt" onClick={() => onPick(o)}>
            <span className="bv-opt-letter">{String.fromCharCode(65 + i)}</span>
            <span className="bv-opt-label">{o.label}</span>
            <span className="bv-opt-tag">{o.tag}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ───────── Insight panel (right) ───────── */

function InsightPanel({ industry, stages, stageIdx, stepIdx, picks, done }) {
  const totalSteps = stages.reduce((acc, s) => acc + industry.stages[s.id].length, 0);
  const completed = picks.length;
  const pct = Math.round((completed / totalSteps) * 100);

  return (
    <aside className="bv-insight">
      <div className="bv-insight-head">
        <span className="bv-mono-label">LIVE · BUILDING YOUR SNAPSHOT</span>
        <div className="bv-insight-title">
          <div>
            <div className="bv-insight-industry">{industry.name}</div>
            <div className="bv-insight-blurb">{industry.blurb}</div>
          </div>
          <div className="bv-insight-pct">
            <div className="bv-insight-pct-num">{pct}<span>%</span></div>
            <div className="bv-insight-pct-label">composed</div>
          </div>
        </div>
        <div className="bv-progress">
          <div className="bv-progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="bv-insight-stages">
        {stages.map((s, i) => {
          const stagePicks = picks.filter(p => p.stageId === s.id);
          const stageTotal = industry.stages[s.id].length;
          const state = i < stageIdx ? "done" : i === stageIdx ? "active" : "todo";
          return (
            <div key={s.id} className={`bv-insight-stage bv-insight-stage-${state}`}>
              <div className="bv-insight-stage-head">
                <span className="bv-insight-stage-num">0{i + 1}</span>
                <div className="bv-insight-stage-meta">
                  <div className="bv-insight-stage-name">{s.name}</div>
                  <div className="bv-insight-stage-sub">{s.title}</div>
                </div>
                <span className="bv-insight-stage-count">{stagePicks.length}/{stageTotal}</span>
              </div>
              <div className="bv-insight-stage-chips">
                {stagePicks.map((p, idx) => (
                  <span key={idx} className="bv-chip bv-chip-reveal">
                    <span className="bv-chip-dot" aria-hidden="true"></span>
                    {p.tag}
                  </span>
                ))}
                {state === "active" && stagePicks.length < stageTotal && (
                  <span className="bv-chip bv-chip-pending">
                    <span className="bv-chip-spin" aria-hidden="true"></span>
                    Listening…
                  </span>
                )}
                {state === "todo" && (
                  <span className="bv-chip bv-chip-todo">— pending</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bv-insight-foot">
        <div className="bv-insight-foot-row">
          <span className="bv-mono-label">SIGNAL STRENGTH</span>
          <span className="bv-mono-label">{completed} of {totalSteps} inputs</span>
        </div>
        <div className="bv-bars">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <span key={i} className={`bv-bar ${i < completed ? "bv-bar-on" : ""}`} />
          ))}
        </div>
        <div className="bv-insight-foot-note">
          Your snapshot will include opportunity areas, an ROI band, and three concrete next steps tailored to {industry.name}.
        </div>
      </div>
    </aside>
  );
}

Object.assign(window, { ChatPane, InsightPanel, StageStepper, MessageRow, TypingIndicator, OptionList });
