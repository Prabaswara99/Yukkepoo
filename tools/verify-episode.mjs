/**
 * Verifikator Episode Otomatis Yuk Kepoo v7.2:
 *   node tools/verify-episode.mjs <slug-episode> [--qa]
 *   node tools/verify-episode.mjs --check
 */

import assert from "node:assert/strict";
import { execFileSync, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(__dirname, "..");

export function parseTimelineMetrics(tsContent) {
  const secMatch = tsContent.match(/export const TOTAL_SEC\s*=\s*([0-9.]+)\s*;/);
  const fpsMatch = tsContent.match(/export const FPS\s*=\s*([0-9]+)\s*;/);
  const framesMatch = tsContent.match(/export const TOTAL_FRAMES\s*=\s*([0-9]+)\s*;/);
  const segMatches = [...tsContent.matchAll(/(\w+):\s*\{\s*start:\s*([0-9.]+)\s*,\s*end:\s*([0-9.]+)\s*\}/g)];
  return {
    fps: fpsMatch ? Number(fpsMatch[1]) : 30,
    totalSec: secMatch ? Number(secMatch[1]) : 0,
    totalFrames: framesMatch ? Number(framesMatch[1]) : 0,
    segments: segMatches.map((m) => ({ key: m[1], start: Number(m[2]), end: Number(m[3]) })),
  };
}

export function pickQaFrames(segments, fps, totalFrames, count = 9) {
  const frames = [];
  if (segments.length > 0) {
    for (const seg of segments) {
      const mid = (seg.start + seg.end) * 0.5;
      const late = seg.start + (seg.end - seg.start) * 0.85;
      frames.push(Math.round((seg.start + 0.35) * fps));
      frames.push(Math.round(mid * fps));
      frames.push(Math.round(late * fps));
    }
  }
  const uniq = [...new Set(frames.map((f) => Math.max(0, Math.min(Math.max(0, totalFrames - 2), f))))].sort((a, b) => a - b);
  if (uniq.length <= count) {
    while (uniq.length < count && totalFrames > 2) {
      const f = Math.round(((uniq.length + 0.5) / count) * (totalFrames - 2));
      if (!uniq.includes(f)) uniq.push(f);
      else break;
    }
    return uniq.sort((a, b) => a - b);
  }
  const step = (uniq.length - 1) / (count - 1);
  return Array.from({ length: count }, (_, i) => uniq[Math.round(i * step)]);
}

export function validateLoudnormOutput(stderrText) {
  const jsonMatch = stderrText.match(/\{\s*"input_i"\s*:[\s\S]*?\}/);
  assert.ok(jsonMatch, "Output JSON loudnorm ffmpeg tidak ditemukan");
  const data = JSON.parse(jsonMatch[0]);
  const i = Number(data.input_i);
  const tp = Number(data.input_tp);
  assert.ok(Number.isFinite(i) && i >= -16.5 && i <= -11.5, `Loudness ${i} LUFS di luar rentang -16..-12`);
  assert.ok(Number.isFinite(tp) && tp <= -1.2, `True Peak ${tp} dBTP melewati batas -1.2 dBTP`);
  return { inputI: i, inputTp: tp };
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function decodePngRgba(filePath) {
  const buf = fs.readFileSync(filePath);
  let pos = 8;
  let width = 0;
  let height = 0;
  let colorType = 6;
  const idats = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
    } else if (type === "IDAT") {
      idats.push(data);
    } else if (type === "IEND") break;
    pos += 12 + len;
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const stride = width * bpp;
  const pixels = Buffer.alloc(width * height * 4);
  const cur = Buffer.alloc(stride);
  const prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)];
    const rowOff = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const val = raw[rowOff + x];
      const a = x >= bpp ? cur[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let rec = val;
      if (f === 1) rec = (val + a) & 0xff;
      else if (f === 2) rec = (val + b) & 0xff;
      else if (f === 3) rec = (val + ((a + b) >> 1)) & 0xff;
      else if (f === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        rec = (val + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
      }
      cur[x] = rec;
    }
    cur.copy(prev);
    for (let px = 0; px < width; px++) {
      const dst = (y * width + px) * 4;
      const src = px * bpp;
      pixels[dst] = cur[src];
      pixels[dst + 1] = cur[src + 1];
      pixels[dst + 2] = cur[src + 2];
      pixels[dst + 3] = bpp === 4 ? cur[src + 3] : 255;
    }
  }
  return { width, height, pixels };
}

function stitchContactSheetPng(tilePaths, outPath, cols = 3) {
  const rows = Math.ceil(tilePaths.length / cols);
  const cellW = 360;
  const cellH = 640;
  const W = cols * cellW;
  const H = rows * cellH;
  const scanlines = Buffer.alloc((W * 4 + 1) * H);
  for (let idx = 0; idx < tilePaths.length; idx++) {
    const img = decodePngRgba(tilePaths[idx]);
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    for (let y = 0; y < cellH; y++) {
      const sy = Math.min(img.height - 1, Math.floor((y * img.height) / cellH));
      const dstRow = (row * cellH + y) * (W * 4 + 1) + 1;
      for (let x = 0; x < cellW; x++) {
        const sx = Math.min(img.width - 1, Math.floor((x * img.width) / cellW));
        const sIdx = (sy * img.width + sx) * 4;
        const dIdx = dstRow + (col * cellW + x) * 4;
        scanlines[dIdx] = img.pixels[sIdx];
        scanlines[dIdx + 1] = img.pixels[sIdx + 1];
        scanlines[dIdx + 2] = img.pixels[sIdx + 2];
        scanlines[dIdx + 3] = img.pixels[sIdx + 3];
      }
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const idat = zlib.deflateSync(scanlines, { level: 4 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  fs.writeFileSync(outPath, Buffer.concat([sig, pngChunk("IHDR", ihdr), pngChunk("IDAT", idat), pngChunk("IEND", Buffer.alloc(0))]));
}

function getFfmpegPath(epDir) {
  const candidates = [
    path.join(epDir, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe"),
    path.join(WORKSPACE_ROOT, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe"),
  ];
  return candidates.find((p) => fs.existsSync(p)) || "ffmpeg";
}

function runCheck() {
  const sampleTs = `export const FPS = 30;\nexport const TOTAL_SEC = 48.5;\nexport const TOTAL_FRAMES = 1455;\nexport const SEG = { a: { start: 0, end: 15 }, b: { start: 15, end: 48 } } as const;`;
  const m = parseTimelineMetrics(sampleTs);
  assert.equal(m.fps, 30);
  assert.equal(m.totalSec, 48.5);
  assert.equal(m.segments.length, 2);
  const qf = pickQaFrames(m.segments, m.fps, m.totalFrames, 9);
  assert.ok(qf.length >= 6 && qf.every((f) => f >= 0 && f < m.totalFrames));

  const ln = validateLoudnormOutput(`{"input_i": "-14.12", "input_tp": "-1.95", "input_lra": "2.00"}`);
  assert.equal(ln.inputI, -14.12);
  assert.equal(ln.inputTp, -1.95);
  assert.throws(() => validateLoudnormOutput(`{"input_i": "-14.0", "input_tp": "-0.50"}`), /True Peak/);
  console.log("OK --check passed");
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--check")) {
    runCheck();
    return;
  }

  const slug = args.find((a) => !a.startsWith("--"));
  const runQa = args.includes("--qa");
  if (!slug) {
    throw new Error("Pemakaian: node tools/verify-episode.mjs <slug-episode> [--qa]");
  }

  const epDir = path.join(WORKSPACE_ROOT, "episodes", slug);
  if (!fs.existsSync(epDir)) {
    throw new Error(`Folder episode tidak ditemukan: ${epDir}`);
  }

  console.log(`\n=== VERIFIKASI YUK KEPOO: ${slug} ===`);

  // 1. TypeScript check
  execSync("npx tsc --noEmit", { cwd: epDir, stdio: "inherit" });
  console.log("[1/4] TypeScript (tsc --noEmit): OK");

  // 2. Audio script check + license scan
  const audioScript = path.join(epDir, "scripts", "produce_audio_v5.mjs");
  execFileSync(process.execPath, [audioScript, "--check"], { cwd: epDir, stdio: "inherit" });
  const audioText = fs.readFileSync(audioScript, "utf8");
  if (/music[\\/]corporate[\\/]/i.test(audioText)) {
    console.warn("[WARNING] Audio memakai folder music/corporate/ (CC BY 4.0) — wajib cantumkan kredit!");
  }
  console.log("[2/4] Konfigurasi audio & lisensi: OK");

  // 3. Timeline duration & composition check
  const timelinePath = path.join(epDir, "src", "timeline.ts");
  const tm = parseTimelineMetrics(fs.readFileSync(timelinePath, "utf8"));
  assert.ok(tm.totalSec >= 35 && tm.totalSec <= 60, `Durasi ${tm.totalSec}s di luar target Shorts (35s–60s)`);
  console.log(`[3/4] Timeline: ${tm.totalSec}s (${tm.totalFrames} frames @ ${tm.fps}fps, ${tm.segments.length} babak) OK`);

  const rootTsx = fs.readFileSync(path.join(epDir, "src", "Root.tsx"), "utf8");
  const compMatch = rootTsx.match(/<Composition[\s\S]*?id="([^"]+)"/);
  const compId = compMatch ? compMatch[1] : "EpisodeV5";
  const thumbMatch = rootTsx.match(/<Still[\s\S]*?id="([^"]*Thumbnail[^"]*)"/);
  const thumbId = thumbMatch ? thumbMatch[1] : null;
  const ffmpegBin = getFfmpegPath(epDir);

  const captionsPath = path.join(epDir, "src", "captions.json");
  if (fs.existsSync(captionsPath)) {
    const caps = JSON.parse(fs.readFileSync(captionsPath, "utf8"));
    const avgWords =
      caps.length > 0
        ? (caps.reduce((acc, p) => acc + (p.words ? p.words.length : 0), 0) / caps.length).toFixed(2)
        : "0";
    console.log(`[QA-INFO] Subtitle: ${caps.length} halaman (rata-rata ${avgWords} kata/halaman)`);
  }

  // 4. Optional QA contact sheet + auto-thumbnail
  if (runQa) {
    const outDir = path.join(epDir, "out");
    fs.mkdirSync(outDir, { recursive: true });
    if (thumbId) {
      execSync(`npx remotion still ${thumbId} out/thumbnail.png`, { cwd: epDir, stdio: "inherit" });
      console.log(`[QA] Thumbnail (${thumbId}) tersimpan di: episodes/${slug}/out/thumbnail.png`);
    }
    const frames = pickQaFrames(tm.segments, tm.fps, tm.totalFrames, 18);
    const tileFiles = [];
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i];
      const relOut = `out/_qa-${String(i + 1).padStart(2, "0")}.png`;
      tileFiles.push(path.join(epDir, relOut));
      execSync(`npx remotion still ${compId} ${relOut} --frame=${f}`, { cwd: epDir, stdio: "inherit" });
    }
    const sheetPath = path.join(outDir, "qa-contact-sheet.png");
    stitchContactSheetPng(tileFiles, sheetPath, 6);
    for (const tf of tileFiles) {
      if (fs.existsSync(tf)) fs.unlinkSync(tf);
    }
    console.log(`[QA] Contact sheet 6x3 (${frames.join(",")}) tersimpan di: episodes/${slug}/out/qa-contact-sheet.png`);
    console.log("[QA Rubric v8 - skor 1-5, wajib >=4 semua]:");
    console.log("  1. Kenyataan   : objek dikenali tanpa label & sesuai rujukan anatomi/fisika");
    console.log("  2. Konsistensi : angka/label sama dengan VO & konsisten antar babak");
    console.log("  3. Kedalaman   : 3 lapis terbaca + blur/haze di lapis jauh");
    console.log("  4. Cahaya      : satu arah cahaya + shadow & highlight di objek hero");
    console.log("  5. Komposisi   : tanpa area kosong >25% frame + variasi jenis shot");
    console.log("  6. Teks        : maksimal 1 label aktif per shot, tanpa kartu teks berat");
    console.log("  7. Gerak       : tanpa frame statis >2 dtk & event utama memakai spring");
  }

  // 5. MP4 verification if rendered
  const mp4Path = path.join(epDir, "out", `${slug}.mp4`);
  if (fs.existsSync(mp4Path)) {
    const sizeBytes = fs.statSync(mp4Path).size;
    const sizeMb = (sizeBytes / 1048576).toFixed(2);
    const probeJson = execFileSync(
      process.execPath,
      [
        "-e",
        `const {spawnSync}=require('child_process');const r=spawnSync(process.argv[1],['-i',process.argv[2],'-vn','-af','loudnorm=I=-14:TP=-1.2:LRA=9:print_format=json','-f','null',process.platform==='win32'?'NUL':'/dev/null'],{encoding:'utf8'});process.stdout.write(r.stderr||'');`,
        ffmpegBin,
        mp4Path,
      ],
      { encoding: "utf8" },
    );
    const { inputI, inputTp } = validateLoudnormOutput(probeJson);
    const is1080 = /1080x1920/.test(probeJson);
    const isBt709 = /bt709/.test(probeJson);
    assert.ok(is1080, "Resolusi MP4 wajib 1080x1920");
    console.log(
      `[4/4] MP4 Verified: ${sizeMb} MB (${sizeBytes} bytes) | 1080x1920 | ${isBt709 ? "bt709" : "non-bt709"} | ${inputI} LUFS | ${inputTp} dBTP`,
    );
  } else {
    console.log("[4/4] MP4 belum dirender (lewati pemeriksaan file video).");
  }

  console.log(`OK Verifikasi ${slug} selesai.\n`);
}

try {
  main();
} catch (err) {
  console.error("ERROR:", err.message);
  process.exit(1);
}
