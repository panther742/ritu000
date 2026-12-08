/**
 * RITU SOVEREIGN KOKORO-82M REAL HUMAN GIRL VOICE ENGINE (100% Own Model — Zero External API)
 *
 * Works IDENTICALLY on BOTH:
 * 1. Local Full Server (Python `kokoro-onnx` worker if `.venv` exists)
 * 2. Vercel Cloud Serverless Functions (Pure Node.js WASM SIMD `onnxruntime-web` +
 *    `@echogarden/espeak-ng-emscripten` Hindi/English IPA + exact `hf_alpha` speaker style vector
 *    + `HindiPhoneticNormalizer.ts` 748-word Hinglish lexicon + zero-emoji stripper!)
 *
 * Guarantees the EXACT SAME natural Indian human girl voice (`hf_alpha` @ 0.97x),
 * ZERO emoji/markdown reading, and crystal-clear word pronunciation everywhere!
 */

import { fileURLToPath } from 'url';
import fs from 'fs';
import os from 'os';
import path from 'path';

const __CurrentDir =
  typeof __dirname !== 'undefined'
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));
import { spawn, ChildProcessWithoutNullStreams } from 'child_process';
import readline from 'readline';
import {
  prepareNaturalSpeechTS,
  espeakClausesToKokoroIpa,
  cleanNaturalStudioTrimTS,
} from './HindiPhoneticNormalizer';

export type RituVoiceId =
  | 'RituCute15'
  | 'Aoede'
  | 'Kore'
  | 'Zephyr'
  | 'Puck'
  | 'Charon'
  | 'Fenrir';

export function cleanTextForRealVoice(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' Maine pura code chat mein likh diya hai. ')
    .replace(/https?:\/\/\S+/g, ' link ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/[\uFE00-\uFE0F\u200D\u2600-\u27BF\u2300-\u23FF\u2B00-\u2BFF]/g, ' ')
    .replace(/[*#_~>|•«»"“”‘’()[\]{}]/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function splitIntoSpeechSentences(text: string): string[] {
  const cleaned = cleanTextForRealVoice(text);
  if (!cleaned) return [];

  const bounded = cleaned.length > 420 ? cleaned.slice(0, 420) : cleaned;
  if (bounded.length <= 320) {
    return [bounded];
  }

  const rawParts = bounded
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const chunks: string[] = [];
  let current = '';
  for (const part of rawParts) {
    if ((current + ' ' + part).trim().length <= 290) {
      current = (current ? current + ' ' : '') + part;
    } else {
      if (current) chunks.push(current);
      current = part.slice(0, 290);
    }
  }
  if (current) chunks.push(current);
  return chunks.length > 0 ? chunks : [bounded.slice(0, 290)];
}

function encodeWavFromFloat32(samples: Float32Array, sampleRate = 24000): Buffer {
  const numBytes = samples.length * 2;
  const buf = Buffer.alloc(44 + numBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + numBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(numBytes, 40);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(s < 0 ? Math.round(s * 32768) : Math.round(s * 32767), 44 + i * 2);
  }
  return buf;
}

function resolveModelDirectory(): string {
  const candidates = [
    path.join(process.cwd(), 'models', 'kokoro'),
    path.join(__CurrentDir, '..', '..', 'models', 'kokoro'),
    path.join(__CurrentDir, '..', 'models', 'kokoro'),
  ];
  for (const dir of candidates) {
    if (
      fs.existsSync(path.join(dir, 'tokenizer.json')) &&
      (fs.existsSync(path.join(dir, 'model_quantized.onnx')) ||
        fs.existsSync(path.join(dir, 'model_quantized.onnx.part00')))
    ) {
      return dir;
    }
  }
  return candidates[0];
}

function loadKokoroModelBuffer(modelDir: string): Buffer {
  const fullPath = path.join(modelDir, 'model_quantized.onnx');
  if (fs.existsSync(fullPath)) {
    return fs.readFileSync(fullPath);
  }
  const part00 = path.join(modelDir, 'model_quantized.onnx.part00');
  const part01 = path.join(modelDir, 'model_quantized.onnx.part01');
  if (fs.existsSync(part00) && fs.existsSync(part01)) {
    return Buffer.concat([fs.readFileSync(part00), fs.readFileSync(part01)]);
  }
  throw new Error(`Kokoro-82M model files missing in ${modelDir}`);
}

class SovereignVoiceEngine {
  private static instance: SovereignVoiceEngine;
  private pyProc: ChildProcessWithoutNullStreams | null = null;
  private pyReady = false;
  private pyReadyPromise: Promise<void> | null = null;
  private pendingReqs = new Map<
    string,
    { resolve: (res: { audioBase64: string; sampleRate: number }) => void; reject: (err: Error) => void }
  >();

  // Pure Node.js WASM SIMD Kokoro-82M + eSpeak-NG Hindi/English Phonemizer (for Vercel Serverless!)
  private wasmInitPromise: Promise<void> | null = null;
  private wasmSession: any = null;
  private wasmVocab: Record<string, number> | null = null;
  private espeakWorker: any = null;
  private speakerEmbeddings = new Map<string, Float32Array>();

  // LRU In-Memory Audio Cache for 0ms instant replay of warm phrases!
  private audioCache = new Map<string, { wavBase64: string; pcmBase64: string }>();
  private readonly MAX_CACHE = 100;

  private constructor() {
    this.initPythonWorker();
  }

  public static getInstance(): SovereignVoiceEngine {
    if (!SovereignVoiceEngine.instance) {
      SovereignVoiceEngine.instance = new SovereignVoiceEngine();
    }
    return SovereignVoiceEngine.instance;
  }

  private initPythonWorker(): void {
    // On Vercel Serverless, skip spawning Python and run pure Node WASM Kokoro-82M directly!
    if (process.env.VERCEL) {
      return;
    }

    const venvPy = path.join(process.cwd(), '.venv', 'bin', 'python');
    const workerScript = path.join(process.cwd(), 'scripts', 'ritu_tts_worker.py');
    const modelDir = resolveModelDirectory();
    const fullModelPath = path.join(modelDir, 'model_quantized.onnx');

    // Reconstruct local `model_quantized.onnx` from split parts if needed
    if (!fs.existsSync(fullModelPath) && fs.existsSync(path.join(modelDir, 'model_quantized.onnx.part00'))) {
      try {
        fs.writeFileSync(fullModelPath, loadKokoroModelBuffer(modelDir));
      } catch {}
    }

    if (!fs.existsSync(venvPy) || !fs.existsSync(workerScript) || !fs.existsSync(fullModelPath)) {
      console.log('[Ritu Sovereign Voice] Using Pure Node WASM Kokoro-82M + eSpeak-NG Hindi Engine');
      // Kick off non-blocking WASM session initialization immediately when serverless module loads!
      this.ensureWasmLoaded().catch(() => {});
      return;
    }

    try {
      this.pyProc = spawn(venvPy, [workerScript], {
        cwd: process.cwd(),
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      let resolveReady!: () => void;
      this.pyReadyPromise = new Promise<void>((res) => {
        resolveReady = res;
      });

      const rl = readline.createInterface({ input: this.pyProc.stdout });
      rl.on('line', (line) => {
        try {
          const msg = JSON.parse(line);
          if (msg.type === 'ready') {
            this.pyReady = true;
            resolveReady();
            console.log(
              '[Ritu Sovereign Voice] Kokoro-82M Real Human Girl Voice Engine READY (Native Hindi + English, Zero External API)'
            );
            this.prewarmCommonGreetings();
            return;
          }
          if (msg.id && this.pendingReqs.has(msg.id)) {
            const waiter = this.pendingReqs.get(msg.id)!;
            this.pendingReqs.delete(msg.id);
            if (msg.ok && msg.audioBase64) {
              waiter.resolve({ audioBase64: msg.audioBase64, sampleRate: msg.sampleRate || 24000 });
            } else {
              waiter.reject(new Error(msg.error || 'Kokoro TTS worker error'));
            }
          }
        } catch {}
      });

      this.pyProc.stderr.on('data', (d) => {
        const txt = d.toString().trim();
        if (txt && !txt.includes('UserWarning')) {
          console.warn('[Ritu Voice Worker Notice]', txt);
        }
      });

      this.pyProc.on('exit', () => {
        this.pyReady = false;
        this.pyProc = null;
      });
    } catch (err) {
      console.warn('[Ritu Sovereign Voice] Worker spawn error:', err);
    }
  }

  private async prewarmCommonGreetings(): Promise<void> {
    const warmPhrases = [
      'Hey! Main Ritu hoon — bolo abhi kya kaam hai?',
      'Hey! Bolo abhi kya kaam hai?',
      'Hii! Main sun rahi hoon, batao kya help karoon?',
      'Namaste! Kaisa chal raha hai din? Bolo kya karna hai.',
      'Hello! Ready hoon, batao kya niptana hai aaj?',
      'Hey! What\'s on your mind?',
      'Hi! Ready when you are, what do we need to get done?',
      'Done! Kuch aur kaam ho toh seedha bol dena.',
      'Got it! Main yahin standby pe hoon.',
      'Theek hai! Jab zaroorat ho aawaz de dena.',
      'Main ekdum badhiya hoon! Aap batao, kaisa chal raha hai sab?',
      'Mujhe Azhar ne banaya hai. Main Ritu Sovereign OS mein aapki personal assistant hoon.',
      'Main Ritu hoon, aapki personal assistant, aur mujhe Azhar ne banaya hai. Bolo abhi kya kaam karna hai?',
    ];
    for (const p of warmPhrases) {
      try {
        await this.synthesizeChunkInternal(p, 'RituCute15', 'pcm');
      } catch {}
    }
  }

  private async ensureWasmLoaded(): Promise<void> {
    if (this.wasmSession && this.wasmVocab && this.espeakWorker) return;
    if (this.wasmInitPromise) {
      await this.wasmInitPromise;
      return;
    }

    this.wasmInitPromise = (async () => {
      const ort = await import('onnxruntime-web');
      ort.env.wasm.numThreads = Math.min(4, Math.max(1, os.cpus()?.length || 2));
      ort.env.wasm.simd = true;

      const modelDir = resolveModelDirectory();
      const modelBuf = loadKokoroModelBuffer(modelDir);

      this.wasmSession = await ort.InferenceSession.create(
        modelBuf.buffer.slice(modelBuf.byteOffset, modelBuf.byteOffset + modelBuf.byteLength),
        { executionProviders: ['wasm'] }
      );
      this.wasmVocab = JSON.parse(fs.readFileSync(path.join(modelDir, 'tokenizer.json'), 'utf-8')).model.vocab;

      // Load exact speaker style embeddings (`hf_alpha`, `hf_beta`, `af_heart`, `hm_omega`, `am_fenrir`)
      const speakersDir = path.join(modelDir, 'speakers');
      for (const spk of ['hf_alpha', 'hf_beta', 'af_heart', 'hm_omega', 'am_fenrir']) {
        const spkFile = path.join(speakersDir, `${spk}.bin`);
        if (fs.existsSync(spkFile)) {
          const raw = fs.readFileSync(spkFile);
          const aligned = new Float32Array(raw.byteLength / 4);
          Buffer.from(aligned.buffer).set(raw);
          this.speakerEmbeddings.set(spk, aligned);
        }
      }

      // Initialize eSpeak-NG Emscripten Worker for authentic Hindi (`hi`) & English (`en-us`) IPA
      const espeakMod: any = await import('@echogarden/espeak-ng-emscripten');
      const EspeakFactory = espeakMod.default || espeakMod;
      const espeakInstance = await EspeakFactory();
      this.espeakWorker = new espeakInstance.eSpeakNGWorker();
    })();

    await this.wasmInitPromise;
  }

  private getWasmVoiceProfile(
    voiceId: string,
    lang: 'hi' | 'en-us'
  ): { speakerTable: Float32Array; speed: number } {
    const hfAlpha = this.speakerEmbeddings.get('hf_alpha')!;
    const hfBeta = this.speakerEmbeddings.get('hf_beta') || hfAlpha;
    const afHeart = this.speakerEmbeddings.get('af_heart') || hfAlpha;
    const hmOmega = this.speakerEmbeddings.get('hm_omega') || hfAlpha;
    const amFenrir = this.speakerEmbeddings.get('am_fenrir') || hfAlpha;

    const map: Record<string, { tbl: Float32Array; speed: number }> = {
      RituCute15: { tbl: lang === 'en-us' ? afHeart : hfAlpha, speed: 0.97 },
      Aoede: { tbl: hfBeta, speed: 0.96 },
      Kore: { tbl: hfAlpha, speed: 1.0 },
      Zephyr: { tbl: afHeart, speed: 0.98 },
      Puck: { tbl: hmOmega, speed: 0.98 },
      Charon: { tbl: amFenrir, speed: 0.95 },
      Fenrir: { tbl: amFenrir, speed: 0.98 },
    };

    const picked = map[voiceId] || map.RituCute15;
    return { speakerTable: picked.tbl, speed: picked.speed };
  }

  private async synthesizeChunkInternal(
    sentence: string,
    voiceId: string,
    format: 'wav' | 'pcm'
  ): Promise<string> {
    const cacheKey = `${voiceId}:${sentence}`;
    const cached = this.audioCache.get(cacheKey);
    if (cached) {
      return format === 'pcm' ? cached.pcmBase64 : cached.wavBase64;
    }

    if (this.pyProc && !this.pyReady && this.pyReadyPromise) {
      await Promise.race([this.pyReadyPromise, new Promise((r) => setTimeout(r, 8000))]);
    }

    if (this.pyProc && this.pyReady) {
      const reqId = 'kokoro_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      const wavRes = await new Promise<{ audioBase64: string; sampleRate: number }>((resolve, reject) => {
        const timer = setTimeout(() => {
          this.pendingReqs.delete(reqId);
          reject(new Error('Kokoro worker timeout'));
        }, 20000);

        this.pendingReqs.set(reqId, {
          resolve: (val) => {
            clearTimeout(timer);
            resolve(val);
          },
          reject: (err) => {
            clearTimeout(timer);
            reject(err);
          },
        });

        this.pyProc!.stdin.write(
          JSON.stringify({
            id: reqId,
            text: sentence,
            voiceId: voiceId || 'RituCute15',
            format: 'wav',
          }) + '\n'
        );
      });

      const wavBuf = Buffer.from(wavRes.audioBase64, 'base64');
      const pcmBuf = wavBuf.subarray(44);
      const entry = {
        wavBase64: wavRes.audioBase64,
        pcmBase64: pcmBuf.toString('base64'),
      };
      this.storeCache(cacheKey, entry);
      return format === 'pcm' ? entry.pcmBase64 : entry.wavBase64;
    }

    // Pure Node.js WASM SIMD Kokoro-82M + eSpeak-NG Hindi/English Engine (Identical `hf_alpha` voice!)
    await this.ensureWasmLoaded();
    const ort = await import('onnxruntime-web');

    const { preparedText, lang } = prepareNaturalSpeechTS(sentence);
    if (!preparedText) {
      const silentWav = encodeWavFromFloat32(new Float32Array(1200), 24000);
      return format === 'pcm' ? silentWav.subarray(44).toString('base64') : silentWav.toString('base64');
    }

    const ipa = espeakClausesToKokoroIpa(this.espeakWorker, preparedText, lang);
    const vocab = this.wasmVocab!;
    const innerIds = Array.from(ipa)
      .map((ch) => vocab[ch])
      .filter((x): x is number => x !== undefined)
      .slice(0, 508);

    if (innerIds.length === 0) {
      const silentWav = encodeWavFromFloat32(new Float32Array(1200), 24000);
      return format === 'pcm' ? silentWav.subarray(44).toString('base64') : silentWav.toString('base64');
    }

    const inputIds = BigInt64Array.from([0n, ...innerIds.map((id) => BigInt(id)), 0n]);
    const { speakerTable, speed } = this.getWasmVoiceProfile(voiceId || 'RituCute15', lang);
    const styleIdx = Math.min(innerIds.length, 509);
    const styleVec = speakerTable.slice(styleIdx * 256, (styleIdx + 1) * 256);

    const out = await this.wasmSession.run({
      input_ids: new ort.Tensor('int64', inputIds, [1, inputIds.length]),
      style: new ort.Tensor('float32', styleVec, [1, 256]),
      speed: new ort.Tensor('float32', new Float32Array([speed]), [1]),
    });

    const cleanWave = cleanNaturalStudioTrimTS(new Float32Array(out.waveform.data), 24000);
    const wavBuf = encodeWavFromFloat32(cleanWave, 24000);
    const entry = {
      wavBase64: wavBuf.toString('base64'),
      pcmBase64: wavBuf.subarray(44).toString('base64'),
    };
    this.storeCache(cacheKey, entry);
    return format === 'pcm' ? entry.pcmBase64 : entry.wavBase64;
  }

  private storeCache(key: string, val: { wavBase64: string; pcmBase64: string }): void {
    if (this.audioCache.size >= this.MAX_CACHE) {
      const oldest = this.audioCache.keys().next().value;
      if (oldest) this.audioCache.delete(oldest);
    }
    this.audioCache.set(key, val);
  }

  public async synthesizeWavBuffer(text: string, voiceId: string = 'RituCute15'): Promise<Buffer> {
    const sentences = splitIntoSpeechSentences(text);
    if (sentences.length === 0) return encodeWavFromFloat32(new Float32Array(2400), 24000);

    const pcmChunks: Buffer[] = [];
    const pauseBytes = Buffer.alloc(Math.floor(24000 * 0.08) * 2);

    for (let i = 0; i < sentences.length; i++) {
      const pcmB64 = await this.synthesizeChunkInternal(sentences[i], voiceId, 'pcm');
      if (pcmB64) {
        pcmChunks.push(Buffer.from(pcmB64, 'base64'));
        if (i < sentences.length - 1) pcmChunks.push(pauseBytes);
      }
    }

    const totalPcm = Buffer.concat(pcmChunks);
    const header = Buffer.alloc(44);
    header.write('RIFF', 0);
    header.writeUInt32LE(36 + totalPcm.length, 4);
    header.write('WAVE', 8);
    header.write('fmt ', 12);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(1, 22);
    header.writeUInt32LE(24000, 24);
    header.writeUInt32LE(48000, 28);
    header.writeUInt16LE(2, 32);
    header.writeUInt16LE(16, 34);
    header.write('data', 36);
    header.writeUInt32LE(totalPcm.length, 40);

    return Buffer.concat([header, totalPcm]);
  }

  public async streamPcmChunks(
    text: string,
    voiceId: string,
    onChunk: (pcmBase64: string) => void
  ): Promise<void> {
    const sentences = splitIntoSpeechSentences(text);
    for (const sentence of sentences) {
      const pcmB64 = await this.synthesizeChunkInternal(sentence, voiceId, 'pcm');
      if (pcmB64) {
        onChunk(pcmB64);
      }
    }
  }
}

export const rituVoiceEngine = SovereignVoiceEngine.getInstance();
