/**
 * Template Konfigurasi Audio Yuk Kepoo v7.2 (Stereo CC0 Music + Foley Beds + True Seamless Loop)
 */

import { runEpisodeAudioV5 } from "../../../shared-v5/audioEngineV5.mjs";

const EPISODE_CONFIG = {
  episodeCode: "TEMPLATE-V7",
  voice: "Orus",
  seamlessLoop: true,
  maxPauseSec: 0.4,
  directorNotes:
    "Style: warm, resonant, curious documentary narrator (Kurzgesagt style). Crisp native Indonesian pronunciation at ~2.35-2.45 words/sec.",
  phoneticDict: {
    zoom: "zum",
  },
  segments: [
    { key: "hook", tts: "Contoh hook episode baru yang langsung mematahkan mitos umum!", display: "Contoh hook episode baru yang langsung mematahkan mitos umum!" },
    { key: "zoom", tts: "Mari kita zum ke simulasi vektor hidupnya.", display: "Mari kita zoom ke simulasi vektor hidupnya." },
    { key: "twist", tts: "Ternyata mekanismenya bekerja pintar seperti sistem alam.", display: "Ternyata mekanismenya bekerja pintar seperti sistem alam." },
    { key: "riset", tts: "Riset membuktikan angka 100% nyata di laboratorium.", display: "Riset membuktikan angka 100% nyata di laboratorium." },
    { key: "loopClose", tts: "Jadi sekarang kamu tahu jawabannya. Karena begitu prosesnya dimulai...", display: "Jadi sekarang kamu tahu jawabannya. Karena begitu prosesnya dimulai..." },
  ],
  beats: [
    { key: "hookDrop", seg: "hook", word: "mematahkan", fallbackOffsetSec: 4.5 },
    { key: "zoomAction", seg: "zoom", word: "vektor", fallbackOffsetSec: 3.0 },
    { key: "twistReveal", seg: "twist", word: "pintar", fallbackOffsetSec: 2.5 },
    { key: "risetStat", seg: "riset", word: "100%", fallbackOffsetSec: 2.5 },
    { key: "loopQuestion", seg: "loopClose", word: "jawabannya.", fallbackOffsetSec: 2.5 },
  ],
  musicTrack: "music/happy-dance.mp3",
  musicTrackOffsetSec: 0,
  musicTrackPeak: 0.2,
  musicTrackTwistAt: { beat: "twistReveal" },
  musicTrackTwistOffsetSec: 45,
  foleyBeds: [],
  ambientTexture: "micro",
  musicDrops: [{ at: { beat: "twistReveal", offset: -0.1 }, duration: 0.42 }],
  microSfx: [
    { file: "sfx/click_001.wav", at: 0.15, gain: 0.52, pan: -0.2 },
    { file: "sfx-pack/whoosh-hit-2.wav", at: { seg: "zoom", offset: -0.05 }, gain: 0.65, pan: 0.15 },
    { file: "sfx-pack/classic-chime.wav", at: { beat: "risetStat" }, gain: 0.58, pan: 0.2 },
  ],
  ducking: { threshold: 0.025, duckGain: 0.48, attackMs: 45, releaseMs: 280 },
};

runEpisodeAudioV5(EPISODE_CONFIG, import.meta.url).catch((err) => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
