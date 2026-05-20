// Per-industry journey content. The LLM is the engine for every "thinking" moment.
//
// Each industry maps to one of the four demo images so the multimodal moment
// (stage 3) feels grounded in something a real business would care about.
//
// Prompt design notes (after 0.8B testing):
//  - Avoid bracket placeholders like "[name] — [benefit]"; small thinking
//    models loop on parsing the template instead of answering. Use a concrete
//    example line instead — they copy the shape.
//  - Keep prompts under ~60 words so the model converges quickly.
//  - Budget tokens generously (3500) — the thinking trace alone can run 1500+
//    on a 0.8B; the final answer needs headroom after </think>.

// Asset paths — when bundled standalone the page rewrites these via
// window.__resources. Fall back to the relative path for dev.
const _ASSET = (id, fallback) =>
  (typeof window !== "undefined" && window.__resources && window.__resources[id]) || fallback;

const INDUSTRIES = {
  retail: {
    id: "retail",
    name: "Retail",
    blurb: "Stores, supply chain, customer experience",
    accentRole: "Inventory quality, demand, personalization",
    image: { src: _ASSET("imgRetail", "assets/rotten_apples.jpeg"), caption: "Inbound goods inspection · QA station" },
    contextOneLine: "a national retailer with 200 stores and a central distribution centre",
  },
  banking: {
    id: "banking",
    name: "Banking & FinTech",
    blurb: "Retail banking, payments, expense management",
    accentRole: "Document workflows, advisory, fraud",
    image: { src: _ASSET("imgBanking", "assets/restaurant_bill.jpg"), caption: "Customer-submitted expense receipt" },
    contextOneLine: "a mid-market bank running a small-business expense app",
  },
  healthcare: {
    id: "healthcare",
    name: "Healthcare",
    blurb: "Providers, imaging, administrative load",
    accentRole: "Documentation, triage, imaging assistance",
    image: { src: _ASSET("imgHealthcare", "assets/broken_bone.jpg"), caption: "Hand radiograph · triage queue" },
    contextOneLine: "a regional hospital with an overloaded radiology queue",
  },
  manufacturing: {
    id: "manufacturing",
    name: "Manufacturing",
    blurb: "Warehouses, plant ops, supply chain",
    accentRole: "Inventory accuracy, quality, throughput",
    image: { src: _ASSET("imgManufacturing", "assets/warehouse_tray_with_labels.jpg"), caption: "Warehouse aisle · Level 2 picking bay" },
    contextOneLine: "a distribution operator with 12 warehouses and manual stock counts",
  },
};

// Short, direct system prompt. The model's chat template usually adds its own
// "be helpful" preface; we just narrow the role and the output style.
const SYSTEM = `You are an AI consultant. Be concise, practical, and grounded in real business operations. Write in plain text. Do not use markdown, asterisks, bullets, or headings unless the user explicitly asks for a list.`;

const DEFAULT_MAX_TOKENS = 3500;

const STAGES = [
  {
    id: "discovery",
    num: "01",
    name: "Discovery",
    title: "Where should we use AI first?",
    sub: "Surface the highest-leverage opportunities for this industry.",
    decision: {
      label: "Pick the goal that matters most right now",
      options: () => [
        { label: "Cut operating cost",             tag: "Cost" },
        { label: "Lift customer experience",       tag: "CX" },
        { label: "Reduce risk and quality issues", tag: "Risk" },
      ],
    },
    buildPrompt: ({ industry, picks }) => {
      const goal = picks[picks.length - 1].label;
      return {
        user:
`The business is ${industry.contextOneLine}. Their priority right now is to ${goal.toLowerCase()}.

Name 3 specific places this business should apply AI first. Write three lines, one idea per line.

Each line must use this shape: a short idea name, then an em dash, then one sentence of business impact.

Here is one example line, in the right shape:
Demand forecasting — Predicts store-level demand to cut excess stock and reduce markdowns.

Now write three lines for this business. No numbering, no preamble, no closing remarks.`,
        maxNewTokens: DEFAULT_MAX_TOKENS,
        image: false,
      };
    },
    parse: parseNameDashLines,
    presentAs: "opportunities",
  },

  {
    id: "readiness",
    num: "02",
    name: "Readiness",
    title: "How do we become AI-driven?",
    sub: "Reason about the organisation's posture, not just the tech.",
    decision: {
      label: "Pick the honest read on your data and team today",
      options: () => [
        { label: "Data is fragmented, teams are cautious",    tag: "Early" },
        { label: "Some data unified, leadership wants speed", tag: "Pragmatic" },
        { label: "Modern stack, ambitious AI roadmap",        tag: "Forward" },
      ],
    },
    buildPrompt: ({ industry, picks }) => {
      const goal = picks[0]?.label || "operational improvement";
      const posture = picks[picks.length - 1].label;
      return {
        user:
`The business is ${industry.contextOneLine}. Their goal is ${goal.toLowerCase()}. Their current posture: ${posture.toLowerCase()}.

In one short paragraph of three or four sentences, recommend the right first AI pilot for this organisation and explain why it suits their posture. Be concrete about the use case. Plain prose only.`,
        maxNewTokens: DEFAULT_MAX_TOKENS,
        image: false,
      };
    },
    parse: parseFirstParagraph,
    presentAs: "single-paragraph",
  },

  {
    id: "operations",
    num: "03",
    name: "Operations",
    title: "AI inside a real workflow",
    sub: "Watch the model reason on an actual operational artifact.",
    decision: {
      label: "Run the AI on this artifact",
      options: () => [
        { label: "Analyse this artifact with AI", tag: "Multimodal" },
      ],
    },
    buildPrompt: ({ industry }) => {
      const visionPrompts = {
        retail:
`This photo is from the inbound goods inspection station at a retail warehouse.

Look at the produce and answer briefly with three labelled lines, in this exact shape:

CONDITION: one sentence on the overall state of the produce
ISSUES: up to three specific problems you can see, separated by semicolons
ACTION: one sentence telling the inspector what to do next

Use those exact three labels. Plain text only.`,

        banking:
`This image is an expense receipt submitted in a small-business bank app.

Read what you can and answer briefly with four labelled lines, in this exact shape:

MERCHANT: name and type if visible
TOTAL: the most important amount on the receipt
CATEGORY: the best expense category for this receipt
NOTE: any field that is unclear or unreadable

Use those exact four labels. Plain text only.`,

        healthcare:
`You are an AI assistant supporting a clinician. You do not make diagnoses. The clinician confirms everything.

Look at this hand radiograph and answer briefly with three labelled lines, in this exact shape:

OBSERVATION: one sentence on what is visible
AREAS OF INTEREST: up to three features the clinician should review, separated by semicolons
TRIAGE: one sentence on whether this looks like it should be reviewed sooner rather than later, and why

Use those exact three labels. Plain text only. Always defer to the clinician.`,

        manufacturing:
`This photo is a warehouse aisle that operators use to confirm stock at a picking bay.

Look at the shelf and answer briefly with four labelled lines, in this exact shape:

LOCATION: any aisle, level, or bay label that is visible
ON SHELF: what is stored, briefly
COUNT: estimated visible unit count
ANOMALIES: anything missing, misaligned, or damaged, separated by semicolons

Use those exact four labels. Plain text only.`,
      };
      return { user: visionPrompts[industry.id], maxNewTokens: DEFAULT_MAX_TOKENS, image: true };
    },
    parse: parseLabelledLines,
    presentAs: "labelled",
  },

  {
    id: "growth",
    num: "04",
    name: "Growth",
    title: "AI for customers and revenue",
    sub: "Generate ideas, tailored to the journey so far.",
    decision: {
      label: "Pick the year-one outcome that matters most",
      options: () => [
        { label: "Higher customer retention",   tag: "Retention" },
        { label: "Faster speed-to-decision",    tag: "Speed" },
        { label: "New AI-powered revenue line", tag: "Revenue" },
      ],
    },
    buildPrompt: ({ industry, picks }) => {
      const outcome = picks[picks.length - 1].label;
      return {
        user:
`The business is ${industry.contextOneLine}. Their year-one outcome target is ${outcome.toLowerCase()}.

Name 3 customer-facing AI ideas that would move that outcome. Write three lines, one idea per line.

Each line must use this shape: a short idea name, then an em dash, then one sentence describing what the customer experiences and the business effect.

Here is one example line, in the right shape:
Smart receipts — Customers see auto-categorised expenses in-app, lifting engagement and saving service time.

Now write three lines for this business. No numbering, no preamble, no closing remarks.`,
        maxNewTokens: DEFAULT_MAX_TOKENS,
        image: false,
      };
    },
    parse: parseNameDashLines,
    presentAs: "opportunities",
  },
];

// ── Parsers ────────────────────────────────────────────────────────────────

function parseNameDashLines(raw) {
  if (!raw) return [];
  const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const items = [];
  for (const line of lines) {
    // strip leading numbering or bullet
    const stripped = line.replace(/^[\s]*(?:\d+[\.\)]|[-•*])\s*/, "");
    // split on em-dash / en-dash / " - " / " · " / ":" with following space
    const parts = stripped.split(/\s+[—–·]\s+|\s+-\s+|:\s+/);
    if (parts.length >= 2 && parts[0].length > 0 && parts[0].length < 80) {
      items.push({ title: parts[0].trim(), body: parts.slice(1).join(" — ").trim() });
    } else if (stripped.length > 10) {
      items.push({ title: "", body: stripped });
    }
    if (items.length >= 4) break;
  }
  return items;
}

function parseFirstParagraph(raw) {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const firstPara = trimmed.split(/\n\n+/)[0].trim();
  return [{ title: "", body: firstPara }];
}

function parseLabelledLines(raw) {
  if (!raw) return [];
  // Each labelled line is "LABEL: value" (or "1. LABEL: value"). Values may
  // continue on the next line if it does not look like another label.
  const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const items = [];
  const labelRe = /^(?:\d+[\.\)]\s*)?([A-Z][A-Z '\-\/&]+):\s*(.*)$/;
  for (const line of lines) {
    const m = labelRe.exec(line);
    if (m) {
      items.push({ title: m[1].trim(), body: m[2].trim() });
    } else if (items.length) {
      // continuation
      items[items.length - 1].body = (items[items.length - 1].body + " " + line).trim();
    }
  }
  return items;
}

window.LIVE_JOURNEY = { INDUSTRIES, STAGES, SYSTEM };
