// llm-engine.js — thin wrapper around @huggingface/transformers running Qwen 3.5 VL.
// Adapted from the provided sample script; exposes a clean async API on window.BVLLM.
//
// Loaded as an ES module: <script type="module" src="llm-engine.js"></script>

import {
  AutoProcessor,
  Qwen3_5ForConditionalGeneration,
  RawImage,
  TextStreamer,
  InterruptableStoppingCriteria,
} from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.2.0";

const DEFAULT_MODEL = "onnx-community/Qwen3.5-2B-ONNX-OPT";

const AVAILABLE_MODELS = [
  {
    id: "onnx-community/Qwen3.5-2B-ONNX-OPT",
    name: "Qwen 3.5 · 2B",
    size: "~1.3 GB",
    description: "Larger model, stronger reasoning. Recommended.",
    speed: "Higher quality",
  },
  {
    id: "onnx-community/Qwen3.5-0.8B-ONNX-OPT",
    name: "Qwen 3.5 · 0.8B",
    size: "~500 MB",
    description: "Smaller, faster first load. Good for quick demos.",
    speed: "Faster",
  },
];

window.BVLLM_MODELS = AVAILABLE_MODELS;

class LLMEngine {
  constructor() {
    this.processor = null;
    this.model = null;
    this.modelId = DEFAULT_MODEL;
    this.loaded = false;
    this.loading = false;
    this.error = null;
    this.stoppingCriteria = new InterruptableStoppingCriteria();
    this._progress = new Map(); // file -> { progress, total, loaded }
  }

  // Detect WebGPU support; return human-readable issue if any.
  async checkSupport() {
    if (!("gpu" in navigator)) return "WebGPU is not available in this browser. Try Chrome 113+ or Edge 113+.";
    try {
      const adapter = await navigator.gpu.requestAdapter();
      if (!adapter) return "WebGPU adapter could not be requested. Your GPU may not be supported.";
    } catch (e) {
      return "WebGPU could not initialise: " + e.message;
    }
    return null;
  }

  async load({ modelId, onProgress, onPhase } = {}) {
    if (this.loaded) return;
    if (this.loading) return this._loadingPromise;
    this.loading = true;
    this.modelId = modelId || DEFAULT_MODEL;

    const phase = (label) => onPhase && onPhase(label);
    const reportProgress = (data) => {
      // data: { status, name, file, progress, loaded, total }
      if (!data || !data.file) return;
      if (data.status === "progress") {
        this._progress.set(data.file, {
          file: data.file,
          progress: data.progress || 0,
          loaded: data.loaded || 0,
          total: data.total || 0,
        });
      } else if (data.status === "done") {
        const existing = this._progress.get(data.file) || {};
        this._progress.set(data.file, { ...existing, file: data.file, progress: 100, loaded: existing.total || 0 });
      } else if (data.status === "ready") {
        // ignore
      }
      onProgress && onProgress({
        files: Array.from(this._progress.values()),
        currentFile: data.file,
        status: data.status,
      });
    };

    this._loadingPromise = (async () => {
      try {
        phase("Initialising processor");
        this.processor = await AutoProcessor.from_pretrained(this.modelId, {
          progress_callback: reportProgress,
        });
        phase("Downloading model weights");
        this.model = await Qwen3_5ForConditionalGeneration.from_pretrained(this.modelId, {
          dtype: {
            embed_tokens: "q4",
            vision_encoder: "fp16",
            decoder_model_merged: "q4",
          },
          device: "webgpu",
          progress_callback: reportProgress,
        });
        phase("Warming up");
        this.loaded = true;
        this.loading = false;
      } catch (err) {
        this.loading = false;
        this.error = err;
        throw err;
      }
    })();
    return this._loadingPromise;
  }

  // Load and resize an image URL into a RawImage suitable for the model.
  async loadImage(url) {
    const raw = await RawImage.read(url);
    return await raw.resize(448, 448);
  }

  interrupt() {
    this.stoppingCriteria.interrupt();
  }

  // One-shot generate. Each call is fresh — no chat history retained — so each
  // stage in the journey gets a focused, deterministic prompt.
  //
  // Streams two channels: onThinking(token) before </think>, onContent(token) after.
  //
  // enableThinking=false pre-fills an empty <think></think> so the model skips
  // reasoning and goes straight to the answer — useful for snappy demos.
  async generate({
    system,
    user,
    image,             // RawImage or null
    enableThinking = true,
    onThinking,        // (token) => void
    onContent,         // (token) => void
    onStats,           // ({ tokens, tps, elapsed }) => void
    maxNewTokens = 768,
  } = {}) {
    if (!this.loaded) throw new Error("Model not loaded yet");

    let prompt = "";
    if (system) prompt += `<|im_start|>system\n${system}<|im_end|>\n`;
    prompt += "<|im_start|>user\n";
    if (image) prompt += "<|vision_start|><|image_pad|><|vision_end|>";
    prompt += (user || "") + "<|im_end|>\n";
    prompt += enableThinking
      ? "<|im_start|>assistant\n<think>\n"
      : "<|im_start|>assistant\n<think>\n\n</think>\n\n";

    const inputs = image
      ? await this.processor(prompt, image)
      : await this.processor(prompt);

    let buffer = "";
    let thinkingDone = !enableThinking;
    let tokenCount = 0;
    let startTime = null;

    const streamer = new TextStreamer(this.processor.tokenizer, {
      skip_prompt: true,
      skip_special_tokens: false,
      token_callback_function: () => {
        if (!startTime) startTime = performance.now();
        tokenCount++;
      },
      callback_function: (token) => {
        if (!thinkingDone) {
          const combined = buffer + token;
          const endIdx = combined.indexOf("</think>");
          if (endIdx !== -1) {
            thinkingDone = true;
            const thinkRemainder = combined.slice(buffer.length, endIdx);
            if (thinkRemainder) onThinking && onThinking(thinkRemainder);
            const after = combined.slice(endIdx + "</think>".length);
            buffer = after;
            const cleanedAfter = after.replace(/^\n+/, "").replace(/<\|im_end\|>/g, "");
            if (cleanedAfter) onContent && onContent(cleanedAfter);
          } else {
            buffer = combined;
            onThinking && onThinking(token);
          }
        } else {
          buffer += token;
          const cleaned = token.replace(/<\|im_end\|>/g, "");
          if (cleaned) onContent && onContent(cleaned);
        }
      },
    });

    this.stoppingCriteria.reset();

    let result;
    try {
      result = await this.model.generate({
        ...inputs,
        max_new_tokens: maxNewTokens,
        do_sample: true,
        streamer,
        stopping_criteria: this.stoppingCriteria,
        return_dict_in_generate: true,
      });
    } finally {
      // Free the per-call KV cache returned by generate to avoid memory growth.
      if (result && result.past_key_values) {
        try {
          for (const tensor of Object.values(result.past_key_values)) tensor.dispose && tensor.dispose();
        } catch (_) {}
      }
    }

    if (tokenCount > 0 && startTime) {
      const elapsed = (performance.now() - startTime) / 1000;
      onStats && onStats({ tokens: tokenCount, tps: tokenCount / elapsed, elapsed });
    }

    return { content: buffer.replace(/<\|im_end\|>/g, "").replace(/^\n+/, "").trim() };
  }
}

window.BVLLM = new LLMEngine();
// signal to React app that the module is ready
window.dispatchEvent(new CustomEvent("bvllm-ready"));
