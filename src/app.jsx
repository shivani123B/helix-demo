// App shell — routes between Hero / IndustrySelect / ChatExperience / Snapshot.
// Wires Tweaks (theme, motion, accent color).

const { useState: useStateApp, useEffect: useEffectApp } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "motion": "medium",
  "accent": "#2c5cff"
}/*EDITMODE-END*/;

const ACCENT_SWATCHES = [
  "#2c5cff", // signature electric blue
  "#0a0a0b", // ink (mono)
  "#0e8f6e", // confident green
  "#9b5cff", // violet
];

function App() {
  const t = useTweaks(TWEAK_DEFAULTS);
  const tweak = t[0];
  const setTweak = t[1];

  const [route, setRoute] = useStateApp({ name: "hero" });

  // Apply theme + motion + accent to root
  useEffectApp(() => {
    const r = document.documentElement;
    r.setAttribute("data-theme", tweak.theme);
    r.classList.remove("bv-motion-low", "bv-motion-medium", "bv-motion-high");
    r.classList.add(`bv-motion-${tweak.motion}`);
    r.style.setProperty("--bv-accent", tweak.accent);
    // accent-soft / accent-line are alpha-blended via CSS color-mix where supported.
    r.style.setProperty("--bv-accent-soft", hexAlpha(tweak.accent, tweak.theme === "dark" ? 0.16 : 0.08));
    r.style.setProperty("--bv-accent-line", hexAlpha(tweak.accent, tweak.theme === "dark" ? 0.34 : 0.20));
  }, [tweak.theme, tweak.motion, tweak.accent]);

  function start() { setRoute({ name: "industry" }); }
  function backHero() { setRoute({ name: "hero" }); }
  function pickIndustry(id) { setRoute({ name: "chat", industryId: id }); }
  function backIndustry() { setRoute({ name: "industry" }); }
  function complete(picks) { setRoute({ name: "snapshot", industryId: route.industryId, picks }); }
  function restart() { setRoute({ name: "hero" }); }

  const showRestart = route.name !== "hero";

  return (
    <>
      <ChromeHeader onRestart={restart} showRestart={showRestart} />
      <main>
        {route.name === "hero"     && <Hero onStart={start} />}
        {route.name === "industry" && <IndustrySelect onPick={pickIndustry} onBack={backHero} />}
        {route.name === "chat"     && (
          <ChatExperience
            key={route.industryId}
            industryId={route.industryId}
            motion={tweak.motion}
            onComplete={complete}
            onBack={backIndustry}
          />
        )}
        {route.name === "snapshot" && (
          <Snapshot
            industryId={route.industryId}
            picks={route.picks}
            motion={tweak.motion}
            onRestart={restart}
          />
        )}
      </main>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Theme">
          <TweakRadio
            label="Mode"
            value={tweak.theme}
            options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
            onChange={v => setTweak("theme", v)}
          />
          <TweakColor
            label="Accent"
            value={tweak.accent}
            options={ACCENT_SWATCHES}
            onChange={v => setTweak("accent", v)}
          />
        </TweakSection>
        <TweakSection label="Motion">
          <TweakRadio
            label="Intensity"
            value={tweak.motion}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Med" },
              { value: "high", label: "High" },
            ]}
            onChange={v => setTweak("motion", v)}
          />
        </TweakSection>
        <TweakSection label="Demo controls">
          <TweakButton label="Skip to snapshot (Retail demo)" onClick={() => {
            const STAGES = window.JOURNEY.STAGES;
            const ind = window.JOURNEY.INDUSTRIES.retail;
            const picks = [];
            STAGES.forEach(s => {
              ind.stages[s.id].forEach((step, idx) => {
                const opt = step.options[0];
                picks.push({ stageId: s.id, stageName: s.name, stepIdx: idx, label: opt.label, tag: opt.tag });
              });
            });
            setRoute({ name: "snapshot", industryId: "retail", picks });
          }} />
          <TweakButton label="Restart journey" onClick={restart} />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

// Small helper: convert hex to rgba with alpha. Safe for #rrggbb hex strings.
function hexAlpha(hex, alpha) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return `rgba(44,92,255,${alpha})`;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 0xff, g = (n >> 8) & 0xff, b = n & 0xff;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
