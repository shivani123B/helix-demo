// Chat experience: left = conversation, right = live insight panel composing the snapshot.

const { useState: useStateChat, useEffect: useEffectChat, useRef: useRefChat, useMemo } = React;

// Simulated typing delay (scaled by motion intensity)
function delayFor(text, motion) {
  const base = 380 + Math.min(900, text.length * 14);
  if (motion === "low") return Math.min(280, base * 0.35);
  if (motion === "high") return base * 1.05;
  return base * 0.7;
}

function ChatExperience({ industryId, onComplete, onBack, motion }) {
  const industry = window.JOURNEY.INDUSTRIES[industryId];
  const STAGES = window.JOURNEY.STAGES;

  // log of rendered messages: { role: 'ai'|'user', text, stage, kind }
  const [log, setLog] = useStateChat([]);
  const [typing, setTyping] = useStateChat(false);
  const [stageIdx, setStageIdx] = useStateChat(0);
  const [stepIdx, setStepIdx] = useStateChat(0);
  const [picks, setPicks] = useStateChat([]); // { stageId, stepIdx, label, tag }
  const [awaiting, setAwaiting] = useStateChat(null); // current step object
  const [done, setDone] = useStateChat(false);

  const scrollRef = useRefChat(null);
  const sequenceTok = useRefChat(0);

  // Auto-scroll on log changes
  useEffectChat(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [log, typing, awaiting]);

  // Initial intro sequence on mount
  useEffectChat(() => {
    sequenceTok.current += 1;
    const tok = sequenceTok.current;
    const run = async () => {
      await pushAi(industry.opener, "intro", tok);
      await pushAi(
        `We'll move through four short stages. Each click sharpens your AI Opportunity Snapshot in the panel on the right.`,
        "intro", tok,
      );
      // start first stage
      announceStage(0, tok);
    };
    run();
    // eslint-disable-next-line
  }, [industryId]);

  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  async function pushAi(text, kind, tok) {
    setTyping(true);
    await wait(delayFor(text, motion));
    if (sequenceTok.current !== tok) return;
    setTyping(false);
    setLog(l => [...l, { role: "ai", text, kind }]);
    await wait(motion === "low" ? 80 : motion === "high" ? 280 : 180);
  }

  async function announceStage(idx, tok) {
    const stage = STAGES[idx];
    setLog(l => [...l, { role: "system", text: `Stage ${idx + 1} · ${stage.name}`, sub: stage.title, kind: "stage-divider" }]);
    await wait(motion === "low" ? 120 : 320);
    const step = industry.stages[stage.id][0];
    await pushAi(step.ai, "question", tok);
    if (sequenceTok.current !== tok) return;
    setStageIdx(idx);
    setStepIdx(0);
    setAwaiting(step);
  }

  async function handlePick(opt) {
    if (!awaiting) return;
    const tok = ++sequenceTok.current;
    const stage = STAGES[stageIdx];
    setAwaiting(null);

    // user bubble
    setLog(l => [...l, { role: "user", text: opt.label }]);
    setPicks(p => [...p, { stageId: stage.id, stageName: stage.name, stepIdx, label: opt.label, tag: opt.tag }]);

    await wait(motion === "low" ? 80 : 220);
    // AI ack
    await pushAi(opt.ack, "ack", tok);
    if (sequenceTok.current !== tok) return;

    // next step within stage
    const steps = industry.stages[stage.id];
    const nextStep = stepIdx + 1;
    if (nextStep < steps.length) {
      const step = steps[nextStep];
      await pushAi(step.ai, "question", tok);
      if (sequenceTok.current !== tok) return;
      setStepIdx(nextStep);
      setAwaiting(step);
      return;
    }
    // next stage
    const nextStage = stageIdx + 1;
    if (nextStage < STAGES.length) {
      announceStage(nextStage, tok);
      return;
    }
    // finished
    await pushAi(`That's everything I needed. Composing your AI Opportunity Snapshot now…`, "outro", tok);
    if (sequenceTok.current !== tok) return;
    setDone(true);
    await wait(motion === "low" ? 250 : 750);
    onComplete(picks.concat([{ stageId: stage.id, stageName: stage.name, stepIdx, label: opt.label, tag: opt.tag }]));
  }

  return (
    <section className="bv-chat" data-screen-label="03 Chat Experience">
      <div className="bv-chat-grid">
        <ChatPane
          industry={industry}
          stages={STAGES}
          stageIdx={stageIdx}
          stepIdx={stepIdx}
          log={log}
          typing={typing}
          awaiting={awaiting}
          onPick={handlePick}
          onBack={onBack}
          scrollRef={scrollRef}
          done={done}
        />
        <InsightPanel
          industry={industry}
          stages={STAGES}
          stageIdx={stageIdx}
          stepIdx={stepIdx}
          picks={picks}
          done={done}
        />
      </div>
    </section>
  );
}

Object.assign(window, { ChatExperience });
