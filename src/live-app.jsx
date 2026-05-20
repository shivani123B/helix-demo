// live-app.jsx — top-level app for the AI Live experience.

const { useState: useStateLA, useEffect: useEffectLA } = React;

const LIVE_TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "accent": "#2c5cff"
}/*EDITMODE-END*/;

const LIVE_ACCENTS = ["#2c5cff", "#0a0a0b", "#0e8f6e", "#9b5cff"];

function LiveApp() {
  const [t, setTweak] = useTweaks(LIVE_TWEAK_DEFAULTS);
  const [route, setRoute] = useStateLA({ name: "loader" });

  useEffectLA(() => {
    const r = document.documentElement;
    r.setAttribute("data-theme", t.theme);
    r.style.setProperty("--lv-accent", t.accent);
    r.style.setProperty("--lv-accent-soft", hexAlphaLive(t.accent, t.theme === "dark" ? 0.16 : 0.08));
    r.style.setProperty("--lv-accent-line", hexAlphaLive(t.accent, t.theme === "dark" ? 0.34 : 0.20));
  }, [t.theme, t.accent]);

  function onReady() { setRoute({ name: "industry" }); }
  function onPickIndustry(id) {
    const ind = window.LIVE_JOURNEY.INDUSTRIES[id];
    setRoute({ name: "journey", industry: ind });
  }
  function onComplete(turns) {
    setRoute({ name: "snapshot", industry: route.industry, turns });
  }
  function onRestart() {
    // model stays loaded — go back to industry select
    setRoute({ name: "industry" });
  }

  return (
    <>
      <LiveHeader route={route} onRestart={onRestart} />
      <main>
        {route.name === "loader"   && <Loader onReady={onReady} />}
        {route.name === "industry" && <LiveIndustrySelect onPick={onPickIndustry} />}
        {route.name === "journey"  && <LiveJourney industry={route.industry} onComplete={onComplete} onRestart={onRestart} />}
        {route.name === "snapshot" && <LiveSnapshot industry={route.industry} turns={route.turns} onRestart={() => setRoute({ name: "loader" })} onPickAnother={onRestart} />}
      </main>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Appearance">
          <TweakRadio label="Theme"
            value={t.theme}
            options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
            onChange={v => setTweak("theme", v)} />
          <TweakColor label="Accent" value={t.accent} options={LIVE_ACCENTS}
            onChange={v => setTweak("accent", v)} />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

function LiveHeader({ route, onRestart }) {
  return (
    <header className="lv-header">
      <div className="lv-brand">
        <span className="lv-brand-mark"><LiveMark /></span>
        <span className="lv-brand-name">Helix</span>
        <span className="lv-brand-sep">/</span>
        <span className="lv-brand-product">AI Live</span>
      </div>
      <div className="lv-header-right">
        <span className="lv-header-meta">Running locally · Qwen 3.5 · WebGPU</span>
        {route.name !== "loader" && (
          <button className="lv-link-btn" onClick={onRestart}>Restart</button>
        )}
      </div>
    </header>
  );
}

function hexAlphaLive(hex, alpha) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return `rgba(44,92,255,${alpha})`;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 0xff, g = (n >> 8) & 0xff, b = n & 0xff;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

ReactDOM.createRoot(document.getElementById("root")).render(<LiveApp />);
