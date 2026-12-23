/**
 * Engine Audio Bersama Yuk Kepoo v5.1 (Kurzgesagt-High):
 *  1. Gemini TTS Single-Pass (Voice resmi: Orus) + mode --demo offline.
 *  2. Pemangkasan hening panjang otomatis (`compressLongSilences`).
 *  3. Word-level acoustic alignment via `whisper-cli.exe` lokal + konverter angka Indonesia umum
 *     -> `src/captions.json` & `src/timeline.ts` (lengkap dengan `VO_ENV` lip-sync amplitude).
 *  4. Sintesis musik latar 6 mood + ambient texture tematik + micro-SFX (sintetis & file WAV)
 *     + auto-ducking VO -> `public/music-bed.wav`.
 */

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const FPS = 30;
const SR = 48000;

export const SYNTH_MOODS = {
  curiosity: {
    chords: [
      [220.0, 261.63, 329.63, 493.88], // Am9
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [196.0, 246.94, 293.66, 329.63], // G6
    ],
    bpm: 108,
    warmth: 0.28,
  },
  mystery: {
    chords: [
      [146.83, 174.61, 220.0, 329.63], // Dm9
      [116.54, 174.61, 220.0, 293.66], // Bbmaj7
      [196.0, 233.08, 293.66, 349.23], // Gm7
      [164.81, 220.0, 293.66, 329.63], // Asus
    ],
    bpm: 112,
    warmth: 0.22,
  },
  warm: {
    chords: [
      [130.81, 196.0, 246.94, 293.66], // Cmaj9
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 329.63], // G6
    ],
    bpm: 102,
    warmth: 0.34,
  },
  tense: {
    chords: [
      [164.81, 196.0, 246.94, 369.99], // Em9
      [130.81, 196.0, 246.94, 369.99], // Cmaj7#11
      [220.0, 261.63, 329.63, 493.88], // Am9
      [123.47, 185.0, 246.94, 329.63], // B7sus
    ],
    bpm: 118,
    warmth: 0.24,
  },
  playful: {
    chords: [
      [174.61, 220.0, 261.63, 392.0], // Fmaj9
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [196.0, 233.08, 293.66, 440.0], // Gm9
      [130.81, 196.0, 233.08, 329.63], // C9
    ],
    bpm: 114,
    warmth: 0.36,
  },
  wonder: {
    chords: [
      [146.83, 220.0, 277.18, 329.63], // Dmaj9
      [123.47, 185.0, 220.0, 293.66], // Bm7
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [220.0, 277.18, 329.63, 369.99], // A6
    ],
    bpm: 100,
    warmth: 0.32,
  },
};

export const AMBIENT_TEXTURES = ["none", "breeze", "micro", "city", "tech", "daylight", "highway", "cabin", "fanRoom"];

const DEFAULT_PHONETIC_DICT = {
  hp: "hape",
  ac: "ase",
  wc: "wese",
  pln: "peelen",
  esdm: "eesdeem",
  ai: "eiai",
  wifi: "waifai",
  uv: "yuvi",
  bpjs: "bepejees",
};

const ONES_ID = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];

function underThousandId(n) {
  const parts = [];
  const ratus = Math.floor(n / 100);
  const rem = n % 100;
  if (ratus > 0) parts.push(ratus === 1 ? "seratus" : `${ONES_ID[ratus]}ratus`);
  if (rem >= 10 && rem <= 19) {
    if (rem === 10) parts.push("sepuluh");
    else if (rem === 11) parts.push("sebelas");
    else parts.push(`${ONES_ID[rem - 10]}belas`);
  } else {
    const puluh = Math.floor(rem / 10);
    const satuan = rem % 10;
    if (puluh > 0) parts.push(`${ONES_ID[puluh]}puluh`);
    if (satuan > 0) parts.push(ONES_ID[satuan]);
  }
  return parts.join("");
}

/**
 * Mengubah bilangan bulat 0..999_999_999 menjadi ejaan kata Indonesia tersambung untuk alignment Whisper.
 */
export function numberToWordsId(num) {
  const n = Math.floor(Math.abs(Number(num)));
  if (!Number.isFinite(n)) return "";
  if (n === 0) return "nol";
  if (n > 999_999_999) return String(n);

  const chunks = [];
  const juta = Math.floor(n / 1_000_000);
  const ribu = Math.floor((n % 1_000_000) / 1_000);
  const sisa = n % 1_000;

  if (juta > 0) chunks.push(`${underThousandId(juta)}juta`);
  if (ribu > 0) chunks.push(ribu === 1 ? "seribu" : `${underThousandId(ribu)}ribu`);
  if (sisa > 0) chunks.push(underThousandId(sisa));
  return chunks.join("");
}

/**
 * Menormalkan kata, angka, satuan, dan singkatan Indonesia menjadi karakter fonetik bersih.
 */
export function normPhoneticChars(str, customDict = {}) {
  let s = String(str || "").toLowerCase();
  const dict = { ...DEFAULT_PHONETIC_DICT, ...customDict };

  s = s
    .replace(/rp\.?\s*(\d)/gi, "rupiah $1")
    .replace(/(\d+)\s*°\s*c\b/gi, "$1 derajatcelcius")
    .replace(/(\d+)\s*°/g, "$1 derajat")
    .replace(/(\d+)\s*%/g, "$1 persen")
    .replace(/(\d+)\s*[×x](?!\w)/gi, "$1 kali")
    .replace(/[×]/g, " kali ")
    .replace(/(\d+)[.,](\d+)/g, (_, a, b) => {
      const decWords = b
        .split("")
        .map((d) => ONES_ID[Number(d)] || d)
        .join("");
      return `${numberToWordsId(Number(a))}koma${decWords}`;
    })
    .replace(/\b(\d{1,9})\b/g, (_, d) => numberToWordsId(Number(d)));

  for (const [abbr, spoken] of Object.entries(dict)) {
    const escaped = abbr.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    s = s.replace(new RegExp(`\\b${escaped}\\b`, "gi"), spoken);
  }

  return s.replace(/[^a-z0-9]/g, "");
}

function findWorkspaceRoot(startDir) {
  let dir = startDir;
  for (let i = 0; i < 5; i++) {
    if (fs.existsSync(path.join(dir, "assets-audio")) || fs.existsSync(path.join(dir, "tools", "whisper"))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(startDir, "..", "..");
}

function loadApiKey(rootDir, workspaceRoot) {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  for (const p of [path.join(rootDir, ".env"), path.join(rootDir, "..", ".env"), path.join(workspaceRoot, ".env")]) {
    if (!fs.existsSync(p)) continue;
    for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*(?:export\s+)?GEMINI_API_KEY\s*=\s*["']?([^"'\r\n#]+)["']?/);
      if (m && m[1]) return m[1].trim();
    }
  }
  return "";
}

function pcm16ToFloat(buf) {
  const n = Math.floor(buf.length / 2);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = buf.readInt16LE(i * 2) / 32768;
  return out;
}

function trimSilence(samples, sr, tailMarginSec = 0.06, thresh = 0.014) {
  let s = 0;
  let e = samples.length - 1;
  while (s < samples.length && Math.abs(samples[s]) < thresh) s++;
  while (e > s && Math.abs(samples[e]) < thresh) e--;
  return samples.slice(Math.max(0, s - Math.floor(sr * 0.04)), Math.min(samples.length, e + Math.floor(sr * tailMarginSec)));
}

export function compressLongSilences(samples, sr, maxPauseSec = 0.44) {
  const thresh = 0.014;
  const maxKeep = Math.floor(sr * maxPauseSec);
  const keepOut = [];
  let silentRun = 0;
  for (let i = 0; i < samples.length; i++) {
    if (Math.abs(samples[i]) < thresh) {
      silentRun++;
      if (silentRun <= maxKeep) keepOut.push(samples[i]);
    } else {
      silentRun = 0;
      keepOut.push(samples[i]);
    }
  }
  return new Float64Array(keepOut);
}

function resample(samples, srcSr, dstSr) {
  if (srcSr === dstSr) return samples;
  const ratio = srcSr / dstSr;
  const nOut = Math.max(1, Math.round(samples.length / ratio));
  const out = new Float64Array(nOut);
  for (let i = 0; i < nOut; i++) {
    const pos = i * ratio;
    const i0 = Math.floor(pos);
    const i1 = Math.min(samples.length - 1, i0 + 1);
    const f = pos - i0;
    out[i] = samples[i0] * (1 - f) + samples[i1] * f;
  }
  return out;
}

function normalize(samples, targetRms = 0.17) {
  let sumSq = 0;
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    sumSq += samples[i] * samples[i];
    if (Math.abs(samples[i]) > peak) peak = Math.abs(samples[i]);
  }
  const rms = Math.sqrt(sumSq / Math.max(1, samples.length));
  const gain = rms > 1e-4 ? Math.min(targetRms / rms, 0.92 / Math.max(peak, 1e-4)) : 1;
  const out = new Float64Array(samples.length);
  for (let i = 0; i < samples.length; i++) out[i] = Math.max(-0.96, Math.min(0.96, samples[i] * gain));
  return out;
}

/**
 * Tanh soft-limiter agar puncak campuran musik & SFX tidak pernah hard-clip (< -1 dBTP).
 */
export function softLimitSamples(samples, drive = 1.15, ceiling = 0.89) {
  const out = new Float64Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const v = Number.isFinite(samples[i]) ? samples[i] : 0;
    out[i] = Math.tanh(v * drive) * ceiling;
  }
  return out;
}

function applyFfmpegLoudnorm(wavPath, ffmpegBin, targetLufs = -14) {
  const tmpPath = `${wavPath}.loudnorm.tmp.wav`;
  try {
    execFileSync(
      ffmpegBin,
      ["-v", "error", "-y", "-i", wavPath, "-af", `aresample=${SR},loudnorm=I=${targetLufs}:TP=-2.0:LRA=9`, "-ar", String(SR), "-ac", "1", "-c:a", "pcm_s16le", tmpPath],
      { stdio: "ignore" },
    );
    if (fs.existsSync(tmpPath)) {
      fs.renameSync(tmpPath, wavPath);
      console.log(`[MASTER] VO dinormalisasi ke ${targetLufs} LUFS (TP -2.0 dB)`);
      return true;
    }
  } catch (err) {
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    console.warn(`[MASTER] loudnorm dilewati (${err.message}), memakai normalisasi RMS standar`);
  }
  return false;
}

function writeWavMono(outPath, samples, sr = SR) {
  const dataBytes = samples.length * 2;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataBytes, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sr, 24);
  header.writeUInt32LE(sr * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataBytes, 40);

  const pcm = Buffer.alloc(dataBytes);
  for (let i = 0; i < samples.length; i++) {
    pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), i * 2);
  }
  fs.writeFileSync(outPath, Buffer.concat([header, pcm]));
}

function writeWav48kMono(outPath, samples) {
  writeWavMono(outPath, samples, SR);
}

function writeWav48kStereo(outPath, left, right) {
  const len = Math.min(left.length, right.length);
  const dataBytes = len * 4;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataBytes, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22);
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * 4, 28);
  header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataBytes, 40);

  const pcm = Buffer.alloc(dataBytes);
  for (let i = 0; i < len; i++) {
    pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(left[i] * 32767))), i * 4);
    pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(right[i] * 32767))), i * 4 + 2);
  }
  fs.writeFileSync(outPath, Buffer.concat([header, pcm]));
}

function readWav48kMono(wavPath) {
  const buf = fs.readFileSync(wavPath);
  const dataOffset = buf.indexOf(Buffer.from("data")) + 8;
  const n = Math.floor((buf.length - dataOffset) / 2);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = buf.readInt16LE(dataOffset + i * 2) / 32768;
  return out;
}

/**
 * Menghitung envelope amplitudo RMS per frame video (0..1) untuk lip-sync karakter yang organik.
 */
export function computeVoFrameEnvelope(voSamples, sr, fps, totalFrames) {
  const spf = Math.max(1, Math.floor(sr / fps));
  const rawRms = new Float64Array(totalFrames);
  let maxRms = 1e-4;

  for (let f = 0; f < totalFrames; f++) {
    const start = f * spf;
    const end = Math.min(voSamples.length, start + spf);
    if (end <= start) continue;
    let sumSq = 0;
    for (let i = start; i < end; i++) sumSq += voSamples[i] * voSamples[i];
    const rms = Math.sqrt(sumSq / (end - start));
    rawRms[f] = rms;
    if (rms > maxRms) maxRms = rms;
  }

  const normRef = Math.max(maxRms * 0.85, 0.08);
  const out = new Array(totalFrames);
  for (let f = 0; f < totalFrames; f++) {
    const v = Math.min(1, rawRms[f] / normRef);
    out[f] = v < 0.08 ? 0 : Number(v.toFixed(2));
  }
  return out;
}

export function computeDuckingEnvelope(voSamples, totalSamples, sr, ducking = { threshold: 0.025, duckGain: 0.56, attackMs: 45, releaseMs: 280 }) {
  const env = new Float64Array(totalSamples);
  const { threshold, duckGain, attackMs, releaseMs } = ducking;
  const attackAlpha = 1 - Math.exp(-1 / Math.max(1, (attackMs / 1000) * sr));
  const releaseAlpha = 1 - Math.exp(-1 / Math.max(1, (releaseMs / 1000) * sr));
  let gain = 1.0;

  for (let i = 0; i < totalSamples; i++) {
    const level = i < voSamples.length ? Math.abs(voSamples[i]) : 0;
    const target = level > threshold ? duckGain : 1.0;
    const alpha = target < gain ? attackAlpha : releaseAlpha;
    gain += (target - gain) * alpha;
    env[i] = gain;
  }
  return env;
}

/**
 * Menghasilkan envelope "music stop / beat-drop" untuk jeda dramatis sebelum punchline.
 */
export function computeMusicDropEnvelope(totalSamples, sr, drops = []) {
  const env = new Float64Array(totalSamples);
  env.fill(1.0);
  const fadeOutSamples = Math.max(1, Math.round(0.035 * sr));
  const fadeInSamples = Math.max(1, Math.round(0.045 * sr));

  for (const d of drops || []) {
    const startSec = Math.max(0, Number(d.at) || 0);
    const durSec = Math.max(0.12, Number(d.duration ?? 0.45));
    const iStart = Math.round(startSec * sr);
    const iEnd = Math.min(totalSamples, Math.round((startSec + durSec) * sr));
    for (let i = iStart; i < iEnd && i < totalSamples; i++) {
      let g = 0;
      if (i - iStart < fadeOutSamples) g = 1 - (i - iStart) / fadeOutSamples;
      else if (iEnd - i < fadeInSamples) g = 1 - (iEnd - i) / fadeInSamples;
      env[i] = Math.min(env[i], Math.max(0, Math.min(1, g)));
    }
  }
  return env;
}

function detectValleys(samples) {
  const win = Math.floor(SR * 0.02);
  const nFrames = Math.floor(samples.length / win);
  const silent = [];
  for (let f = 0; f < nFrames; f++) {
    let sum = 0;
    const base = f * win;
    for (let k = 0; k < win; k++) sum += Math.abs(samples[base + k]);
    silent.push(sum / win < 0.016);
  }
  const valleys = [];
  let startF = -1;
  for (let f = 0; f < silent.length; f++) {
    if (silent[f] && startF === -1) startF = f;
    else if (!silent[f] && startF !== -1) {
      const lenMs = ((f - startF) * win * 1000) / SR;
      if (lenMs >= 120) {
        valleys.push({ startSec: (startF * win) / SR, endSec: (f * win) / SR, midSec: ((startF + f) * 0.5 * win) / SR, lenMs });
      }
      startF = -1;
    }
  }
  return valleys;
}

function buildSinglePassPrompt(config) {
  const transcript = config.segments.map((s) => s.tts).join("\n\n");
  const emotionLines = config.segments
    .filter((s) => s.emotion)
    .map((s, idx) => `- Paragraph ${idx + 1} (${s.key}): ${s.emotion}`);
  const notes = [config.directorNotes];
  if (emotionLines.length > 0) {
    notes.push("Per-paragraph vocal dynamics (contrast energy & pace cleanly):\n" + emotionLines.join("\n"));
  }
  return [
    "Synthesize natural Indonesian speech strictly for the text under #### TRANSCRIPT. Never read the profile or notes aloud, and read the transcript exactly once from start to finish.",
    "",
    "### AUDIO PROFILE:",
    "Indonesian science & curiosity explainer ('Yuk Kepoo'). Native Indonesian accent, clear articulation, engaging documentary energy.",
    "",
    "### DIRECTOR'S NOTES:",
    notes.join("\n"),
    "",
    "#### TRANSCRIPT:",
    transcript,
  ].join("\n");
}

async function fetchGeminiSinglePass(config, apiKey, cacheDir, force = false) {
  const prompt = buildSinglePassPrompt(config);
  const voice = config.voice || "Orus";
  const hash = crypto.createHash("sha1").update(JSON.stringify({ voice, prompt })).digest("hex").slice(0, 12);
  fs.mkdirSync(cacheDir, { recursive: true });
  const cacheFile = path.join(cacheDir, `${voice.toLowerCase()}-v5-${hash}.json`);

  if (!force && fs.existsSync(cacheFile)) {
    const cached = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
    console.log(`[CACHE] Memakai ${voice} TTS cache: ${path.basename(cacheFile)}`);
    return { sampleRate: cached.sampleRate, pcmBuf: Buffer.from(cached.pcmBase64, "base64") };
  }

  const totalWords = config.segments.reduce((acc, s) => acc + s.tts.trim().split(/\s+/).length, 0);
  const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent";

  for (let attempt = 1; attempt <= 5; attempt++) {
    console.log(`[TTS] Memanggil Gemini TTS single-pass (voice: ${voice}, attempt ${attempt})...`);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      if ((res.status === 503 || res.status === 500 || res.status === 429) && attempt < 5) {
        console.warn(`  HTTP ${res.status} sementara, coba lagi dalam 6 detik...`);
        await new Promise((r) => setTimeout(r, 6000));
        continue;
      }
      throw new Error(`Gemini TTS HTTP ${res.status}: ${errText.slice(0, 500)}`);
    }

    const json = await res.json();
    const inline = (json?.candidates?.[0]?.content?.parts || []).find((p) => p?.inlineData?.data)?.inlineData;
    if (!inline?.data) throw new Error("Respons audio Gemini TTS kosong");
    const rateMatch = (inline.mimeType || "").match(/rate=(\d+)/);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    const pcmBuf = Buffer.from(inline.data, "base64");
    const rawDurSec = pcmBuf.length / 2 / sampleRate;
    const pace = totalWords / Math.max(1, rawDurSec);
    console.log(`  -> Durasi mentah: ${rawDurSec.toFixed(2)}s (${totalWords} kata, pace=${pace.toFixed(2)} kata/dtk)`);

    if (pace >= 1.35 || attempt === 5) {
      fs.writeFileSync(cacheFile, JSON.stringify({ sampleRate, pcmBase64: pcmBuf.toString("base64") }), "utf8");
      return { sampleRate, pcmBuf };
    }
    console.warn("  Terdeteksi kemungkinan audio dobel, mengulang request...");
    await new Promise((r) => setTimeout(r, 3000));
  }
}

function buildDemoNarration(config) {
  const segments = config.segments;
  const wordEvents = [];
  let cursor = 0.25;

  for (let sIdx = 0; sIdx < segments.length; sIdx++) {
    const words = segments[sIdx].display.split(/\s+/).filter(Boolean);
    for (let wIdx = 0; wIdx < words.length; wIdx++) {
      const w = words[wIdx];
      const dur = Math.max(0.22, Math.min(0.55, 0.14 + w.replace(/[^a-z0-9]/gi, "").length * 0.042));
      wordEvents.push({ segIdx: sIdx, wordIdx: wIdx, text: w, start: Number(cursor.toFixed(3)), end: Number((cursor + dur).toFixed(3)) });
      const pause = w.endsWith("...") || w.endsWith("?") ? 0.42 : /[.!]$/.test(w) ? 0.22 : 0.06;
      cursor += dur + pause;
    }
    cursor += 0.32;
  }

  const totalSec = Number((cursor + 0.45).toFixed(3));
  const N = Math.ceil(totalSec * SR);
  const voSamples = new Float64Array(N);
  for (const ev of wordEvents) {
    const i0 = Math.floor(ev.start * SR);
    const i1 = Math.min(N, Math.floor(ev.end * SR));
    const len = Math.max(1, i1 - i0);
    for (let i = i0; i < i1; i++) {
      const p = (i - i0) / len;
      const env = Math.sin(p * Math.PI) * (0.65 + 0.35 * Math.sin(p * Math.PI * 3));
      const t = i / SR;
      voSamples[i] = (Math.sin(2 * Math.PI * 158 * t) * 0.55 + Math.sin(2 * Math.PI * 316 * t) * 0.25) * env * 0.22;
    }
  }

  const { pages, segMap, beats } = buildTimelineFromWordList(config, wordEvents, totalSec, []);
  return { voSamples, totalSec, pages, segMap, beats };
}

function runWhisperAlignment(voWavPath, cacheDir, ffmpegBin, whisperCli, whisperModel) {
  if (!fs.existsSync(whisperCli) || !fs.existsSync(whisperModel)) return null;
  const wavBuf = fs.readFileSync(voWavPath);
  const sha = crypto.createHash("sha1").update(wavBuf).digest("hex").slice(0, 12);
  fs.mkdirSync(cacheDir, { recursive: true });
  const jsonCache = path.join(cacheDir, `whisper-mc0-${sha}.json`);
  if (fs.existsSync(jsonCache)) {
    console.log(`[ALIGN] Memakai cache Whisper alignment: ${path.basename(jsonCache)}`);
    return JSON.parse(fs.readFileSync(jsonCache, "utf8"));
  }

  console.log("[ALIGN] Menjalankan whisper-cli.exe lokal untuk sinkronisasi kata & adegan...");
  const tmp16k = path.join(cacheDir, `_tmp16k-${sha}.wav`);
  const outPrefix = path.join(cacheDir, `whisper-mc0-${sha}`);
  execFileSync(ffmpegBin, ["-y", "-i", voWavPath, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", tmp16k], {
    stdio: "ignore",
  });
  execFileSync(
    whisperCli,
    ["-m", whisperModel, "-l", "id", "-mc", "0", "-ojf", "-of", outPrefix, "-f", tmp16k],
    { stdio: "ignore" },
  );
  if (fs.existsSync(tmp16k)) fs.unlinkSync(tmp16k);
  return JSON.parse(fs.readFileSync(jsonCache, "utf8"));
}

function buildTimelineFromWordList(config, wordList, totalSec, valleys) {
  const segs = config.segments;
  const segMap = {};
  const pages = [];
  const segFirstStart = segs.map((_, sIdx) => wordList.find((w) => w.segIdx === sIdx)?.start ?? 0);
  const segLastEnd = segs.map((_, sIdx) => {
    const ws = wordList.filter((w) => w.segIdx === sIdx);
    return ws.length ? ws[ws.length - 1].end : 0;
  });

  const cuts = [0];
  for (let sIdx = 1; sIdx < segs.length; sIdx++) {
    const prevEnd = segLastEnd[sIdx - 1];
    const nextStart = segFirstStart[sIdx];
    const v = valleys.find((val) => val.endSec >= prevEnd - 0.15 && val.startSec <= nextStart + 0.15);
    const cut = v ? v.midSec : (prevEnd + nextStart) * 0.5;
    cuts.push(Number(cut.toFixed(3)));
  }
  cuts.push(Number(totalSec.toFixed(3)));

  for (let sIdx = 0; sIdx < segs.length; sIdx++) {
    segMap[segs[sIdx].key] = { start: cuts[sIdx], end: cuts[sIdx + 1] };
    const ws = wordList
      .filter((w) => w.segIdx === sIdx)
      .map((w) => ({ text: w.text, start: w.start, end: w.end }));

    const sentences = [];
    let curSent = [];
    for (const w of ws) {
      curSent.push(w);
      if (/[.!?]$/.test(w.text) || w.text.endsWith("...")) {
        sentences.push(curSent);
        curSent = [];
      }
    }
    if (curSent.length > 0) sentences.push(curSent);

    const maxWords = Math.max(2, config.maxWordsPerPage ?? 4);
    for (const sent of sentences) {
      const nChunks = Math.ceil(sent.length / maxWords);
      let idx = 0;
      for (let c = 0; c < nChunks; c++) {
        const size = Math.ceil((sent.length - idx) / (nChunks - c));
        const chunk = sent.slice(idx, idx + size);
        idx += size;
        pages.push({
          start: chunk[0].start,
          end: chunk[chunk.length - 1].end,
          text: chunk.map((x) => x.text).join(" "),
          words: chunk,
        });
      }
    }
  }

  const findWord = (segKey, needle) => {
    const sIdx = segs.findIndex((s) => s.key === segKey);
    const low = needle.toLowerCase();
    return wordList.find((w) => w.segIdx === sIdx && w.text.toLowerCase().includes(low));
  };

  const beats = {};
  for (const b of config.beats || []) {
    const found = findWord(b.seg, b.word);
    const segStart = segMap[b.seg]?.start ?? 0;
    beats[b.key] = found ? found.start : Number((segStart + b.fallbackOffsetSec).toFixed(3));
  }

  return { pages, segMap, beats };
}

function alignWithWhisper(config, whisperJson, samples) {
  const dict = config.phoneticDict || {};
  const wChars = [];
  for (const seg of whisperJson.transcription || []) {
    for (const tok of seg.tokens || []) {
      if (!tok.text || tok.text.startsWith("[_")) continue;
      const clean = normPhoneticChars(tok.text, dict);
      if (!clean) continue;
      const from = (tok.offsets?.from ?? 0) / 1000;
      const to = Math.max(from + 0.02, (tok.offsets?.to ?? from * 1000 + 40) / 1000);
      for (let i = 0; i < clean.length; i++) {
        const cStart = from + ((to - from) * i) / clean.length;
        const cEnd = from + ((to - from) * (i + 1)) / clean.length;
        wChars.push({ ch: clean[i], start: cStart, end: cEnd });
      }
    }
  }

  const wordList = [];
  const sChars = [];
  config.segments.forEach((seg, segIdx) => {
    const words = seg.display.split(/\s+/).filter(Boolean);
    words.forEach((w, wordIdx) => {
      const id = wordList.length;
      wordList.push({ id, segIdx, wordIdx, text: w, starts: [], ends: [] });
      const clean = normPhoneticChars(w, dict);
      for (const ch of clean) sChars.push({ ch, wordId: id });
    });
  });

  const N = sChars.length;
  const M = wChars.length;
  const dp = new Int32Array((N + 1) * (M + 1));
  const stride = M + 1;
  for (let i = 1; i <= N; i++) dp[i * stride] = -i;
  for (let j = 1; j <= M; j++) dp[j] = -j;
  for (let i = 1; i <= N; i++) {
    const sc = sChars[i - 1].ch;
    const row = i * stride;
    const prev = (i - 1) * stride;
    for (let j = 1; j <= M; j++) {
      const match = dp[prev + j - 1] + (sc === wChars[j - 1].ch ? 2 : -1);
      const del = dp[prev + j] - 1;
      const ins = dp[row + j - 1] - 1;
      dp[row + j] = match >= del && match >= ins ? match : del >= ins ? del : ins;
    }
  }

  let i = N;
  let j = M;
  while (i > 0 && j > 0) {
    const sc = sChars[i - 1].ch;
    const cur = dp[i * stride + j];
    if (cur === dp[(i - 1) * stride + (j - 1)] + (sc === wChars[j - 1].ch ? 2 : -1)) {
      if (sc === wChars[j - 1].ch) {
        const w = wordList[sChars[i - 1].wordId];
        w.starts.push(wChars[j - 1].start);
        w.ends.push(wChars[j - 1].end);
      }
      i--;
      j--;
    } else if (cur === dp[(i - 1) * stride + j] - 1) {
      i--;
    } else {
      j--;
    }
  }

  const totalSec = samples.length / SR;
  for (let k = 0; k < wordList.length; k++) {
    const w = wordList[k];
    if (w.starts.length > 0) {
      w.start = Math.min(...w.starts);
      w.end = Math.max(w.start + 0.08, Math.max(...w.ends));
    } else {
      w.start = null;
      w.end = null;
    }
  }
  for (let k = 0; k < wordList.length; k++) {
    if (wordList[k].start !== null) continue;
    const prevEnd = k > 0 ? wordList[k - 1].end : 0;
    let nextStart = totalSec;
    for (let nx = k + 1; nx < wordList.length; nx++) {
      if (wordList[nx].start !== null) {
        nextStart = wordList[nx].start;
        break;
      }
    }
    wordList[k].start = prevEnd + 0.02;
    wordList[k].end = Math.max(wordList[k].start + 0.1, nextStart - 0.02);
  }
  for (let k = 0; k < wordList.length; k++) {
    if (k > 0 && wordList[k].start < wordList[k - 1].end) {
      const mid = (wordList[k].start + wordList[k - 1].end) * 0.5;
      wordList[k - 1].end = Math.max(wordList[k - 1].start + 0.06, mid);
      wordList[k].start = mid + 0.005;
    }
    wordList[k].end = Math.max(wordList[k].start + 0.07, wordList[k].end);
    wordList[k].start = Number(wordList[k].start.toFixed(3));
    wordList[k].end = Number(wordList[k].end.toFixed(3));
  }

  return buildTimelineFromWordList(config, wordList, totalSec, detectValleys(samples));
}

function resolveTimeRef(at, segMap, beats) {
  if (typeof at === "number") return at;
  if (at && typeof at === "object") {
    const offset = at.offset ?? 0;
    if (at.beat && beats[at.beat] !== undefined) return beats[at.beat] + offset;
    if (at.segEnd && segMap[at.segEnd] !== undefined) return segMap[at.segEnd].end + offset;
    if (at.seg && segMap[at.seg] !== undefined) return segMap[at.seg].start + offset;
  }
  return 0;
}

function spliceSilenceIntoSamples(samples, cutSample, silenceSamples, sr = SR) {
  if (silenceSamples <= 0) return samples;
  const out = new Float64Array(samples.length + silenceSamples);
  const fadeLen = Math.min(Math.round(0.008 * sr), cutSample, samples.length - cutSample);
  for (let i = 0; i < cutSample; i++) {
    let g = 1;
    if (fadeLen > 0 && cutSample - i <= fadeLen) {
      g = (cutSample - i) / fadeLen;
    }
    out[i] = samples[i] * g;
  }
  for (let i = cutSample; i < samples.length; i++) {
    let g = 1;
    if (fadeLen > 0 && i - cutSample < fadeLen) {
      g = (i - cutSample) / fadeLen;
    }
    out[i + silenceSamples] = samples[i] * g;
  }
  return out;
}

/**
 * Menyisipkan jeda cold-open di t=0 (`coldOpenLeadSec`) dan jeda dramatis terencana (`dramaticPauses`)
 * sebelum segmen tertentu, lalu menggeser seluruh timestamp `pages`, `segMap`, dan `beats` secara presisi.
 */
export function applyColdOpenAndDramaticPauses(config, voSamples, pages, segMap, beats, sr = SR) {
  let curSamples = voSamples;
  const segKeys = config.segments.map((s) => s.key);
  const shiftAfter = (thresholdSec, deltaSec, includeTargetKey = null) => {
    if (deltaSec <= 0) return;
    const round3 = (v) => Number(v.toFixed(3));
    for (const p of pages) {
      if (p.start >= thresholdSec - 0.01) {
        p.start = round3(p.start + deltaSec);
        p.end = round3(p.end + deltaSec);
        for (const w of p.words || []) {
          w.start = round3(w.start + deltaSec);
          w.end = round3(w.end + deltaSec);
        }
      }
    }
    const targetIdx = includeTargetKey ? segKeys.indexOf(includeTargetKey) : 0;
    for (let i = 0; i < segKeys.length; i++) {
      const k = segKeys[i];
      if (!segMap[k]) continue;
      if (i >= targetIdx) {
        segMap[k].start = round3(segMap[k].start + deltaSec);
        segMap[k].end = round3(segMap[k].end + deltaSec);
      }
    }
    for (const bk of Object.keys(beats)) {
      if (beats[bk] >= thresholdSec - 0.01) {
        beats[bk] = round3(beats[bk] + deltaSec);
      }
    }
  };

  const leadSec = Math.max(0, Number(config.coldOpenLeadSec || 0));
  if (leadSec > 0) {
    const leadSamples = Math.round(leadSec * sr);
    const nextBuf = new Float64Array(curSamples.length + leadSamples);
    nextBuf.set(curSamples, leadSamples);
    curSamples = nextBuf;
    shiftAfter(0, leadSec, segKeys[0]);
  }

  const orderedPauses = (config.dramaticPauses || [])
    .filter((dp) => dp && dp.beforeSeg && Number(dp.duration) > 0 && segMap[dp.beforeSeg])
    .sort((a, b) => segKeys.indexOf(a.beforeSeg) - segKeys.indexOf(b.beforeSeg));

  for (const dp of orderedPauses) {
    const cutSec = segMap[dp.beforeSeg].start;
    const durSec = Number(dp.duration);
    const cutSample = Math.max(0, Math.min(curSamples.length, Math.round(cutSec * sr)));
    const pauseSamples = Math.round(durSec * sr);
    curSamples = spliceSilenceIntoSamples(curSamples, cutSample, pauseSamples, sr);
    shiftAfter(cutSec, durSec, dp.beforeSeg);
  }

  return curSamples;
}

async function fetchGeminiReactionClip(reaction, apiKey, cacheDir, force = false) {
  const voice = reaction.voice || "Puck";
  const maxDurSec = reaction.maxDurSec ?? 2.2;
  const prompt = [
    `Synthesize one very short, expressive Indonesian vocal reaction strictly for the text under #### TRANSCRIPT. Deliver it naturally as a quick character exclamation (${reaction.style || "spontaneous, punchy"}), with no extra words.`,
    "",
    "#### TRANSCRIPT:",
    reaction.text,
  ].join("\n");
  const hash = crypto.createHash("sha1").update(JSON.stringify({ voice, prompt })).digest("hex").slice(0, 12);
  fs.mkdirSync(cacheDir, { recursive: true });
  const cacheFile = path.join(cacheDir, `react-${voice.toLowerCase()}-${hash}.json`);

  let sampleRate = 24000;
  let pcmBuf;
  if (!force && fs.existsSync(cacheFile)) {
    const cached = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
    console.log(`[CACHE] Memakai reaksi ${voice} (${reaction.id}): ${path.basename(cacheFile)}`);
    sampleRate = cached.sampleRate;
    pcmBuf = Buffer.from(cached.pcmBase64, "base64");
  } else {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent";
    for (let attempt = 1; attempt <= 5; attempt++) {
      console.log(`[REACT] Memanggil Gemini TTS (${voice}: "${reaction.text}", attempt ${attempt})...`);
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } },
          },
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        if ((res.status === 503 || res.status === 500 || res.status === 429) && attempt < 5) {
          console.warn(`  HTTP ${res.status} sementara, coba lagi dalam 5 detik...`);
          await new Promise((r) => setTimeout(r, 5000));
          continue;
        }
        throw new Error(`Gemini Reaction TTS HTTP ${res.status}: ${errText.slice(0, 400)}`);
      }
      const json = await res.json();
      const inline = (json?.candidates?.[0]?.content?.parts || []).find((p) => p?.inlineData?.data)?.inlineData;
      if (!inline?.data) throw new Error(`Respons audio reaksi '${reaction.id}' kosong`);
      const rateMatch = (inline.mimeType || "").match(/rate=(\d+)/);
      sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
      pcmBuf = Buffer.from(inline.data, "base64");
      fs.writeFileSync(cacheFile, JSON.stringify({ sampleRate, pcmBase64: pcmBuf.toString("base64") }), "utf8");
      break;
    }
  }

  const trimmed = trimSilence(pcm16ToFloat(pcmBuf), sampleRate, 0.09, 0.008);
  const resampled = resample(trimmed, sampleRate, SR);
  const maxSamples = Math.max(Math.round(0.2 * SR), Math.round(maxDurSec * SR));
  const capped = resampled.length > maxSamples ? resampled.slice(0, maxSamples) : resampled;
  const fadeSamples = Math.min(capped.length, Math.round(0.045 * SR));
  for (let i = 0; i < fadeSamples; i++) {
    capped[capped.length - 1 - i] *= i / fadeSamples;
  }
  return normalize(capped, 0.2);
}

function autoFitPausesForReactions(config, reactionClips) {
  const segKeys = config.segments.map((s) => s.key);
  const outConfig = {
    ...config,
    dramaticPauses: (config.dramaticPauses || []).map((d) => ({ ...d })),
    musicDrops: (config.musicDrops || []).map((d) => ({ ...d })),
  };
  for (const rc of reactionClips) {
    const durSec = rc.samples.length / SR;
    const at = rc.def.at;
    if (typeof at === "number" && at < 0.5) {
      const neededLead = Number((at + durSec + 0.15).toFixed(3));
      outConfig.coldOpenLeadSec = Math.max(outConfig.coldOpenLeadSec || 0, neededLead);
    } else if (at && typeof at === "object" && at.segEnd) {
      const idx = segKeys.indexOf(at.segEnd);
      const nextKey = idx >= 0 ? segKeys[idx + 1] : null;
      if (!nextKey) continue;
      const neededPause = Number(((at.offset ?? 0) + durSec + 0.15).toFixed(3));
      const dp = outConfig.dramaticPauses.find((d) => d.beforeSeg === nextKey);
      if (dp) dp.duration = Math.max(dp.duration, neededPause);
      else outConfig.dramaticPauses.push({ beforeSeg: nextKey, duration: neededPause });
      for (const dr of outConfig.musicDrops) {
        if (dr.at && typeof dr.at === "object" && dr.at.segEnd === at.segEnd) {
          dr.duration = Math.max(dr.duration ?? 0.45, Number((neededPause - (dr.at.offset ?? 0) - 0.04).toFixed(3)));
        }
      }
    }
  }
  return outConfig;
}

function buildDemoReactionSamples(durSec = 0.38) {
  const n = Math.round(durSec * SR);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const p = i / n;
    const t = i / SR;
    const env = Math.sin(p * Math.PI) * (0.7 + 0.3 * Math.sin(p * Math.PI * 3));
    const f = 310 + 180 * Math.sin(p * Math.PI);
    out[i] = (Math.sin(2 * Math.PI * f * t) * 0.6 + Math.sin(2 * Math.PI * f * 2 * t) * 0.25) * env * 0.26;
  }
  return out;
}

function loadAudioSampleMono(workspaceRoot, ffmpegBin, relPath, cacheMap, opts = {}) {
  const { maxPeak = 0.24, maxBufferBytes = 64 * 1024 * 1024 } = opts;
  const cacheKey = `${relPath}::${maxPeak}`;
  if (cacheMap.has(cacheKey)) return cacheMap.get(cacheKey);
  const absPath = path.join(workspaceRoot, "assets-audio", relPath);
  if (!fs.existsSync(absPath)) {
    console.warn(`[SFX] Sample tidak ditemukan: ${relPath}`);
    cacheMap.set(cacheKey, null);
    return null;
  }
  const wavBuf = execFileSync(ffmpegBin, ["-v", "error", "-i", absPath, "-f", "wav", "-ac", "1", "-ar", String(SR), "pipe:1"], {
    maxBuffer: maxBufferBytes,
  });
  const dataMarker = wavBuf.indexOf(Buffer.from("data"));
  const dataOffset = dataMarker >= 0 ? dataMarker + 8 : 44;
  const samples = normalize(pcm16ToFloat(wavBuf.subarray(dataOffset)), maxPeak);
  cacheMap.set(cacheKey, samples);
  return samples;
}

export function computeStereoPanGains(pan = 0) {
  const p = Math.max(-1, Math.min(1, Number.isFinite(pan) ? pan : 0));
  const angle = ((p + 1) * Math.PI) / 4;
  return { left: Math.cos(angle), right: Math.sin(angle) };
}

function loadAudioSampleStereo(workspaceRoot, ffmpegBin, relPath, cacheMap, opts = {}) {
  const { maxPeak = 0.24, maxBufferBytes = 96 * 1024 * 1024 } = opts;
  const cacheKey = `stereo::${relPath}::${maxPeak}`;
  if (cacheMap.has(cacheKey)) return cacheMap.get(cacheKey);
  const absPath = path.join(workspaceRoot, "assets-audio", relPath);
  if (!fs.existsSync(absPath)) {
    console.warn(`[AUDIO] Sample stereo tidak ditemukan: ${relPath}`);
    cacheMap.set(cacheKey, null);
    return null;
  }
  const wavBuf = execFileSync(ffmpegBin, ["-v", "error", "-i", absPath, "-f", "wav", "-ac", "2", "-ar", String(SR), "pipe:1"], {
    maxBuffer: maxBufferBytes,
  });
  const dataMarker = wavBuf.indexOf(Buffer.from("data"));
  const dataOffset = dataMarker >= 0 ? dataMarker + 8 : 44;
  const pcm = wavBuf.subarray(dataOffset);
  const frames = Math.floor(pcm.length / 4);
  const left = new Float64Array(frames);
  const right = new Float64Array(frames);
  let peak = 1e-4;
  for (let i = 0; i < frames; i++) {
    const l = pcm.readInt16LE(i * 4) / 32768;
    const r = pcm.readInt16LE(i * 4 + 2) / 32768;
    left[i] = l;
    right[i] = r;
    const m = Math.max(Math.abs(l), Math.abs(r));
    if (m > peak) peak = m;
  }
  const gain = Math.min(maxPeak / peak, 1.5);
  for (let i = 0; i < frames; i++) {
    left[i] *= gain;
    right[i] *= gain;
  }
  const res = { left, right };
  cacheMap.set(cacheKey, res);
  return res;
}

/**
 * Menghasilkan sampel tekstur atmosfer ber-volume rendah sesuai tema episode.
 */
function sampleAmbientTexture(kind, t, lpNoise, whiteNoise) {
  if (!kind || kind === "none") return 0;
  if (kind === "breeze") {
    const swell = 0.55 + 0.45 * Math.sin(t * 0.75);
    return lpNoise * 0.22 * swell;
  }
  if (kind === "micro") {
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.4);
    const hum = Math.sin(2 * Math.PI * 110 * t) * 0.04 * pulse;
    const bubble = Math.sin(2 * Math.PI * (340 + 90 * Math.sin(t * 3.1)) * t) * Math.max(0, Math.sin(t * 4.2)) * 0.025;
    return lpNoise * 0.08 + hum + bubble;
  }
  if (kind === "city") {
    const rumble = Math.sin(2 * Math.PI * 64 * t) * 0.03 + lpNoise * 0.14;
    return rumble;
  }
  if (kind === "tech") {
    const phase = (t * 2.0) % 1;
    const ping = phase < 0.03 ? Math.sin(2 * Math.PI * 1760 * phase) * (1 - phase / 0.03) * 0.04 : 0;
    return ping + lpNoise * 0.05;
  }
  if (kind === "daylight") {
    const shimmer = (Math.sin(2 * Math.PI * 523.25 * t) + Math.sin(2 * Math.PI * 783.99 * t)) * 0.018 * (0.6 + 0.4 * Math.sin(t * 0.9));
    return shimmer + (lpNoise - whiteNoise * 0.02) * 0.06;
  }
  if (kind === "highway") {
    const wind = lpNoise * 0.22 * (0.85 + 0.15 * Math.sin(t * 1.3));
    const roadRoll = Math.sin(2 * Math.PI * 54 * t) * 0.04;
    return wind + roadRoll;
  }
  if (kind === "cabin") {
    const eng = Math.sin(2 * Math.PI * 68 * t) * 0.045 + Math.sin(2 * Math.PI * 136 * t) * 0.018;
    return eng + lpNoise * 0.06;
  }
  if (kind === "fanRoom") {
    const bladeChop = 0.72 + 0.28 * Math.sin(2 * Math.PI * 13.5 * t);
    const motorHum = Math.sin(2 * Math.PI * 60 * t) * 0.028;
    return lpNoise * 0.21 * bladeChop + motorHum;
  }
  return 0;
}

function buildStudioSynthBed(config, rootDir, workspaceRoot, ffmpegBin, totalSec, segMap, beats, voSamples = new Float64Array(0), resolvedReactions = []) {
  const N = Math.ceil(totalSec * SR);
  const outL = new Float64Array(N);
  const outR = new Float64Array(N);

  const moodStages = [{ startSec: 0, mood: config.synthMood || "curiosity", kick: false }];
  for (const ch of config.synthChanges || []) {
    if (segMap[ch.seg]) {
      moodStages.push({ startSec: segMap[ch.seg].start, mood: ch.mood, kick: Boolean(ch.kick) });
    }
  }
  moodStages.sort((a, b) => a.startSec - b.startSec);

  const sampleCache = new Map();
  const musicTrackSamples = config.musicTrack
    ? loadAudioSampleStereo(workspaceRoot, ffmpegBin, config.musicTrack, sampleCache, {
        maxPeak: config.musicTrackPeak ?? 0.24,
      })
    : null;
  const musicTrackOffsetSamples = Math.max(0, Math.round((config.musicTrackOffsetSec || 0) * SR));
  const twistAtSec = config.musicTrackTwistAt !== undefined ? resolveTimeRef(config.musicTrackTwistAt, segMap, beats) : null;
  const twistStartSample = twistAtSec !== null ? Math.round(twistAtSec * SR) : Number.POSITIVE_INFINITY;
  const twistOffsetSamples = Math.max(0, Math.round((config.musicTrackTwistOffsetSec ?? (config.musicTrackOffsetSec || 0) + 45) * SR));
  const twistFadeSamples = Math.round(0.25 * SR);
  const sfxEvents = (config.microSfx || []).map((s) => ({
    kind: s.kind || "beep",
    gain: s.gain ?? 0.32,
    pan: computeStereoPanGains(s.pan ?? 0),
    samples: s.file ? loadAudioSampleMono(workspaceRoot, ffmpegBin, s.file, sampleCache) : null,
    at: Math.max(0, resolveTimeRef(s.at, segMap, beats)),
    bp1: 0,
    bp2: 0,
  }));
  const foleyBeds = (config.foleyBeds || [])
    .map((fb) => ({
      track: loadAudioSampleStereo(workspaceRoot, ffmpegBin, fb.file, sampleCache, { maxPeak: 0.25 }),
      from: Math.max(0, resolveTimeRef(fb.from, segMap, beats)),
      to: Math.max(0, resolveTimeRef(fb.to, segMap, beats)),
      gain: fb.gain ?? 0.35,
      fadeSec: fb.fadeSec ?? 0.35,
    }))
    .filter((fb) => fb.track && fb.to > fb.from);

  const arpPattern = [0, 2, 1, 3, 2, 1, 3, 2];
  const baseStepDur = 60 / 108 / 2;
  const delaySamples = Math.round(baseStepDur * 1.5 * SR);
  const delayBuf = new Float64Array(N + delaySamples);
  const duckSource = new Float64Array(Math.max(N, voSamples.length));
  for (let i = 0; i < voSamples.length && i < duckSource.length; i++) duckSource[i] = voSamples[i];
  for (const r of resolvedReactions || []) {
    if (!r.samples) continue;
    const i0 = Math.round(r.start * SR);
    for (let k = 0; k < r.samples.length; k++) {
      const idx = i0 + k;
      if (idx >= 0 && idx < duckSource.length) duckSource[idx] += r.samples[k] * (r.gain ?? 0.95);
    }
  }
  const duckEnv = computeDuckingEnvelope(duckSource, N, SR, config.ducking);
  const resolvedDrops = (config.musicDrops || []).map((d) => ({
    at: Math.max(0, resolveTimeRef(d.at, segMap, beats)),
    duration: d.duration ?? 0.45,
  }));
  const dropEnv = computeMusicDropEnvelope(N, SR, resolvedDrops);
  const ambientKind = config.ambientTexture || "none";
  const ambientStages = (config.ambientStages || [])
    .map((a) => ({ at: segMap[a.seg]?.start ?? 0, kind: a.kind, gain: a.gain ?? 1 }))
    .sort((a, b) => a.at - b.at);

  let noiseState = 1234567;
  let lpNoise = 0;
  let lpPad = 0;
  let lpPluck = 0;

  for (let i = 0; i < N; i++) {
    const t = i / SR;
    let stage = moodStages[0];
    for (let s = 1; s < moodStages.length; s++) {
      if (t >= moodStages[s].startSec) stage = moodStages[s];
    }
    const spec = SYNTH_MOODS[stage.mood] || SYNTH_MOODS.curiosity;
    const stepDur = 60 / spec.bpm / 2;
    const chordDur = stepDur * 8;
    const chord = spec.chords[Math.floor(t / chordDur) % spec.chords.length];

    // Pad dengan harmonik ke-2 lembut + LFO filter warmth
    let rawPad = 0;
    for (let k = 0; k < chord.length; k++) {
      const f = chord[k];
      rawPad +=
        Math.sin(2 * Math.PI * f * t) * 0.22 +
        Math.sin(2 * Math.PI * (f * 1.003) * t) * 0.12 +
        Math.sin(2 * Math.PI * (f * 2.0) * t) * 0.045;
    }
    const padAlpha = 0.06 + spec.warmth * (0.5 + 0.5 * Math.sin(t * 0.45));
    lpPad += (rawPad * 0.19 - lpPad) * padAlpha;

    const stepIdx = Math.floor(t / stepDur);
    const stepT = t - stepIdx * stepDur;
    const arpFreq = chord[arpPattern[stepIdx % arpPattern.length]] * 2;
    const pluckEnv = Math.exp(-stepT * 10.5) * (1 - Math.exp(-stepT * 150));
    const rawPluck =
      (Math.sin(2 * Math.PI * arpFreq * t) +
        0.32 * Math.sin(4 * Math.PI * arpFreq * t) +
        0.12 * Math.sin(6 * Math.PI * arpFreq * t)) *
      pluckEnv *
      0.14;
    lpPluck += (rawPluck - lpPluck) * (0.2 + spec.warmth * 0.25);
    const delayed = delayBuf[i] * 0.32;
    delayBuf[i + delaySamples] = lpPluck + delayBuf[i] * 0.28;
    const pluck = lpPluck + delayed;

    let sub = 0;
    let kick = 0;
    if (stage.kick) {
      const beatT = (t - stage.startSec) % (stepDur * 2);
      const subEnv = 0.55 + 0.45 * Math.exp(-Math.max(0, beatT) * 5.5);
      sub = Math.sin(2 * Math.PI * (chord[0] * 0.25) * t) * subEnv * 0.22;
      if (beatT >= 0 && beatT < 0.085) {
        const kEnv = Math.exp(-beatT * 42) * (1 - Math.exp(-beatT * 500));
        const kFreq = 105 - (beatT / 0.085) * 63;
        kick = Math.sin(2 * Math.PI * kFreq * beatT) * kEnv * 0.18;
      }
    }

    noiseState = (noiseState * 1664525 + 1013904223) >>> 0;
    const white = (noiseState / 0xffffffff) * 2 - 1;
    lpNoise += (white - lpNoise) * 0.045;

    const texStage = ambientStages.reduce((acc, st) => (t >= st.at ? st : acc), { kind: ambientKind, gain: 1 });
    const tex = sampleAmbientTexture(texStage.kind, t, lpNoise, white) * 0.35 * texStage.gain;

    let sfxMixL = 0;
    let sfxMixR = 0;
    for (const ev of sfxEvents) {
      let sVal = 0;
      if (ev.samples) {
        const idx = i - Math.round(ev.at * SR);
        if (idx >= 0 && idx < ev.samples.length) sVal = ev.samples[idx] * ev.gain;
      } else {
        const dt = t - ev.at;
        if (ev.kind === "beep" && dt >= 0 && dt < 0.065) {
          sVal = Math.sin(2 * Math.PI * 2100 * dt) * Math.sin((dt / 0.065) * Math.PI) * 0.11;
        } else if (ev.kind === "whoosh" && Math.abs(dt) < 0.45) {
          const w = dt / 0.24;
          sVal = Math.exp(-w * w * 2.5) * lpNoise * 0.52;
        } else if (ev.kind === "wipe" && Math.abs(dt) < 0.32) {
          const w = dt / 0.18;
          sVal = Math.exp(-w * w * 3.0) * lpNoise * 0.42 + Math.sin(2 * Math.PI * (650 + dt * 900) * Math.max(0, dt + 0.2)) * 0.04;
        } else if (ev.kind === "pop" && dt >= 0 && dt < 0.085) {
          const pEnv = Math.exp(-dt * 42) * (1 - Math.exp(-dt * 400));
          sVal = Math.sin(2 * Math.PI * (520 - dt * 2800) * dt) * pEnv * 0.22;
        } else if (ev.kind === "riser" && dt >= -0.55 && dt < 0.05) {
          const p = (dt + 0.55) / 0.6;
          sVal = (Math.sin(2 * Math.PI * (240 + p * 680) * p) * 0.08 + lpNoise * 0.22) * p * p;
        } else if (ev.kind === "chime" && dt >= 0 && dt < 1.6) {
          const cEnv = Math.exp(-dt * 3.4) * (1 - Math.exp(-dt * 180));
          sVal = (Math.sin(2 * Math.PI * 1046.5 * dt) + 0.4 * Math.sin(2 * Math.PI * 1567.98 * dt)) * cEnv * 0.13;
        } else if (ev.kind === "subBoom" && dt >= 0 && dt < 0.65) {
          const bEnv = Math.exp(-dt * 5.2) * (1 - Math.exp(-dt * 120));
          sVal = Math.sin(2 * Math.PI * (72 - dt * 36) * dt) * bEnv * 0.26;
        } else if (ev.kind === "click" && dt >= 0 && dt < 0.025) {
          const cEnv = Math.exp(-dt * 190) * (1 - Math.exp(-dt * 1600));
          sVal = (Math.sin(2 * Math.PI * 1900 * dt) * 0.55 + Math.sin(2 * Math.PI * 420 * dt) * 0.45) * cEnv * 0.28;
        } else if (ev.kind === "shutter" && dt >= 0 && dt < 0.05) {
          const shEnv = Math.exp(-dt * 85) * (1 - Math.exp(-dt * 900));
          sVal = (white * 0.3 + Math.sin(2 * Math.PI * (920 - dt * 4200) * dt) * 0.35) * shEnv * 0.3;
        } else if (ev.kind === "squish" && dt >= 0 && dt < 0.14) {
          const qEnv = Math.sin((dt / 0.14) * Math.PI);
          const qFreq = 280 + Math.sin((dt / 0.14) * Math.PI) * 340;
          sVal = Math.sin(2 * Math.PI * qFreq * dt) * qEnv * 0.16;
        } else if (ev.kind === "squeak" && dt >= 0 && dt < 0.18) {
          const sqEnv = Math.sin((dt / 0.18) * Math.PI) * (1 - dt / 0.22);
          sVal = Math.sin(2 * Math.PI * (1450 + (dt / 0.18) * 800) * dt) * sqEnv * 0.09;
        } else if (ev.kind === "hum" && dt >= 0 && dt < 0.45) {
          const hEnv = Math.sin((dt / 0.45) * Math.PI);
          sVal = (Math.sin(2 * Math.PI * 95 * dt) * 0.5 + Math.sin(2 * Math.PI * 190 * dt) * 0.3 + Math.sin(2 * Math.PI * 285 * dt) * 0.15) * hEnv * 0.14;
        } else if (ev.kind === "coin" && dt >= 0 && dt < 0.28) {
          const fCoin = dt < 0.08 ? 1318.51 : 1975.53;
          const tCoin = dt < 0.08 ? dt : dt - 0.08;
          const coEnv = Math.exp(-tCoin * 14) * (1 - Math.exp(-tCoin * 450));
          sVal = Math.sin(2 * Math.PI * fCoin * tCoin) * coEnv * 0.14;
        } else if (ev.kind === "tireScreech" && dt >= 0 && dt < 0.5) {
          const p = dt / 0.5;
          const env = Math.min(1, dt / 0.025) * Math.exp(-dt * 2.4) * (1 - Math.pow(p, 4));
          const fCenter = 1350 - p * 320 + Math.sin(dt * 44) * 140;
          const omega = (2 * Math.PI * fCenter) / SR;
          const r = 0.965;
          const stickSlip = 0.58 + 0.42 * Math.sin(2 * Math.PI * 36 * dt);
          const y = (1 - r) * (white * stickSlip) + 2 * r * Math.cos(omega) * ev.bp1 - r * r * ev.bp2;
          ev.bp2 = ev.bp1;
          ev.bp1 = y;
          sVal = (lpNoise * 0.28 + Math.tanh(y * 3.8) * 0.34) * env;
        } else if (ev.kind === "carHorn" && dt >= 0 && dt < 0.36) {
          const env = Math.min(1, dt / 0.015) * (dt > 0.28 ? (0.36 - dt) / 0.08 : 1);
          const doppler = 1 - (dt / 0.36) * 0.045;
          const fA = 415 * doppler;
          const fB = 518 * doppler;
          sVal =
            (Math.sin(2 * Math.PI * fA * dt) +
              0.42 * Math.sin(4 * Math.PI * fA * dt) +
              Math.sin(2 * Math.PI * fB * dt) +
              0.38 * Math.sin(4 * Math.PI * fB * dt)) *
            env *
            0.12;
        } else if (ev.kind === "liquidSplash" && dt >= 0 && dt < 0.3) {
          const env = Math.exp(-dt * 8.5) * (1 - Math.exp(-dt * 280));
          const bub = Math.sin(2 * Math.PI * (380 + Math.sin(dt * 75) * 260) * dt);
          sVal = (white * 0.26 + bub * 0.18) * env;
        } else if (ev.kind === "whipPan" && dt >= -0.06 && dt < 0.16) {
          const p = (dt + 0.06) / 0.22;
          const env = Math.sin(p * Math.PI);
          const f = 180 + Math.sin(p * Math.PI) * 2100;
          sVal = (lpNoise * 0.45 + Math.sin(2 * Math.PI * f * (dt + 0.06)) * 0.08) * env;
        } else if (ev.kind === "subImpact" && dt >= 0 && dt < 0.72) {
          const bEnv = Math.exp(-dt * 4.5) * (1 - Math.exp(-dt * 220));
          const clickEnv = dt < 0.018 ? 1 - dt / 0.018 : 0;
          sVal = Math.sin(2 * Math.PI * (88 - dt * 58) * dt) * bEnv * 0.38 + white * clickEnv * 0.14;
        } else if (ev.kind === "boing" && dt >= 0 && dt < 0.24) {
          const p = dt / 0.24;
          const env = Math.exp(-dt * 8) * (1 - Math.exp(-dt * 300));
          const f = 230 + Math.sin(p * Math.PI * 1.5) * 260;
          sVal = Math.sin(2 * Math.PI * f * dt) * env * 0.22;
        } else if (ev.kind === "fanBlast" && dt >= 0 && dt < 0.55) {
          const p = dt / 0.55;
          const env = Math.sin(p * Math.PI) * (0.45 + 0.55 * Math.sin(Math.min(1, p * 2.2) * Math.PI * 0.5));
          const flutter = 0.65 + 0.35 * Math.sin(2 * Math.PI * 18 * dt);
          const gustTone = Math.sin(2 * Math.PI * (140 + p * 220) * dt) * 0.06;
          sVal = (lpNoise * 0.48 * flutter + gustTone) * env;
        } else if (ev.kind === "stampBuzz" && dt >= 0 && dt < 0.32) {
          const pEnv = Math.exp(-dt * 12) * (1 - Math.exp(-dt * 420));
          const slap = dt < 0.03 ? white * (1 - dt / 0.03) * 0.24 : 0;
          const punch = Math.sin(2 * Math.PI * (92 - dt * 145) * dt) * 0.36;
          const buzz = Math.sin(2 * Math.PI * 185 * dt) * Math.exp(-dt * 22) * 0.14;
          sVal = (punch + buzz) * pEnv + slap;
        } else if (ev.kind === "frostLock" && dt >= 0 && dt < 0.4) {
          const p = dt / 0.4;
          const env = Math.sin(p * Math.PI) * Math.exp(-dt * 2.5);
          const clickGate = Math.pow(Math.max(0, Math.sin(2 * Math.PI * 22 * dt)), 6);
          const crystal = (Math.sin(2 * Math.PI * 1880 * dt) + 0.6 * Math.sin(2 * Math.PI * 2460 * dt)) * clickGate * 0.14;
          const taut = Math.sin(2 * Math.PI * 155 * dt) * 0.12;
          sVal = (crystal + taut + white * 0.06) * env;
        } else if (ev.kind === "clockTickFast" && dt >= 0 && dt < 0.95) {
          const p = dt / 0.95;
          const env = Math.sin(p * Math.PI);
          const tickLocal = (dt * 13) % 1;
          const tickEnv = Math.exp(-tickLocal * 28);
          const wood = Math.sin(2 * Math.PI * 420 * dt) * 0.11;
          const crisp = Math.sin(2 * Math.PI * 1650 * dt) * 0.13 + white * 0.04;
          sVal = (wood + crisp) * tickEnv * env;
        } else if (ev.kind === "dryCrack" && dt >= 0 && dt < 0.48) {
          const p = dt / 0.48;
          const env = Math.exp(-dt * 5.5) * (1 - p * 0.3);
          const burst1 = dt < 0.03 ? Math.exp(-dt * 120) : 0;
          const burst2 = dt >= 0.12 && dt < 0.15 ? Math.exp(-(dt - 0.12) * 140) : 0;
          const burst3 = dt >= 0.25 && dt < 0.29 ? Math.exp(-(dt - 0.25) * 130) : 0;
          const snapGate = burst1 + burst2 * 0.85 + burst3 * 0.7;
          const dryTone = Math.sin(2 * Math.PI * 780 * dt) * 0.16 + white * 0.26;
          sVal = dryTone * snapGate * env;
        }
      }
      if (sVal !== 0) {
        sfxMixL += sVal * ev.pan.left * 1.414;
        sfxMixR += sVal * ev.pan.right * 1.414;
      }
    }

    for (const r of resolvedReactions || []) {
      if (!r.samples) continue;
      const idx = i - Math.round(r.start * SR);
      if (idx >= 0 && idx < r.samples.length) {
        const rv = r.samples[idx] * (r.gain ?? 0.95);
        sfxMixL += rv * r.pan.left * 1.414;
        sfxMixR += rv * r.pan.right * 1.414;
      }
    }

    let foleyL = 0;
    let foleyR = 0;
    for (const fb of foleyBeds) {
      if (t >= fb.from && t <= fb.to) {
        const fi = fb.fadeSec > 0 ? Math.min(1, (t - fb.from) / fb.fadeSec) : 1;
        const fo = fb.fadeSec > 0 ? Math.min(1, (fb.to - t) / fb.fadeSec) : 1;
        const env = Math.min(fi, fo) * fb.gain;
        const idx = i % fb.track.left.length;
        foleyL += fb.track.left[idx] * env;
        foleyR += fb.track.right[idx] * env;
      }
    }

    const fadeOutDur = config.seamlessLoop ? 0.15 : 0.45;
    const fadeOut = t > totalSec - fadeOutDur ? Math.max(0, (totalSec - t) / fadeOutDur) : 1;
    const fadeIn = t < 0.25 ? t / 0.25 : 1;
    let musicL = 0;
    let musicR = 0;
    if (musicTrackSamples) {
      const mIdx = (i + musicTrackOffsetSamples) % musicTrackSamples.left.length;
      const mMainL = musicTrackSamples.left[mIdx];
      const mMainR = musicTrackSamples.right[mIdx];
      if (i >= twistStartSample) {
        const dtS = i - twistStartSample;
        const tIdx = (dtS + twistOffsetSamples) % musicTrackSamples.left.length;
        const mix = dtS < twistFadeSamples ? dtS / twistFadeSamples : 1;
        musicL = mMainL * (1 - mix) + musicTrackSamples.left[tIdx] * mix + tex * 0.4;
        musicR = mMainR * (1 - mix) + musicTrackSamples.right[tIdx] * mix + tex * 0.4;
      } else {
        musicL = mMainL + tex * 0.4;
        musicR = mMainR + tex * 0.4;
      }
    } else {
      const synthVal = lpPad + pluck + sub + kick + tex;
      musicL = synthVal;
      musicR = synthVal;
    }
    const bedGain = duckEnv[i] * dropEnv[i];
    outL[i] = ((musicL + foleyL) * bedGain + sfxMixL) * fadeIn * fadeOut;
    outR[i] = ((musicR + foleyR) * bedGain + sfxMixR) * fadeIn * fadeOut;
  }

  const ceiling = musicTrackSamples ? 0.62 : 0.82;
  const limL = softLimitSamples(outL, 1.0, ceiling);
  const limR = softLimitSamples(outR, 1.0, ceiling);
  writeWav48kStereo(path.join(rootDir, "public", "music-bed.wav"), limL, limR);
}

export function validateEpisodeConfig(config) {
  assert.ok(Array.isArray(config.segments) && config.segments.length > 0, "segments tidak boleh kosong");
  const segKeys = new Set(config.segments.map((s) => s.key));
  assert.equal(segKeys.size, config.segments.length, "Key segment duplikat");

  for (const b of config.beats || []) {
    assert.ok(segKeys.has(b.seg), `Beat '${b.key}' merujuk seg '${b.seg}' yang tidak ada`);
  }
  assert.ok(SYNTH_MOODS[config.synthMood || "curiosity"], `synthMood '${config.synthMood}' tidak dikenal`);
  if (config.ambientTexture) {
    assert.ok(AMBIENT_TEXTURES.includes(config.ambientTexture), `ambientTexture '${config.ambientTexture}' tidak dikenal`);
  }
  for (const ch of config.synthChanges || []) {
    assert.ok(segKeys.has(ch.seg), `synthChanges merujuk seg '${ch.seg}' yang tidak ada`);
    assert.ok(SYNTH_MOODS[ch.mood], `mood '${ch.mood}' tidak dikenal`);
  }
  for (const dr of config.musicDrops || []) {
    assert.ok(dr && dr.at !== undefined, "Setiap musicDrops wajib memiliki properti 'at'");
  }
  if (config.musicTrack !== undefined) {
    assert.ok(
      typeof config.musicTrack === "string" && /\.(mp3|wav)$/i.test(config.musicTrack.trim()),
      "musicTrack harus string path relatif ke assets-audio/ berakhiran .mp3 atau .wav",
    );
  }
  for (const fb of config.foleyBeds || []) {
    assert.ok(fb && typeof fb.file === "string" && fb.from !== undefined && fb.to !== undefined, "Setiap foleyBeds wajib punya file, from, dan to");
  }
  for (const dp of config.dramaticPauses || []) {
    assert.ok(dp && segKeys.has(dp.beforeSeg) && Number(dp.duration) > 0, `dramaticPauses tidak valid: ${JSON.stringify(dp)}`);
  }
  for (const as of config.ambientStages || []) {
    assert.ok(as && segKeys.has(as.seg) && AMBIENT_TEXTURES.includes(as.kind), `ambientStages tidak valid: ${JSON.stringify(as)}`);
  }
  for (const vr of config.voiceReactions || []) {
    assert.ok(vr && typeof vr.id === "string" && typeof vr.text === "string" && vr.at !== undefined, `voiceReactions tidak valid: ${JSON.stringify(vr)}`);
  }
  const audioPaths = [
    config.musicTrack,
    ...(config.microSfx || []).map((s) => s.file),
    ...(config.foleyBeds || []).map((f) => f.file),
  ].filter(Boolean);
  for (const ap of audioPaths) {
    if (/music[\\/]corporate[\\/]/i.test(ap)) {
      console.warn(`[LICENSE WARNING] Track CC BY 4.0 terdeteksi ('${ap}') — wajib cantumkan kredit Sascha Ende!`);
    }
  }
}

export function runSelfCheck(config) {
  validateEpisodeConfig(config);

  assert.equal(numberToWordsId(0), "nol");
  assert.equal(numberToWordsId(16), "enambelas");
  assert.equal(numberToWordsId(25), "duapuluhlima");
  assert.equal(numberToWordsId(100), "seratus");
  assert.equal(numberToWordsId(1250), "seribuduaratuslimapuluh");
  assert.equal(numberToWordsId(1000000), "satujuta");
  assert.equal(normPhoneticChars("Rp 70% × 2,5°C di HP"), "rupiahtujuhpuluhpersenkali2koma5derajatcelciusdihape".replace("2koma5", "duakomalima"));

  const sr = 1000;
  const sig = new Float64Array(3000);
  sig.fill(0.2, 0, 500);
  sig.fill(0.2, 2500, 3000);
  const comp = compressLongSilences(sig, sr, 0.36);
  assert.ok(comp.length <= 1400, `Expected <= 1400 samples after compression, got ${comp.length}`);

  const env = computeDuckingEnvelope(sig, sig.length, sr, config.ducking);
  assert.ok(env[450] <= (config.ducking?.duckGain ?? 0.56) + 0.05, "Ducking harus turun saat VO aktif");
  assert.ok(env[2450] > 0.9, "Ducking harus pulih di zona sunyi");

  const dropEnv = computeMusicDropEnvelope(3000, sr, [{ at: 1.0, duration: 0.45 }]);
  assert.equal(dropEnv[200], 1, "Di luar window drop harus tetap 1");
  assert.ok(dropEnv[1200] < 0.05, "Di tengah window drop harus sunyi (< 0.05)");

  const voEnv = computeVoFrameEnvelope(sig, sr, 30, 90);
  assert.equal(voEnv.length, 90);
  assert.ok(voEnv[0] > 0.5 && voEnv[35] === 0, "VO_ENV harus membedakan zona suara dan sunyi");

  for (const tex of AMBIENT_TEXTURES) {
    const s = sampleAmbientTexture(tex, 0.5, 0.2, 0.1);
    assert.ok(Number.isFinite(s), `Ambient texture '${tex}' harus menghasilkan angka valid`);
  }

  const limited = softLimitSamples(new Float64Array([0, 2.5, -2.5]));
  assert.ok(limited[1] <= 0.891 && limited[2] >= -0.891 && Number.isFinite(limited[1]), "softLimitSamples harus membatasi puncak <= 0.89");

  const limitedMusic = softLimitSamples(new Float64Array([0, 2.5, -2.5]), 1.0, 0.62);
  assert.ok(limitedMusic[1] <= 0.621 && limitedMusic[2] >= -0.621, "softLimitSamples ceiling 0.62 harus dihormati");

  const pCenter = computeStereoPanGains(0);
  const pLeft = computeStereoPanGains(-1);
  assert.ok(Math.abs(pCenter.left - pCenter.right) < 1e-6 && pLeft.left > 0.99 && pLeft.right < 0.01, "computeStereoPanGains harus presisi");

  validateEpisodeConfig({
    segments: [{ key: "s1", tts: "halo", display: "halo" }],
    foleyBeds: [{ file: "sfx/rain.wav", from: 0, to: 3 }],
    dramaticPauses: [{ beforeSeg: "s1", duration: 0.5 }],
    ambientStages: [{ seg: "s1", kind: "highway" }],
    voiceReactions: [{ id: "r1", text: "Hah?!", at: 0.1 }],
  });

  // Uji coldOpenLeadSec + dramaticPauses shifting
  const testPages = [{ start: 0, end: 1.0, text: "satu", words: [{ text: "satu", start: 0, end: 1.0 }] }, { start: 1.1, end: 2.0, text: "dua", words: [{ text: "dua", start: 1.1, end: 2.0 }] }];
  const testSegs = { s1: { start: 0, end: 1.05 }, s2: { start: 1.05, end: 2.0 } };
  const testBeats = { b1: 0.4, b2: 1.5 };
  const shiftedSamples = applyColdOpenAndDramaticPauses(
    { segments: [{ key: "s1" }, { key: "s2" }], coldOpenLeadSec: 0.5, dramaticPauses: [{ beforeSeg: "s2", duration: 0.7 }] },
    new Float64Array(2000),
    testPages,
    testSegs,
    testBeats,
    1000,
  );
  assert.equal(shiftedSamples.length, 3200, "coldOpen + dramaticPause harus menambah durasi sampel tepat");
  assert.equal(testSegs.s1.start, 0.5);
  assert.equal(testSegs.s1.end, 1.55);
  assert.equal(testSegs.s2.start, 2.25);
  assert.equal(testBeats.b1, 0.9);
  assert.equal(testBeats.b2, 2.7);

  console.log("OK --check passed");
}

function writeTimelineAndCaptions(config, rootDir, totalSec, totalFrames, pages, segMap, beats, voEnv, reactionsMap = {}) {
  fs.mkdirSync(path.join(rootDir, "src"), { recursive: true });
  fs.writeFileSync(path.join(rootDir, "src", "captions.json"), JSON.stringify(pages, null, 2), "utf8");

  const tlLines = [
    `// Timeline otomatis v5.1 (${config.voice || "Orus"} + Whisper alignment + VO_ENV)`,
    `export const FPS = ${FPS};`,
    `export const TOTAL_SEC = ${totalSec};`,
    `export const TOTAL_FRAMES = ${totalFrames};`,
    "export const SEG = {",
  ];
  for (const s of config.segments) {
    const { start, end } = segMap[s.key];
    tlLines.push(`  ${s.key}: { start: ${start}, end: ${end} },`);
  }
  tlLines.push("} as const;");
  tlLines.push("export const BEATS = {");
  for (const [k, v] of Object.entries(beats)) {
    tlLines.push(`  ${k}: ${v},`);
  }
  tlLines.push("} as const;");
  tlLines.push(`export const REACTIONS = ${JSON.stringify(reactionsMap)} as const;`);
  tlLines.push(`export const VO_ENV: readonly number[] = ${JSON.stringify(voEnv)};`);
  fs.writeFileSync(path.join(rootDir, "src", "timeline.ts"), tlLines.join("\n") + "\n", "utf8");
}

export async function runEpisodeAudioV5(config, callerMetaUrl) {
  const scriptDir = path.dirname(fileURLToPath(callerMetaUrl));
  const rootDir = path.resolve(scriptDir, "..");
  const workspaceRoot = findWorkspaceRoot(rootDir);
  const cacheDir = path.join(scriptDir, ".vo-cache");
  const ffmpegBin =
    [
      path.join(rootDir, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe"),
      path.join(workspaceRoot, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe"),
    ].find((p) => fs.existsSync(p)) || "ffmpeg";
  const whisperCli = path.join(workspaceRoot, "tools", "whisper", "Release", "whisper-cli.exe");
  const whisperModel = path.join(workspaceRoot, "tools", "whisper", "ggml-small.bin");

  if (process.argv.includes("--check")) {
    runSelfCheck(config);
    return;
  }

  validateEpisodeConfig(config);
  const voPath = path.join(rootDir, "public", "vo.wav");
  fs.mkdirSync(path.join(rootDir, "public"), { recursive: true });

  if (process.argv.includes("--demo")) {
    console.log(`[DEMO] Menghasilkan VO & audio bed offline untuk ${config.episodeCode}...`);
    const { voSamples: rawVo, pages, segMap, beats } = buildDemoNarration(config);
    writeWav48kMono(voPath, rawVo);
    applyFfmpegLoudnorm(voPath, ffmpegBin, config.targetLufs ?? -14);
    let voSamples = readWav48kMono(voPath);
    voSamples = applyColdOpenAndDramaticPauses(config, voSamples, pages, segMap, beats, SR);
    writeWav48kMono(voPath, voSamples);
    const tailPadSec = config.seamlessLoop ? 0.14 : 0.4;
    const totalSec = Number((voSamples.length / SR + tailPadSec).toFixed(3));
    const totalFrames = Math.round(totalSec * FPS);
    const resolvedReactions = (config.voiceReactions || []).map((r) => {
      const start = Math.max(0, resolveTimeRef(r.at, segMap, beats));
      const samples = buildDemoReactionSamples(Math.min(0.45, r.maxDurSec ?? 0.38));
      return {
        id: r.id,
        text: r.text,
        start,
        end: Number((start + samples.length / SR).toFixed(3)),
        gain: r.gain ?? 0.95,
        pan: computeStereoPanGains(r.pan ?? 0),
        samples,
      };
    });
    const reactionsMap = Object.fromEntries(
      resolvedReactions.map((r) => [r.id, { start: Number(r.start.toFixed(3)), end: r.end, text: r.text }]),
    );
    const voEnv = computeVoFrameEnvelope(voSamples, SR, FPS, totalFrames);
    writeTimelineAndCaptions(config, rootDir, totalSec, totalFrames, pages, segMap, beats, voEnv, reactionsMap);
    buildStudioSynthBed(config, rootDir, workspaceRoot, ffmpegBin, totalSec, segMap, beats, voSamples, resolvedReactions);
    console.log(`OK --demo selesai: ${totalSec}s (${totalFrames} frames @ ${FPS}fps)`);
    return;
  }

  const syncOnly = process.argv.includes("--sync-only");
  const force = process.argv.includes("--force");
  const apiKey = loadApiKey(rootDir, workspaceRoot);
  let voSamples;

  if (syncOnly && fs.existsSync(voPath)) {
    console.log("[SYNC-ONLY] Memakai public/vo.wav yang sudah ada...");
    voSamples = readWav48kMono(voPath);
  } else {
    if (!apiKey) throw new Error("GEMINI_API_KEY tidak ditemukan di .env");
    const { sampleRate, pcmBuf } = await fetchGeminiSinglePass(config, apiKey, cacheDir, force);
    const trimmed = compressLongSilences(trimSilence(pcm16ToFloat(pcmBuf), sampleRate), sampleRate, config.maxPauseSec ?? 0.44);
    writeWavMono(voPath, normalize(trimmed, 0.17), sampleRate);
    const normed = applyFfmpegLoudnorm(voPath, ffmpegBin, config.targetLufs ?? -14);
    if (!normed) {
      writeWav48kMono(voPath, normalize(resample(trimmed, sampleRate, SR), 0.17));
    }
    voSamples = readWav48kMono(voPath);
  }

  const reactionClips = [];
  for (const r of config.voiceReactions || []) {
    if (!apiKey) throw new Error("GEMINI_API_KEY diperlukan untuk menghasilkan voiceReactions");
    const samples = await fetchGeminiReactionClip(r, apiKey, cacheDir, force);
    reactionClips.push({ def: r, samples });
  }
  const effectiveConfig = autoFitPausesForReactions(config, reactionClips);

  const whisperJson = runWhisperAlignment(voPath, cacheDir, ffmpegBin, whisperCli, whisperModel);
  if (!whisperJson) throw new Error("whisper-cli.exe / model tidak ditemukan");
  const { pages, segMap, beats } = alignWithWhisper(effectiveConfig, whisperJson, voSamples);

  if (!syncOnly) {
    const preLen = voSamples.length;
    voSamples = applyColdOpenAndDramaticPauses(effectiveConfig, voSamples, pages, segMap, beats, SR);
    if (voSamples.length !== preLen) {
      writeWav48kMono(voPath, voSamples);
    }
  }

  const tailPadSec = effectiveConfig.seamlessLoop ? 0.14 : 0.4;
  const totalSec = Number((voSamples.length / SR + tailPadSec).toFixed(3));
  const totalFrames = Math.round(totalSec * FPS);

  const resolvedReactions = reactionClips.map(({ def: r, samples }) => {
    const start = Math.max(0, resolveTimeRef(r.at, segMap, beats));
    const dur = samples.length / SR;
    console.log(`  [REACT] ${r.id.padEnd(10)} ${start.toFixed(2)}s -> ${(start + dur).toFixed(2)}s (${dur.toFixed(2)}s: "${r.text}")`);
    return {
      id: r.id,
      text: r.text,
      start,
      end: Number((start + dur).toFixed(3)),
      gain: r.gain ?? 0.95,
      pan: computeStereoPanGains(r.pan ?? 0),
      samples,
    };
  });
  const reactionsMap = Object.fromEntries(
    resolvedReactions.map((r) => [r.id, { start: Number(r.start.toFixed(3)), end: r.end, text: r.text }]),
  );

  const voEnv = computeVoFrameEnvelope(voSamples, SR, FPS, totalFrames);

  writeTimelineAndCaptions(effectiveConfig, rootDir, totalSec, totalFrames, pages, segMap, beats, voEnv, reactionsMap);
  buildStudioSynthBed(effectiveConfig, rootDir, workspaceRoot, ffmpegBin, totalSec, segMap, beats, voSamples, resolvedReactions);

  console.log(`\nOK Produksi Audio ${config.episodeCode} (${config.voice || "Orus"}) selesai: ${totalSec}s (${totalFrames} frames @ ${FPS}fps)`);
  for (const s of config.segments) {
    const { start, end } = segMap[s.key];
    console.log(`  ${s.key.padEnd(12)} ${start.toFixed(2)}s -> ${end.toFixed(2)}s`);
  }
  console.log("  BEATS:", JSON.stringify(beats));
}
