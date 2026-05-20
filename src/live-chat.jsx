// live-chat.jsx — the heart of the experience.
// Each stage runs as: decision → AI thinking (visible) → insights (formatted)
// Builds the snapshot live in a side panel.

const { useState: useStateLC, useEffect: useEffectLC, useRef: useRefLC, useMemo: useMemoLC } = React;

function LiveJourney({ industry, onComplete, onRestart }) {
  const STAGES = window.LIVE_JOURNEY.STAGES;
  const SYSTEM = window.LIVE_JOURNEY.SYSTEM;

  // log of turns: each is { stage, pick, thinking, content, parsed, image, stats }
  const [turns, setTurns] = useStateLC([]);
  const [stageIdx, setStageIdx] = useStateLC(0);
  const [running, setRunning] = useStateLC(false);
  const [done, setDone] = useStateLC(false);
  const [enableThinking, setEnableThinking] = useStateLC(false);

  const scrollRef = useRefLC(null);

  useEffectLC(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight + 1000;
  }, [turns, running]);

  async function handlePick(option) {
    if (running) return;
    setRunning(true);

    const stage = STAGES[stageIdx];

    // Build picks history including this one for prompt context
    const prevPicks = turns.map(t => ({ stageName: t.stage.name, label: t.pick.label, tag: t.pick.tag }));
    const allPicks = [...prevPicks, { stageName: stage.name, label: option.label, tag: option.tag }];

    const { user, image: needsImage, maxNewTokens } = stage.buildPrompt({ industry, picks: allPicks });

    let raw;
    if (needsImage) {
      raw = await window.BVLLM.loadImage(industry.image.src);
    }

    // Create a turn entry we will progressively update.
    const turnIdx = turns.length;
    const initial = {
      stage,
      pick: option,
      thinking: "",
      content: "",
      parsed: null,
      image: needsImage ? industry.image : null,
      stats: null,
    };
    setTurns(t => [...t, initial]);

    function patch(updater) {
      setTurns(t => {
        const copy = t.slice();
        copy[turnIdx] = updater(copy[turnIdx] || initial);
        return copy;
      });
    }

    try {
      await window.BVLLM.generate({
        system: SYSTEM,
        user,
        image: raw || null,
        enableThinking,
        maxNewTokens: enableThinking ? maxNewTokens : Math.min(800, maxNewTokens),
        onThinking: (tok) => patch(p => ({ ...p, thinking: p.thinking + tok })),
        onContent: (tok) => patch(p => ({ ...p, content: p.content + tok })),
        onStats: (stats) => patch(p => ({ ...p, stats })),
      });
    } catch (err) {
      console.error(err);
      patch(p => ({ ...p, content: (p.content || "") + "\n\n[Generation error: " + (err.message || err) + "]" }));
    }

    // Parse final content for structured display
    setTurns(t => {
      const copy = t.slice();
      const turn = copy[turnIdx];
      if (turn) {
        const trimmed = (turn.content || "").trim();
        let parsed = trimmed && stage.parse ? stage.parse(trimmed) : [];
        const incomplete = !parsed || parsed.length === 0;
        copy[turnIdx] = { ...turn, parsed: parsed || [], incomplete };
      }
      return copy;
    });

    setRunning(false);

    // Advance
    const nextIdx = stageIdx + 1;
    if (nextIdx < STAGES.length) {
      setStageIdx(nextIdx);
    } else {
      setDone(true);
    }
  }

  function viewSnapshot() {
    onComplete(turns);
  }

  const currentStage = STAGES[stageIdx];

  return (
    <section className="lv-journey" data-screen-label="LV 03 Journey">
      <div className="lv-journey-grid">

        <div className="lv-journey-main">
          <div className="lv-journey-head">
            <button className="lv-back" onClick={onRestart}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M11 7H3m0 0 3.5-3.5M3 7l3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Change industry
            </button>
            <div className="lv-journey-head-row">
              <div className="lv-journey-head-ident">
                <span className="lv-journey-ident-mark"><LiveMark /></span>
                <div>
                  <div className="lv-journey-ident-name">Helix AI · Qwen 3.5</div>
                  <div className="lv-journey-ident-sub">{industry.name} · in-browser</div>
                </div>
              </div>
              <ThinkingSwitch enabled={enableThinking} onChange={setEnableThinking} disabled={running} />
            </div>
            <Stepper stages={STAGES} stageIdx={stageIdx} done={done} />
          </div>

          <div className="lv-journey-scroll" ref={scrollRef}>
            <div className="lv-journey-stream">
              <IntroTurn industry={industry} />
              {turns.map((t, i) => (
                <CompletedTurn key={i} turn={t} isLast={i === turns.length - 1 && !running && !done} />
              ))}
              {!running && !done && (
                <DecisionPrompt
                  stage={currentStage}
                  industry={industry}
                  onPick={handlePick}
                />
              )}
              {done && (
                <FinaleCard onView={viewSnapshot} />
              )}
            </div>
          </div>
        </div>

        <SnapshotPanel industry={industry} stages={STAGES} stageIdx={stageIdx} turns={turns} done={done} />
      </div>
    </section>
  );
}

function Stepper({ stages, stageIdx, done }) {
  return (
    <div className="lv-stepper">
      {stages.map((s, i) => {
        const active = !done && i === stageIdx;
        const past = done || i < stageIdx;
        return (
          <div key={s.id} className={`lv-step ${active ? "lv-step-active" : ""} ${past ? "lv-step-done" : ""}`}>
            <span className="lv-step-num">{past ? "✓" : s.num}</span>
            <span className="lv-step-name">{s.name}</span>
          </div>
        );
      })}
    </div>
  );
}

function IntroTurn({ industry }) {
  return (
    <div className="lv-turn lv-turn-intro">
      <div className="lv-turn-ai">
        <span className="lv-turn-ai-avatar"><LiveMark /></span>
        <div className="lv-bubble lv-bubble-ai">
          <p>
            Hi — I'm Helix AI. I'll be running entirely in your browser through these four short stages.
          </p>
          <p>
            We'll work on a real {industry.name} scenario together. At each step you'll see me <em>think</em>,
            then write down what I've concluded. You'll watch the process, not just the answer.
          </p>
        </div>
      </div>
    </div>
  );
}

function DecisionPrompt({ stage, industry, onPick }) {
  const options = stage.decision.options(industry);
  return (
    <div className="lv-turn lv-turn-decision">
      <div className="lv-stage-header">
        <span className="lv-mono-label">STAGE {stage.num} · {stage.name.toUpperCase()}</span>
        <h2>{stage.title}</h2>
        <p>{stage.sub}</p>
      </div>

      {stage.id === "operations" && (
        <div className="lv-artifact">
          <img src={industry.image.src} alt="Artifact for AI to analyse" />
          <div className="lv-artifact-meta">
            <span className="lv-mono-label">ARTIFACT</span>
            <p>{industry.image.caption}</p>
          </div>
        </div>
      )}

      <div className="lv-opts">
        <span className="lv-mono-label">{stage.decision.label}</span>
        <div className="lv-opts-grid">
          {options.map((o, i) => (
            <button key={i} className="lv-opt" onClick={() => onPick(o)}>
              <span className="lv-opt-letter">{String.fromCharCode(65 + i)}</span>
              <span className="lv-opt-label">{o.label}</span>
              <span className="lv-opt-tag">{o.tag}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function CompletedTurn({ turn, isLast }) {
  return (
    <div className="lv-turn">
      <div className="lv-turn-user">
        <div className="lv-bubble lv-bubble-user">
          <span className="lv-mono-label">YOUR CHOICE</span>
          <p>{turn.pick.label}</p>
        </div>
      </div>

      {turn.image && (
        <div className="lv-turn-artifact">
          <img src={turn.image.src} alt="" />
          <div>
            <span className="lv-mono-label">ATTACHED FOR MULTIMODAL ANALYSIS</span>
            <p>{turn.image.caption}</p>
          </div>
        </div>
      )}

      <div className="lv-turn-ai">
        <span className="lv-turn-ai-avatar"><LiveMark /></span>
        <div className="lv-turn-ai-body">
          <ThinkingBlock text={turn.thinking} isStreaming={isLast && !turn.parsed} />
          <InsightBlock turn={turn} />
        </div>
      </div>
    </div>
  );
}

function ThinkingBlock({ text, isStreaming }) {
  const [open, setOpen] = useStateLC(false);
  const isLive = !!isStreaming && !!text && !text.includes("</think>");

  // Auto-expand while streaming so users can watch the model think live.
  useEffectLC(() => {
    if (isLive) setOpen(true);
    if (!isLive && open) {
      // collapse a moment after streaming ends
      const t = setTimeout(() => setOpen(false), 800);
      return () => clearTimeout(t);
    }
  }, [isLive]);

  if (!text) return null;

  return (
    <div className={`lv-thinking ${open ? "lv-thinking-open" : "lv-thinking-closed"} ${isLive ? "lv-thinking-live" : ""}`}>
      <button className="lv-thinking-toggle" onClick={() => setOpen(o => !o)}>
        <span className="lv-thinking-chevron">{open ? "▼" : "▶"}</span>
        <span className="lv-mono-label">{isLive ? "THINKING…" : "THINKING (TAP TO EXPAND)"}</span>
        {isLive && <span className="lv-thinking-spinner" />}
      </button>
      {open && (
        <div className="lv-thinking-body">
          {text}
          {isLive && <span className="lv-caret" />}
        </div>
      )}
    </div>
  );
}

function InsightBlock({ turn }) {
  const { stage, content, parsed, stats, incomplete } = turn;
  const hasParsed = parsed && parsed.length > 0;
  const isStreaming = content && !parsed;

  if (incomplete) {
    return (
      <div className="lv-insight">
        <div className="lv-incomplete">
          <span className="lv-mono-label">MODEL DIDN'T FINALISE</span>
          <p>The model spent its budget reasoning (visible above) but didn't produce a clean answer in time. Try the larger 2B model for a sharper output here, or move on — this stage will show as incomplete in the snapshot.</p>
        </div>
        {stats && (
          <div className="lv-stats">
            <span className="lv-mono-label">{stats.tokens} TOKENS · {stats.tps.toFixed(1)} TOK/S · {stats.elapsed.toFixed(1)}S</span>
          </div>
        )}
      </div>
    );
  }

  if (!content && !hasParsed) return null;

  return (
    <div className="lv-insight">
      {!hasParsed && isStreaming && (
        <div className="lv-bubble lv-bubble-ai lv-bubble-streaming">{content}<span className="lv-caret" /></div>
      )}
      {hasParsed && (
        <div className={`lv-insight-cards lv-insight-${stage.presentAs}`}>
          {parsed.map((item, i) => (
            <div key={i} className="lv-insight-card">
              {item.title && <div className="lv-insight-card-title">{item.title}</div>}
              {item.body && <div className="lv-insight-card-body">{item.body}</div>}
            </div>
          ))}
        </div>
      )}
      {stats && (
        <div className="lv-stats">
          <span className="lv-mono-label">{stats.tokens} TOKENS · {stats.tps.toFixed(1)} TOK/S · {stats.elapsed.toFixed(1)}S</span>
        </div>
      )}
    </div>
  );
}

function FinaleCard({ onView }) {
  return (
    <div className="lv-turn lv-turn-finale">
      <div className="lv-turn-ai">
        <span className="lv-turn-ai-avatar"><LiveMark /></span>
        <div className="lv-bubble lv-bubble-ai">
          <p>That's all four stages. I've gathered what I learned into a snapshot you can take with you.</p>
        </div>
      </div>
      <div className="lv-finale-cta">
        <button className="lv-btn-primary" onClick={onView}>
          See your AI Opportunity Snapshot
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}

function SnapshotPanel({ industry, stages, stageIdx, turns, done }) {
  const total = stages.length;
  const completed = turns.length;
  const pct = Math.round((completed / total) * 100);

  return (
    <aside className="lv-side">
      <div className="lv-side-head">
        <span className="lv-mono-label">LIVE · BUILDING YOUR SNAPSHOT</span>
        <div className="lv-side-title-row">
          <div>
            <div className="lv-side-title">{industry.name}</div>
            <div className="lv-side-sub">{industry.blurb}</div>
          </div>
          <div className="lv-side-pct">
            <div className="lv-side-pct-num">{pct}<span>%</span></div>
            <div className="lv-mono-label">COMPOSED</div>
          </div>
        </div>
        <div className="lv-progress">
          <div className="lv-progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="lv-side-stages">
        {stages.map((s, i) => {
          const turn = turns[i];
          const active = !done && i === stageIdx;
          const past = !!turn;
          return (
            <div key={s.id} className={`lv-side-stage ${active ? "is-active" : ""} ${past ? "is-done" : ""}`}>
              <div className="lv-side-stage-head">
                <span className="lv-side-stage-num">{s.num}</span>
                <div>
                  <div className="lv-side-stage-name">{s.name}</div>
                  <div className="lv-side-stage-title">{s.title}</div>
                </div>
              </div>
              <div className="lv-side-stage-body">
                {turn ? (
                  <>
                    <span className="lv-chip">{turn.pick.tag}: {turn.pick.label}</span>
                    {turn.incomplete ? (
                      <span className="lv-side-incomplete">Model didn't finalise.</span>
                    ) : (
                      (turn.parsed || []).slice(0, 3).map((p, j) => (
                        <div key={j} className="lv-side-snippet">
                          {p.title && <span className="lv-side-snippet-title">{p.title}</span>}
                          {p.body && <span className="lv-side-snippet-body">{p.body}</span>}
                        </div>
                      ))
                    )}
                  </>
                ) : active ? (
                  <span className="lv-chip lv-chip-pending"><span className="lv-chip-spin" /> Awaiting decision…</span>
                ) : (
                  <span className="lv-chip lv-chip-todo">— pending</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

Object.assign(window, { LiveJourney });

function ThinkingSwitch({ enabled, onChange, disabled }) {
  return (
    <button
      type="button"
      className={`lv-thinking-switch ${enabled ? "is-on" : "is-off"}`}
      aria-pressed={enabled}
      disabled={disabled}
      onClick={() => onChange(!enabled)}
      title={enabled
        ? "Thinking ON — model reasons step-by-step before answering"
        : "Thinking OFF — model answers directly, much faster"}
    >
      <span className="lv-switch-track">
        <span className="lv-switch-thumb" />
      </span>
      <span className="lv-switch-content">
        <span className="lv-switch-label">Thinking</span>
        <span className="lv-switch-state">{enabled ? "ON" : "OFF"}</span>
      </span>
    </button>
  );
}

window.ThinkingSwitch = ThinkingSwitch;
