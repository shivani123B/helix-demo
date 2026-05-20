// All journey content. Each industry → 4 stages → 2 steps → 3 options.
// 8 decisions total per run. Each option carries a `tag` (insight chip)
// and `ack` (AI's short acknowledgment).

const STAGES = [
  { id: "discovery", name: "Discovery",  title: "Where to use AI first",        sub: "Surface the highest-leverage opportunities" },
  { id: "readiness", name: "Readiness",  title: "Becoming AI-driven",            sub: "Org, data, and governance posture" },
  { id: "operations", name: "Operations", title: "AI inside real workflows",     sub: "Where models meet day-to-day operations" },
  { id: "growth",    name: "Growth",     title: "Engaging customers, growing",   sub: "Customer-facing AI and revenue impact" },
];

const INDUSTRIES = {
  retail: {
    id: "retail",
    name: "Retail",
    blurb: "Omnichannel commerce, merchandising, store ops",
    accent: "Personalization, demand, store experience",
    opener: "Retail is where AI shows up first in the customer's pocket and last in the warehouse. Let's find the gap with the most lift.",
    stages: {
      discovery: [
        {
          ai: "Looking at your retail business, where do you feel the biggest gap today?",
          options: [
            { label: "Customers don't get the right product at the right moment", tag: "Relevance gap", ack: "Right — relevance is the lever. Personalization done well moves AOV and retention together." },
            { label: "Inventory and demand are out of sync with reality",       tag: "Demand signal",  ack: "Classic. The cost is double: stockouts on hits, markdowns on misses. Forecasting upgrades pay back fast." },
            { label: "Online and store don't behave like one brand",            tag: "Channel unity",  ack: "Unifying signals across channels is where most retailers find a quick double-digit lift." },
          ],
        },
        {
          ai: "And what slows you down most when you try to fix things?",
          options: [
            { label: "Data is fragmented across systems",            tag: "Data foundation",   ack: "Expected. We usually start with a thin data product layer rather than a full re-platform." },
            { label: "Teams don't have time to act on insight",     tag: "Activation gap",    ack: "Insight without action is the silent killer. We design for the workflow first, model second." },
            { label: "We can pilot, but we can't scale what works", tag: "Scale velocity",    ack: "The 'pilot purgatory' problem. Solvable with a clear operating model." },
          ],
        },
      ],
      readiness: [
        {
          ai: "Honest read — how mature is your data foundation right now?",
          options: [
            { label: "Mostly raw, lives in silos",                tag: "Foundation: early",  ack: "Got it. We'll sequence quick wins on top of a thin foundation, in parallel with deeper work." },
            { label: "Warehouse exists, governance is light",     tag: "Foundation: mid",    ack: "Common spot. Governance becomes the unlock for scale." },
            { label: "Modern stack, ready to layer AI on top",    tag: "Foundation: ready",  ack: "Strong starting point. We can move directly to high-value use cases." },
          ],
        },
        {
          ai: "Where should leadership focus its energy first?",
          options: [
            { label: "Stand up an AI Center of Excellence",       tag: "AI CoE",             ack: "Good for repeatability. We typically pair it with embedded pods in lines of business." },
            { label: "Upskill operating teams in-place",          tag: "In-place upskilling", ack: "The fastest path to AI fluency where the work actually happens." },
            { label: "Partner-led rollout, then internalize",     tag: "Partner-led",        ack: "Pragmatic. You get speed now and capability over time." },
          ],
        },
      ],
      operations: [
        {
          ai: "Which workflow would create the most lift if AI ran the first pass?",
          options: [
            { label: "Merch and assortment planning",       tag: "Assortment AI",   ack: "High-impact. Buyers stop staring at spreadsheets and start editing recommendations." },
            { label: "Demand forecasting and replenishment", tag: "Demand AI",       ack: "Margin lift shows up in weeks, not quarters." },
            { label: "Pricing and promo optimization",      tag: "Pricing AI",      ack: "Often the fastest measurable ROI in retail." },
          ],
        },
        {
          ai: "Inside the store experience, where should AI sit?",
          options: [
            { label: "Assisted selling copilot for associates", tag: "Associate copilot", ack: "Associates love it when it saves them clicks. Adoption is the whole game." },
            { label: "Shelf intelligence and loss prevention",  tag: "Shelf vision",      ack: "Computer vision pays for itself on shrink alone." },
            { label: "Conversational shopping in the app",      tag: "Conversational commerce", ack: "Done right, this becomes the new search bar." },
          ],
        },
      ],
      growth: [
        {
          ai: "Customer-facing AI usually moves the needle on…",
          options: [
            { label: "1:1 product recommendations",           tag: "1:1 recs",        ack: "The bread and butter. The bar is moving from 'good enough' to 'feels personal'." },
            { label: "Lifecycle marketing and retention",     tag: "Lifecycle AI",    ack: "LTV compounds quietly. This is where AI quietly outperforms in year two." },
            { label: "Content and creative production speed", tag: "Creative AI",     ack: "10x throughput at half the agency cost — without losing brand voice." },
          ],
        },
        {
          ai: "Last one — where do you want measurable impact in 12 months?",
          options: [
            { label: "AOV and basket size",         tag: "Goal: AOV",   ack: "Clear. We'll prioritize moves that compound on the same customer." },
            { label: "Customer LTV and repeat rate", tag: "Goal: LTV",   ack: "Long-game metric. AI is uniquely good at this." },
            { label: "Speed-to-market for new lines", tag: "Goal: Speed", ack: "Time-to-shelf is the new moat. AI compresses the whole cycle." },
          ],
        },
      ],
    },
    snapshot: {
      headline: "A retail growth play built on better signal and faster activation.",
      opportunities: [
        { title: "Personalization that earns its keep",         body: "Move beyond 'people also bought' into intent-aware recommendations that lift AOV without ad spend." },
        { title: "Demand intelligence in the planning loop",    body: "Forecasting that buyers actually trust — fewer stockouts, lower markdown depth, healthier full-price sell-through." },
        { title: "Associate and shopper copilots",              body: "AI in the workflow: copilots for buyers and store teams, conversational commerce for the app." },
      ],
      roi: { value: "12–18%", label: "gross margin lift in 12 months", sub: "Based on Helix engagements with comparable retailers" },
      nextSteps: [
        "Two-week opportunity diagnostic across merchandising and CX",
        "Pilot one demand-AI use case with a clear P&L owner",
        "Stand up the operating model so wins survive the pilot",
      ],
    },
  },

  banking: {
    id: "banking",
    name: "Banking & FinTech",
    blurb: "Retail, commercial, wealth, payments, risk",
    accent: "Risk, advisory, operations, customer trust",
    opener: "Banking is where AI has to earn trust before it earns ROI. Let's identify where it can do both at once.",
    stages: {
      discovery: [
        {
          ai: "Where do you feel the biggest pressure right now?",
          options: [
            { label: "Cost-to-serve in operations is too high", tag: "Cost-to-serve",     ack: "The most universal banking pain. AI in back-office is now table stakes." },
            { label: "Customer experience feels generic",       tag: "CX relevance",      ack: "Banks have the data, just not the activation. That's the unlock." },
            { label: "Risk, compliance, and fraud are evolving faster than we are", tag: "Risk velocity", ack: "AI is the only honest answer to AI-driven threats." },
          ],
        },
        {
          ai: "Where would your CFO most welcome the lift?",
          options: [
            { label: "Operating margin and FTE leverage", tag: "Margin",        ack: "AI's clearest near-term P&L story sits here." },
            { label: "Revenue per customer relationship", tag: "Cross-sell",    ack: "Cross-sell with relevance, not pressure. Big upside." },
            { label: "Loss rates and capital efficiency", tag: "Loss reduction", ack: "Risk models that learn faster than the threat surface." },
          ],
        },
      ],
      readiness: [
        {
          ai: "How does your organization feel about model risk and governance today?",
          options: [
            { label: "We're cautious — proof before pilot",      tag: "Governance: strict",  ack: "Healthy. We design within your control framework from day one." },
            { label: "Pragmatic — pilots with guardrails",       tag: "Governance: balanced", ack: "Most common posture. Sandbox + clear go/no-go criteria works well." },
            { label: "Aggressive — speed is the strategy",       tag: "Governance: forward", ack: "Speed wins in this cycle, when paired with strong observability." },
          ],
        },
        {
          ai: "What does the board want to see from AI in the next 12 months?",
          options: [
            { label: "A defensible cost story",              tag: "Board: cost",      ack: "Quantifiable, line-item improvements. We'll build the proof." },
            { label: "A differentiated customer experience", tag: "Board: CX",        ack: "Harder to measure, easier to feel. Customers vote with deposits." },
            { label: "A modernized risk posture",            tag: "Board: risk",      ack: "AI as defense — and as a strategic asset against AI-enabled fraud." },
          ],
        },
      ],
      operations: [
        {
          ai: "Which back-office workflow should we tackle first?",
          options: [
            { label: "KYC, onboarding, and document intelligence", tag: "KYC AI",       ack: "Document AI compresses days into minutes. The CFO will notice." },
            { label: "Servicing and contact-center copilots",       tag: "Servicing copilot", ack: "Handle time drops, CSAT rises. Reliable double win." },
            { label: "Credit underwriting assistance",              tag: "Underwriting AI", ack: "Explainable models help underwriters move faster with confidence." },
          ],
        },
        {
          ai: "Where should the relationship managers feel AI first?",
          options: [
            { label: "Next-best-conversation prompts",           tag: "RM copilot",      ack: "RMs walk into meetings with context they used to spend an hour finding." },
            { label: "Auto-drafted client communications",       tag: "Comms AI",        ack: "Inbox time drops, personalization rises." },
            { label: "Portfolio insights and anomaly detection", tag: "Portfolio AI",    ack: "From reporting on the past to acting on the next 90 days." },
          ],
        },
      ],
      growth: [
        {
          ai: "Where should customer-facing AI show up first?",
          options: [
            { label: "Hyper-personalized offers and nudges",     tag: "Personal offers", ack: "Right offer, right channel, right moment. The new baseline." },
            { label: "Conversational banking and self-serve",    tag: "Conversational",  ack: "Customers want answers, not menus. Done right, NPS jumps." },
            { label: "Financial wellness and advisory at scale", tag: "Advisory AI",     ack: "AI-driven advice was a moonshot — now it's a quarter-over-quarter program." },
          ],
        },
        {
          ai: "What's the headline metric for year one?",
          options: [
            { label: "Cost-to-income ratio",            tag: "Goal: CIR",        ack: "Crisp, measurable. We'll instrument it from day one." },
            { label: "Primary-bank share",              tag: "Goal: Primacy",    ack: "The metric that compounds. AI is the lever." },
            { label: "Net new revenue from AI use cases", tag: "Goal: AI revenue", ack: "Treating AI as a product line, not a project. The right framing." },
          ],
        },
      ],
    },
    snapshot: {
      headline: "An AI program that earns trust in operations and proves itself at the front line.",
      opportunities: [
        { title: "Document intelligence across the journey",  body: "KYC, onboarding, servicing — replace queue-based work with model-first workflows." },
        { title: "Relationship-manager copilots",             body: "Context, drafts, and next-best-action in the RM's existing tools. No new app to log into." },
        { title: "Personalized financial advisory",           body: "Move from segments-of-millions to segments-of-one without losing the human in the loop." },
      ],
      roi: { value: "20–30%", label: "operating cost reduction in priority workflows", sub: "Benchmarked against Helix banking transformations" },
      nextSteps: [
        "Use-case map across ops, risk, and front office",
        "One pilot per quadrant, with model-risk lifecycle baked in",
        "Define the AI operating model — pods, platform, governance",
      ],
    },
  },

  healthcare: {
    id: "healthcare",
    name: "Healthcare",
    blurb: "Providers, payers, life sciences, pharmacy",
    accent: "Care quality, administrative load, member experience",
    opener: "Healthcare AI works when it gives clinicians and operators time back. Let's start where the time goes.",
    stages: {
      discovery: [
        {
          ai: "Where is the pressure highest in your organization today?",
          options: [
            { label: "Clinician burnout and documentation load", tag: "Documentation",  ack: "The single largest source of dissatisfaction — and AI's clearest near-term win." },
            { label: "Administrative cost and rework",           tag: "Admin burden",   ack: "Prior auth, billing, scheduling — AI changes the unit economics here." },
            { label: "Member and patient experience",            tag: "Patient CX",     ack: "Experience is becoming a competitive moat in healthcare." },
          ],
        },
        {
          ai: "And how do you measure success today?",
          options: [
            { label: "Outcomes and quality scores", tag: "Outcomes",  ack: "The right north star. AI's role is to enable the clinical team, not replace judgment." },
            { label: "Cost of care and MLR",        tag: "Cost lever", ack: "Where AI's near-term ROI is most defensible." },
            { label: "Access and equity",           tag: "Access",     ack: "The least talked-about, most valuable lever. AI scales scarce expertise." },
          ],
        },
      ],
      readiness: [
        {
          ai: "How does your organization feel about AI in clinical settings?",
          options: [
            { label: "Clinical AI must clear a high bar",          tag: "Clinical-cautious", ack: "Appropriate. We start with ambient and administrative AI to build trust." },
            { label: "Ready for ambient and copilot tools",        tag: "Ambient-ready",     ack: "The sweet spot — high impact, low risk, immediate clinician love." },
            { label: "Open to decision-support where evidence exists", tag: "Decision-support", ack: "Decision support with humans in the loop is the strongest model." },
          ],
        },
        {
          ai: "What governance posture fits your environment?",
          options: [
            { label: "Centralized AI governance committee",     tag: "Central governance", ack: "Right for regulated environments. We bring a model lifecycle playbook." },
            { label: "Federated — local pilots, central standards", tag: "Federated governance", ack: "Speed plus safety. Hard but the right destination." },
            { label: "Still defining — needs a framework",       tag: "Governance: defining", ack: "We'll bring one tested in your peer organizations." },
          ],
        },
      ],
      operations: [
        {
          ai: "Where should AI take work off plates first?",
          options: [
            { label: "Ambient clinical documentation",       tag: "Ambient AI",       ack: "Clinicians get hours back per week. Adoption is the easy part." },
            { label: "Prior authorization and claims",        tag: "Auth AI",          ack: "Days collapse into minutes. Pay-back inside a quarter." },
            { label: "Scheduling and revenue cycle",          tag: "RCM AI",           ack: "Fewer denials, fewer no-shows. The unglamorous wins compound." },
          ],
        },
        {
          ai: "Where can AI quietly help clinical teams without crossing a line?",
          options: [
            { label: "Care-gap and risk-stratification alerts", tag: "Risk strat",      ack: "Population health gets actionable. Outcomes follow." },
            { label: "Imaging and pathology assistance",         tag: "Imaging AI",      ack: "Specialist time is scarce. AI scales it without replacing it." },
            { label: "Patient outreach and education",           tag: "Outreach AI",     ack: "Right message, right moment — particularly powerful in chronic care." },
          ],
        },
      ],
      growth: [
        {
          ai: "Where should the patient or member experience get smarter?",
          options: [
            { label: "24/7 conversational triage and self-serve", tag: "Conversational care", ack: "When done with clinical guardrails, this is transformational." },
            { label: "Personalized care navigation",                tag: "Navigation AI",       ack: "The simplest health intervention is helping people find the right care faster." },
            { label: "Proactive engagement and adherence",          tag: "Adherence AI",        ack: "Quiet, compounding ROI — and better outcomes." },
          ],
        },
        {
          ai: "What's the year-one outcome you want to point to?",
          options: [
            { label: "Clinician hours returned per week",  tag: "Goal: clinician time", ack: "The metric clinicians will defend in the boardroom." },
            { label: "Cost per episode of care",            tag: "Goal: cost/episode",   ack: "Clear, defensible, and CFO-ready." },
            { label: "Member NPS or patient satisfaction", tag: "Goal: experience",     ack: "Experience is a leading indicator — retention follows." },
          ],
        },
      ],
    },
    snapshot: {
      headline: "An AI program that gives clinicians time back and proves itself on cost.",
      opportunities: [
        { title: "Ambient documentation, organization-wide",      body: "Reclaim clinician hours per week. Start in one specialty, scale on demonstrated outcomes." },
        { title: "AI in prior auth, claims, and RCM",             body: "The administrative spine of healthcare is the fastest payback in the portfolio." },
        { title: "Care navigation and proactive engagement",      body: "Move from reactive call centers to proactive, personalized member journeys." },
      ],
      roi: { value: "4–6 hours", label: "clinician time returned per week, per provider", sub: "Average across Helix ambient AI deployments" },
      nextSteps: [
        "Ambient AI pilot in one high-documentation specialty",
        "Prior-auth automation in the top two payer relationships",
        "Stand up AI governance with a clinical-first lens",
      ],
    },
  },

  manufacturing: {
    id: "manufacturing",
    name: "Manufacturing",
    blurb: "Discrete and process, supply chain, plant ops",
    accent: "Throughput, quality, supply resilience, workforce",
    opener: "Manufacturing AI lives or dies on the factory floor. Let's find where the floor wants help.",
    stages: {
      discovery: [
        {
          ai: "Where do you feel the strongest pull for AI in your operations?",
          options: [
            { label: "Throughput and overall equipment effectiveness", tag: "OEE",            ack: "Where AI most often pays for itself in one quarter." },
            { label: "Quality and scrap reduction",                     tag: "Quality",        ack: "Vision-based QA has moved from frontier to dependable." },
            { label: "Supply chain resilience",                          tag: "Supply chain",   ack: "Demand sensing and supplier intelligence are where the surprises stop being surprises." },
          ],
        },
        {
          ai: "And the workforce angle — where is the gap?",
          options: [
            { label: "Operator and technician knowledge is walking out the door", tag: "Knowledge loss", ack: "Critical issue this decade. AI captures and serves what veterans know." },
            { label: "Maintenance is reactive, not predictive",                    tag: "Reactive maintenance", ack: "Predictive maintenance is the cleanest AI win on the floor." },
            { label: "Engineering cycles are too slow",                            tag: "Engineering velocity", ack: "Generative design and assist tools collapse the cycle." },
          ],
        },
      ],
      readiness: [
        {
          ai: "How connected is your factory data today?",
          options: [
            { label: "Mostly local — PLCs and historians, not unified", tag: "Data: local",   ack: "Common starting point. We bridge first, transform second." },
            { label: "Some unification, inconsistent across plants",    tag: "Data: partial", ack: "Lighthouse plant plus a scale-out plan is the typical move." },
            { label: "Unified data fabric across most sites",           tag: "Data: unified", ack: "Excellent. We can go straight to higher-order use cases." },
          ],
        },
        {
          ai: "What's leadership's posture on AI on the floor?",
          options: [
            { label: "Cautious — safety and uptime come first",   tag: "Posture: safety",  ack: "Correct instinct. We design for human-in-the-loop and clear fallback." },
            { label: "Ambitious but pragmatic",                    tag: "Posture: pragmatic", ack: "The right balance for sustained change." },
            { label: "All-in — AI is core to the next plant",      tag: "Posture: forward", ack: "We'll design for AI-native operations from the ground up." },
          ],
        },
      ],
      operations: [
        {
          ai: "Which floor workflow do we tackle first?",
          options: [
            { label: "Predictive maintenance",      tag: "PdM",             ack: "Uptime gains pay for the rest of the program." },
            { label: "Vision-based quality",         tag: "Vision QA",       ack: "Scrap reduction is visible inside a month." },
            { label: "Production scheduling and changeovers", tag: "Scheduling AI", ack: "Throughput gains without capital. The CFO's favorite." },
          ],
        },
        {
          ai: "Where should AI quietly assist the workforce?",
          options: [
            { label: "Operator copilots on the line",        tag: "Operator copilot", ack: "Tribal knowledge becomes accessible to every shift." },
            { label: "Field-service knowledge AI",            tag: "Field-service AI", ack: "First-time-fix rates climb. Truck rolls drop." },
            { label: "Engineering and design assistants",     tag: "Design AI",        ack: "Engineering hours compound — speed-to-market compresses." },
          ],
        },
      ],
      growth: [
        {
          ai: "Where can AI improve how you sell or serve?",
          options: [
            { label: "Configure-price-quote (CPQ) intelligence", tag: "CPQ AI",        ack: "Faster, more accurate quotes — directly to revenue." },
            { label: "Aftermarket and service revenue",          tag: "Aftermarket AI", ack: "The highest-margin revenue in manufacturing. AI surfaces it." },
            { label: "Customer-facing product copilots",          tag: "Product AI",    ack: "Smart products with embedded AI become the new differentiator." },
          ],
        },
        {
          ai: "What outcome should we point to in 12 months?",
          options: [
            { label: "OEE points gained",          tag: "Goal: OEE",       ack: "Universally understood. Easy to defend." },
            { label: "Cost of poor quality",       tag: "Goal: CoPQ",      ack: "Quality has a way of paying for the whole program." },
            { label: "Aftermarket revenue growth", tag: "Goal: Aftermarket", ack: "The strategic move — AI as a margin engine." },
          ],
        },
      ],
    },
    snapshot: {
      headline: "AI on the floor, in the workforce, and in the product itself.",
      opportunities: [
        { title: "Predictive maintenance and vision QA",      body: "The dependable wins — uptime up, scrap down, both inside two quarters." },
        { title: "Operator and field-service copilots",        body: "Capture tribal knowledge before it walks out the door. Make every shift the A-team." },
        { title: "Aftermarket and product-embedded AI",        body: "Manufacturing's growth story this decade is software margins on hardware revenue." },
      ],
      roi: { value: "3–6 pts", label: "OEE improvement on priority lines", sub: "Typical of Helix smart-operations engagements" },
      nextSteps: [
        "Lighthouse plant: choose one and instrument it for AI",
        "Predictive maintenance pilot with a clear uptime baseline",
        "Define the AI-native operating model for plant rollout",
      ],
    },
  },
};

window.JOURNEY = { STAGES, INDUSTRIES };
