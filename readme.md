# Helix AI Live

An interactive web experience that demonstrates the Helix AI transformation journey — built as a single self-contained HTML file that runs a local LLM (Qwen 3.5) entirely in the browser via WebGPU.

Not a chatbot. Not a questionnaire. A guided, conversational diagnostic where visitors watch the AI **think**, **see**, and **decide** alongside them.

## What it does

A 4-stage journey personalised to one of four industries (Retail, Banking & FinTech, Healthcare, Manufacturing):

1. **Discovery** — Where should we use AI first?
2. **Readiness** — How do we become an AI-driven organisation?
3. **Operations** — AI inside a real workflow (multimodal — the model analyses an actual industry artifact: an X-ray, a receipt, warehouse stock, produce QA)
4. **Growth** — How do we use AI to engage customers and grow revenue?

Each stage runs a fresh generation: one small user decision → the AI streams its `<think>` tokens live → it writes formatted insights. The right-hand panel composes an **AI Opportunity Snapshot** in real time, which the user can download as a PDF at the end.

## Highlights

- **Live demo:** https://shivani123b.github.io/helix-demo/
- **Demo video:** [![Helix AI Live demo](https://img.youtube.com/vi/KVJVnp17Bz4/0.jpg)](https://youtu.be/KVJVnp17Bz4)

- **Local LLM** — Qwen 3.5 (2B or 0.8B) runs entirely in the browser via WebGPU. No backend, no API keys, nothing leaves the tab.
- **Visible thinking** — the model's reasoning trace streams into a collapsible block so the process itself becomes part of the demo.
- **Multimodal moment** — the vision model literally looks at an industry photo and produces a structured analysis.
- **Cached after first load** — the model downloads once (~500 MB or ~1.3 GB), then subsequent visits open instantly.
- **PDF export** — the snapshot prints to a clean A4 report with the industry highlighted.
- **Theme & accent tweaks** — light/dark, four curated accent swatches.

## Tech

- **React 18** (inline JSX via Babel standalone — no build step)
- **@huggingface/transformers** for in-browser inference
- Plain CSS, no framework
- Single self-contained HTML for distribution (assets and scripts inlined)

## Run it

Open `Helix AI Live (standalone).html` in a modern Chromium-based browser (Chrome 113+ / Edge 113+) on a machine with WebGPU support. First run downloads the model; subsequent runs are offline.

- Live demo: https://shivani123b.github.io/helix-demo/

### Demo video

[![Helix AI Live demo](https://img.youtube.com/vi/KVJVnp17Bz4/0.jpg)](https://youtu.be/KVJVnp17Bz4)

## Project layout

- `Helix AI Live.html` — entry HTML (loads the split sources)
- `Helix AI Live (standalone).html` — single-file distributable
- `llm-engine.js` — Qwen wrapper (load, stream, thinking parser)
- `live-journey.jsx` — per-industry content, prompts, parsers
- `live-loader.jsx` — model picker + download progress UI
- `live-chat.jsx` — the journey runtime (decisions, thinking, insights)
- `live-extras.jsx` — industry select + final snapshot
- `live-app.jsx` — app shell + tweaks wiring
- `styles-live-*.css` — design tokens, layout, print stylesheet
- `assets/` — demo artifacts (X-ray, receipt, warehouse shelf, produce)

Also includes an earlier static prototype at `Helix AI Journey.html` — same journey structure but with hand-authored copy instead of a live model.
