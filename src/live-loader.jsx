// live-loader.jsx — model loader UI with download progress.

const { useState: useStateLL, useEffect: useEffectLL, useRef: useRefLL } = React;

function Loader({ onReady, onError }) {
  const [phase, setPhase] = useStateLL("idle"); // idle | checking | loading | ready | error
  const [phaseLabel, setPhaseLabel] = useStateLL("");
  const [files, setFiles] = useStateLL([]);
  const [error, setError] = useStateLL(null);
  const startedRef = useRefLL(false);
  const models = (window.BVLLM_MODELS || []);
  const [modelId, setModelId] = useStateLL(models[0]?.id || "");

  // Try cache check: if model already loaded in memory (returning to screen)
  useEffectLL(() => {
    if (window.BVLLM && window.BVLLM.loaded) {
      onReady();
    }
  }, []);

  async function begin() {
    if (startedRef.current) return;
    startedRef.current = true;
    setPhase("checking");
    setPhaseLabel("Checking your browser…");

    const issue = await window.BVLLM.checkSupport();
    if (issue) {
      setPhase("error");
      setError(issue);
      onError && onError(issue);
      return;
    }

    setPhase("loading");
    setPhaseLabel("Initialising");

    try {
      await window.BVLLM.load({
        modelId,
        onPhase: (label) => setPhaseLabel(label),
        onProgress: ({ files }) => setFiles([...files]),
      });
      setPhaseLabel("Ready");
      setPhase("ready");
      setTimeout(onReady, 450);
    } catch (err) {
      console.error(err);
      setPhase("error");
      setError(err.message || String(err));
      onError && onError(err);
    }
  }

  // Aggregate progress
  const totalBytes = files.reduce((s, f) => s + (f.total || 0), 0);
  const loadedBytes = files.reduce((s, f) => s + (f.loaded || 0), 0);
  const aggregatePct = totalBytes > 0
    ? Math.min(100, Math.round((loadedBytes / totalBytes) * 100))
    : 0;

  return (
    <section className="lv-loader" data-screen-label="LV 01 Loader">
      <div className="lv-loader-card">
        <div className="lv-loader-mark">
          <LiveMark />
        </div>

        <div className="lv-loader-head">
          <span className="lv-mono-label">QWEN 3.5 · THINKING · RUNS LOCALLY IN YOUR BROWSER</span>
          <h1>Helix. The AI ecosystem for the enterprise of the future.</h1>
          <p>
            Before we start, we'll load the model into your browser. After this first download
            it's cached — future visits skip straight to the experience. Nothing you do or upload
            leaves this tab.
          </p>
        </div>

        {phase === "idle" && (
          <div className="lv-loader-actions">
            <div className="lv-model-picker">
              <span className="lv-mono-label">CHOOSE A MODEL</span>
              <div className="lv-model-grid">
                {models.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`lv-model-card ${modelId === m.id ? "is-selected" : ""}`}
                    onClick={() => setModelId(m.id)}
                  >
                    <div className="lv-model-card-head">
                      <span className="lv-model-card-name">{m.name}</span>
                      <span className="lv-model-card-radio" aria-hidden="true">
                        <span className="lv-model-card-radio-dot" />
                      </span>
                    </div>
                    <div className="lv-model-card-meta">
                      <span>{m.size}</span>
                      <span className="lv-mono-label">{m.speed}</span>
                    </div>
                    <div className="lv-model-card-desc">{m.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <button className="lv-btn-primary" onClick={begin} disabled={!modelId}>
              Load the model & begin
              <ArrowRight />
            </button>
            <ul className="lv-loader-specs">
              <li><span>Runtime</span><span>WebGPU · in-browser</span></li>
              <li><span>Selected</span><span>{models.find(m => m.id === modelId)?.name || "—"}</span></li>
              <li><span>First load</span><span>{models.find(m => m.id === modelId)?.size || "—"}</span></li>
              <li><span>Subsequent</span><span>cached, instant</span></li>
            </ul>
          </div>
        )}

        {(phase === "checking" || phase === "loading" || phase === "ready") && (
          <div className="lv-loader-progress">
            <div className="lv-loader-progress-row">
              <span className="lv-mono-label">{phase === "ready" ? "READY" : phaseLabel.toUpperCase()}</span>
              <span className="lv-mono-label">{aggregatePct}%</span>
            </div>
            <div className="lv-progress">
              <div className="lv-progress-fill" style={{ width: `${aggregatePct}%` }} />
            </div>

            <div className="lv-loader-files">
              {files.slice(-6).map((f) => (
                <div key={f.file} className="lv-loader-file">
                  <span className="lv-loader-file-name">{shortName(f.file)}</span>
                  <span className="lv-loader-file-meta">
                    {fmtBytes(f.loaded)} / {fmtBytes(f.total)}
                  </span>
                  <div className="lv-loader-file-bar">
                    <div className="lv-loader-file-bar-fill" style={{ width: `${Math.round(f.progress || 0)}%` }} />
                  </div>
                </div>
              ))}
              {files.length === 0 && (
                <div className="lv-loader-file lv-loader-file-empty">
                  <span className="lv-loader-file-name">Preparing…</span>
                </div>
              )}
            </div>

            {phase === "ready" && (
              <div className="lv-loader-ready">
                <span className="lv-pulse-dot" /> Model loaded — opening the experience…
              </div>
            )}
          </div>
        )}

        {phase === "error" && (
          <div className="lv-loader-error">
            <div className="lv-mono-label" style={{ color: "var(--lv-red)" }}>UNABLE TO LOAD</div>
            <p>{error}</p>
            <p className="lv-loader-error-help">
              This experience needs a browser with <strong>WebGPU</strong> — currently Chrome 113+, Edge 113+,
              or recent Chromium-based browsers on a machine with a supported GPU.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function LiveMark() {
  return (
    <svg width="44" height="44" viewBox="0 0 32 32" fill="none">
      <circle cx="16" cy="16" r="14" stroke="currentColor" strokeOpacity="0.18" />
      <circle cx="16" cy="16" r="9.5" stroke="currentColor" strokeOpacity="0.32" />
      <circle cx="16" cy="16" r="4.5" fill="currentColor" />
      <path d="M5 22 L27 10" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3 7h8m0 0L7.5 3.5M11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function shortName(p) {
  if (!p) return "";
  const parts = p.split("/");
  return parts.slice(-2).join("/");
}

function fmtBytes(n) {
  if (!n) return "—";
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + " KB";
  if (n < 1024 * 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + " MB";
  return (n / 1024 / 1024 / 1024).toFixed(2) + " GB";
}

Object.assign(window, { Loader, LiveMark, ArrowRight });
