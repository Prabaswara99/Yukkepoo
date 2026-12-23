import React, { useId } from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const KV5 = {
  deepNavy: "#0b132b",
  indigo: "#1c2541",
  slateBlue: "#26365e",
  coral: "#ff6b4a",
  coralLight: "#ff8c69",
  coralDark: "#c93d1f",
  gold: "#ffd166",
  goldDeep: "#f2b705",
  cyan: "#38e8ff",
  cyanDeep: "#0ea5e9",
  mint: "#4ade80",
  cream: "#fff5e4",
  creamShade: "#ebd8bc",
  white: "#ffffff",
} as const;

export type ParticleVariant = "sparkles" | "frost" | "spores" | "embers" | "bubbles" | "data";
export type BackdropVariant = "room" | "city" | "nature" | "cellular" | "lab" | "cosmic" | "none";

export type V5Theme = {
  bgTop: string;
  bgMid: string;
  floor: string;
  accent: string;
  highlight: string;
  subAccent: string;
  particleVariant?: ParticleVariant;
  backdropVariant?: BackdropVariant;
};

export type V5ThemeKey =
  | "indigo"
  | "plum"
  | "emerald"
  | "teal"
  | "daylight"
  | "sunset"
  | "clinical"
  | "cyber"
  | "cosmos"
  | "savanna"
  | "arctic"
  | "volcano"
  | "parchment"
  | "candy"
  | "forest"
  | "blueprint";

export const V5_THEMES: Record<V5ThemeKey, V5Theme> = {
  indigo: {
    bgTop: "#091026",
    bgMid: "#1b2647",
    floor: "#0d152e",
    accent: "#38e8ff",
    highlight: "#ffd166",
    subAccent: "#4ade80",
    particleVariant: "frost",
    backdropVariant: "room",
  },
  plum: {
    bgTop: "#160b24",
    bgMid: "#2d1647",
    floor: "#12091e",
    accent: "#4ade80",
    highlight: "#ff6b4a",
    subAccent: "#ffd166",
    particleVariant: "spores",
    backdropVariant: "cellular",
  },
  emerald: {
    bgTop: "#071c17",
    bgMid: "#12382f",
    floor: "#061511",
    accent: "#ffd166",
    highlight: "#4ade80",
    subAccent: "#38e8ff",
    particleVariant: "sparkles",
    backdropVariant: "nature",
  },
  teal: {
    bgTop: "#081c24",
    bgMid: "#133947",
    floor: "#07151c",
    accent: "#ff8c69",
    highlight: "#ffd166",
    subAccent: "#38e8ff",
    particleVariant: "bubbles",
    backdropVariant: "city",
  },
  daylight: {
    bgTop: "#0f3460",
    bgMid: "#1e6091",
    floor: "#0b2545",
    accent: "#ffd166",
    highlight: "#ff8c69",
    subAccent: "#4ade80",
    particleVariant: "sparkles",
    backdropVariant: "city",
  },
  sunset: {
    bgTop: "#241023",
    bgMid: "#5c2038",
    floor: "#1a0b1a",
    accent: "#ffd166",
    highlight: "#ff6b4a",
    subAccent: "#38e8ff",
    particleVariant: "embers",
    backdropVariant: "room",
  },
  clinical: {
    bgTop: "#0b222d",
    bgMid: "#164659",
    floor: "#081921",
    accent: "#4ade80",
    highlight: "#38e8ff",
    subAccent: "#ffd166",
    particleVariant: "bubbles",
    backdropVariant: "lab",
  },
  cyber: {
    bgTop: "#070b22",
    bgMid: "#1a1f5c",
    floor: "#050819",
    accent: "#38e8ff",
    highlight: "#c084fc",
    subAccent: "#4ade80",
    particleVariant: "data",
    backdropVariant: "cosmic",
  },
  cosmos: {
    bgTop: "#050714",
    bgMid: "#1a1142",
    floor: "#04050e",
    accent: "#38e8ff",
    highlight: "#ff5e99",
    subAccent: "#ffd166",
    particleVariant: "sparkles",
    backdropVariant: "cosmic",
  },
  savanna: {
    bgTop: "#3d1f0d",
    bgMid: "#8a4b1e",
    floor: "#261207",
    accent: "#ffd166",
    highlight: "#ff8c42",
    subAccent: "#7ee081",
    particleVariant: "embers",
    backdropVariant: "nature",
  },
  arctic: {
    bgTop: "#0e3447",
    bgMid: "#2a7b9b",
    floor: "#092230",
    accent: "#a5f3fc",
    highlight: "#ffffff",
    subAccent: "#ffd166",
    particleVariant: "frost",
    backdropVariant: "nature",
  },
  volcano: {
    bgTop: "#1c090c",
    bgMid: "#5e141f",
    floor: "#120507",
    accent: "#ff5a36",
    highlight: "#ffd166",
    subAccent: "#ff9f68",
    particleVariant: "embers",
    backdropVariant: "cosmic",
  },
  parchment: {
    bgTop: "#2e251b",
    bgMid: "#6e583b",
    floor: "#1f1912",
    accent: "#f6d38b",
    highlight: "#ff8c69",
    subAccent: "#7dd3c0",
    particleVariant: "sparkles",
    backdropVariant: "room",
  },
  candy: {
    bgTop: "#2b0f33",
    bgMid: "#6b2170",
    floor: "#1c0921",
    accent: "#ff79c6",
    highlight: "#ffd166",
    subAccent: "#38e8ff",
    particleVariant: "bubbles",
    backdropVariant: "room",
  },
  forest: {
    bgTop: "#0d2414",
    bgMid: "#245931",
    floor: "#08170c",
    accent: "#a3e635",
    highlight: "#ffd166",
    subAccent: "#38bdf8",
    particleVariant: "spores",
    backdropVariant: "nature",
  },
  blueprint: {
    bgTop: "#0a2240",
    bgMid: "#184e8a",
    floor: "#07182e",
    accent: "#7dd3fc",
    highlight: "#ffd166",
    subAccent: "#ffffff",
    particleVariant: "data",
    backdropVariant: "lab",
  },
};

export const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export type CapWord = { text: string; start: number; end: number };
export type CapPage = { start: number; end: number; text: string; words: CapWord[] };

export const useSec = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  return { frame, fps, durationInFrames, t: frame / fps };
};

export const useSpeakingFromCaptions = (captions: CapPage[]): boolean => {
  const { t } = useSec();
  return captions.some((p) => p.words.some((w) => t >= w.start && t <= w.end));
};

/**
 * Mengembalikan amplitudo bukaan mulut kontinu (0..1) dari VO_ENV[frame] atau modulasi kata aktif.
 */
export const useVoAmplitude = (captions: CapPage[], voEnv?: readonly number[]): number => {
  const { frame, t } = useSec();
  if (voEnv && voEnv.length > 0) {
    const idx = Math.max(0, Math.min(voEnv.length - 1, frame));
    return voEnv[idx] ?? 0;
  }
  const activeWord = captions.flatMap((p) => p.words).find((w) => t >= w.start && t <= w.end);
  if (!activeWord) return 0;
  const dur = Math.max(0.08, activeWord.end - activeWord.start);
  const p = (t - activeWord.start) / dur;
  return Math.sin(p * Math.PI) * (0.55 + 0.45 * Math.abs(Math.sin(t * 19)));
};

const PARTICLE_SEEDS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  x: ((i * 197 + 83) % 980) + 50,
  y: ((i * 271 + 120) % 1320) + 100,
  r: 3.2 + (i % 4) * 2.2,
  speed: 14 + (i % 5) * 6,
  phase: i * 0.9,
  colorIdx: i % 3,
}));

export const AmbientParticles: React.FC<{
  opacity?: number;
  variant?: ParticleVariant;
  theme?: V5Theme;
}> = ({ opacity = 0.55, variant = "sparkles", theme }) => {
  const { t } = useSec();
  const palette = theme
    ? [theme.highlight, theme.accent, theme.subAccent]
    : [KV5.gold, KV5.cyan, KV5.coralLight];

  return (
    <g opacity={opacity}>
      {PARTICLE_SEEDS.map((p) => {
        const color = palette[p.colorIdx];
        const pulse = 0.45 + 0.55 * Math.sin(t * 2.4 + p.phase);
        const driftX = Math.sin(t * 1.1 + p.phase) * (variant === "spores" ? 28 : 18);
        const dir = variant === "frost" ? 1 : -1;
        const shiftY = (t * p.speed + p.phase * 40) % 300;
        const cy = variant === "frost" ? ((p.y + shiftY) % 1420) : p.y - shiftY * Math.abs(dir);
        const cx = p.x + driftX;

        if (variant === "frost") {
          const rot = (t * 28 + p.id * 35) % 360;
          return (
            <g key={p.id} transform={`translate(${cx}, ${cy}) rotate(${rot})`} opacity={0.65 * pulse}>
              <line x1={-p.r} y1="0" x2={p.r} y2="0" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
              <line x1="0" y1={-p.r} x2="0" y2={p.r} stroke={color} strokeWidth="2.2" strokeLinecap="round" />
            </g>
          );
        }
        if (variant === "spores") {
          const rot = Math.sin(t * 1.2 + p.phase) * 35;
          return (
            <g key={p.id} transform={`translate(${cx}, ${cy}) rotate(${rot})`}>
              <ellipse rx={p.r * 1.9} ry={p.r * 1.1} fill={color} opacity={0.18 * pulse} />
              <ellipse rx={p.r * 1.2} ry={p.r * 0.65} fill={color} opacity={0.72 * pulse} />
            </g>
          );
        }
        if (variant === "bubbles") {
          return (
            <g key={p.id}>
              <circle cx={cx} cy={cy} r={p.r * 1.4} fill="none" stroke={color} strokeWidth="2" opacity={0.55 * pulse} />
              <circle cx={cx - p.r * 0.4} cy={cy - p.r * 0.4} r={p.r * 0.35} fill={KV5.white} opacity={0.6 * pulse} />
            </g>
          );
        }
        if (variant === "data") {
          return (
            <g key={p.id} opacity={0.65 * pulse}>
              <rect x={cx - p.r} y={cy - p.r} width={p.r * 2} height={p.r * 2} rx="2" fill={color} />
            </g>
          );
        }
        if (variant === "embers") {
          return (
            <g key={p.id}>
              <ellipse cx={cx} cy={cy} rx={p.r * 2.2} ry={p.r * 3.0} fill={color} opacity={0.14 * pulse} />
              <ellipse cx={cx} cy={cy} rx={p.r * 0.8} ry={p.r * 1.3} fill={color} opacity={0.85 * pulse} />
            </g>
          );
        }
        return (
          <g key={p.id}>
            <circle cx={cx} cy={cy} r={p.r * 2.6} fill={color} opacity={0.14 * pulse} />
            <circle cx={cx} cy={cy} r={p.r} fill={color} opacity={0.75 * pulse} />
          </g>
        );
      })}
    </g>
  );
};

const StageBackdropSvg: React.FC<{ variant: BackdropVariant; theme: V5Theme }> = ({ variant, theme }) => {
  if (variant === "none") return null;
  if (variant === "city") {
    const buildings = [
      { x: -40, w: 140, h: 460 },
      { x: 110, w: 120, h: 580 },
      { x: 245, w: 150, h: 410 },
      { x: 420, w: 130, h: 640 },
      { x: 575, w: 170, h: 490 },
      { x: 765, w: 135, h: 610 },
      { x: 920, w: 180, h: 450 },
    ];
    return (
      <g opacity={0.22}>
        {buildings.map((b, idx) => (
          <g key={idx}>
            <rect x={b.x} y={1380 - b.h} width={b.w} height={b.h} rx="12" fill={theme.bgTop} />
            <rect x={b.x + 22} y={1380 - b.h + 36} width="18" height="26" rx="4" fill={theme.accent} opacity={0.45} />
            <rect x={b.x + 56} y={1380 - b.h + 88} width="18" height="26" rx="4" fill={theme.highlight} opacity={0.4} />
          </g>
        ))}
      </g>
    );
  }
  if (variant === "nature") {
    return (
      <g opacity={0.24}>
        <path d="M-80 1380 Q220 1120 540 1260 T1160 1180 L1160 1380 Z" fill={theme.bgTop} />
        <path d="M-80 1380 Q310 1210 660 1300 T1160 1260 L1160 1380 Z" fill={theme.floor} />
        <circle cx="840" cy="420" r="140" fill={theme.highlight} opacity={0.18} />
      </g>
    );
  }
  if (variant === "cellular") {
    return (
      <g opacity={0.18}>
        {[
          { cx: 190, cy: 480, r: 150 },
          { cx: 880, cy: 520, r: 190 },
          { cx: 520, cy: 980, r: 240 },
        ].map((c, idx) => (
          <g key={idx}>
            <circle cx={c.cx} cy={c.cy} r={c.r} fill="none" stroke={theme.accent} strokeWidth="6" strokeDasharray="24 16" />
            <circle cx={c.cx} cy={c.cy} r={c.r * 0.42} fill={theme.highlight} opacity={0.18} />
          </g>
        ))}
      </g>
    );
  }
  if (variant === "lab") {
    return (
      <g opacity={0.16}>
        {[260, 480, 700, 920, 1140].map((gy) => (
          <line key={gy} x1="0" y1={gy} x2="1080" y2={gy} stroke={theme.accent} strokeWidth="2" />
        ))}
        {[180, 360, 540, 720, 900].map((gx) => (
          <line key={gx} x1={gx} y1="120" x2={gx} y2="1380" stroke={theme.accent} strokeWidth="2" />
        ))}
      </g>
    );
  }
  if (variant === "cosmic") {
    return (
      <g opacity={0.2}>
        <circle cx="540" cy="700" r="460" fill="none" stroke={theme.accent} strokeWidth="3" />
        <circle cx="540" cy="700" r="320" fill="none" stroke={theme.highlight} strokeWidth="2" strokeDasharray="14 14" />
      </g>
    );
  }
  // room
  return (
    <g opacity={0.2}>
      <rect x="70" y="310" width="240" height="320" rx="24" fill={theme.bgTop} />
      <rect x="760" y="420" width="220" height="290" rx="18" fill={theme.bgTop} />
    </g>
  );
};

/**
 * Panggung 3 lapis (Backdrop parallax 0.35x -> Midground aksi -> Foreground siluet parallax 1.35x).
 */
export const AtmosphericStageV5: React.FC<{
  theme: V5Theme;
  backdrop?: BackdropVariant;
  particles?: ParticleVariant | "none";
  cameraX?: number;
  cameraY?: number;
  cameraScale?: number;
  showFloor?: boolean;
  floorY?: number;
  children: React.ReactNode;
}> = ({
  theme,
  backdrop,
  particles,
  cameraX = 0,
  cameraY = 0,
  cameraScale = 1,
  showFloor = true,
  floorY = 1380,
  children,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const resolvedBackdrop = backdrop ?? theme.backdropVariant ?? "room";
  const resolvedParticles = particles === "none" ? null : (particles ?? theme.particleVariant ?? "sparkles");

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 36%, ${theme.bgMid} 0%, ${theme.bgTop} 62%, ${theme.floor} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Lapis 1: Volumetric light & Backdrop siluet parallax lambat */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <defs>
          <linearGradient id={`ray-${uid}`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor={theme.accent} stopOpacity="0.14" />
            <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="120,0 480,0 920,1400 220,1400" fill={`url(#ray-${uid})`} />
        <g transform={`translate(${cameraX * 0.35}, ${cameraY * 0.35}) scale(${1 + (cameraScale - 1) * 0.35})`}>
          <StageBackdropSvg variant={resolvedBackdrop} theme={theme} />
        </g>
        {resolvedParticles && <AmbientParticles opacity={0.62} variant={resolvedParticles} theme={theme} />}
      </svg>

      {/* Lapis 2: Lantai + Midground aksi utama */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${cameraX}px, ${cameraY}px) scale(${cameraScale})`,
          transformOrigin: "540px 760px",
        }}
      >
        {showFloor && (
          <div
            style={{
              position: "absolute",
              left: -300,
              right: -300,
              top: floorY,
              height: 900,
              background: `linear-gradient(180deg, ${theme.floor} 0%, #050814 100%)`,
            }}
          />
        )}
        {children}
      </div>

      {/* Lapis 3: Foreground bokeh/siluet tepi bawah ber-parallax cepat */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <g transform={`translate(${cameraX * 1.35}, ${cameraY * 1.35})`} opacity={0.34}>
          <ellipse cx="40" cy="1440" rx="140" ry="72" fill={theme.bgTop} />
          <ellipse cx="1040" cy="1450" rx="160" ry="82" fill={theme.bgTop} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const SceneHeaderPill: React.FC<{ title: string; accent: string; opacity?: number }> = ({
  title,
  accent,
  opacity = 1,
}) => (
  <div
    style={{
      position: "absolute",
      top: 168,
      left: 0,
      right: 0,
      display: "flex",
      justifyContent: "center",
      opacity,
      zIndex: 25,
      pointerEvents: "none",
    }}
  >
    <div
      style={{
        background: "rgba(11, 19, 43, 0.72)",
        border: `1.5px solid ${accent}66`,
        color: accent,
        fontSize: 23,
        fontWeight: 800,
        letterSpacing: 2.4,
        textTransform: "uppercase",
        padding: "10px 26px",
        borderRadius: 999,
        boxShadow: "0 10px 26px rgba(0,0,0,0.34)",
      }}
    >
      {title}
    </div>
  </div>
);

/**
 * Transisi masuk sapuan lineless (left, right, up, iris) agar pergantian babak tidak melulu fade.
 */
export const WipeTransitionV5: React.FC<{
  at: number;
  duration?: number;
  direction?: "left" | "right" | "up" | "iris";
  accent?: string;
  children: React.ReactNode;
}> = ({ at, duration = 0.42, direction = "left", accent = KV5.cyan, children }) => {
  const { frame, fps } = useSec();
  const s = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 18, stiffness: 170 },
    durationInFrames: Math.max(8, Math.round(duration * fps)),
  });
  const pct = interpolate(s, [0, 1], [100, 0], clamp);
  const rad = interpolate(s, [0, 1], [0, 130], clamp);

  let clipPath = "none";
  if (direction === "left") clipPath = `inset(0 ${pct}% 0 0)`;
  else if (direction === "right") clipPath = `inset(0 0 0 ${pct}%)`;
  else if (direction === "up") clipPath = `inset(${pct}% 0 0 0)`;
  else clipPath = `circle(${rad}% at 50% 45%)`;

  const showGlow = s > 0.02 && s < 0.96;

  return (
    <AbsoluteFill style={{ clipPath }}>
      {children}
      {showGlow && direction !== "iris" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            boxShadow: `inset 0 0 42px ${accent}55`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const SAFE_ZONE_V5 = {
  left: 68,
  rightActionBarX: 850,
  topHudBottom: 130,
  subtitleTop: 1380,
} as const;

export const PlatformSafeZoneGuide: React.FC<{ show?: boolean }> = ({ show = false }) => {
  if (!show) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 99 }}>
      <div
        style={{
          position: "absolute",
          top: 900,
          right: 0,
          width: 1080 - SAFE_ZONE_V5.rightActionBarX,
          bottom: 0,
          background: "rgba(255, 107, 74, 0.14)",
          borderLeft: "2px dashed rgba(255, 107, 74, 0.65)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: SAFE_ZONE_V5.subtitleTop,
          bottom: 0,
          borderTop: "2px dashed rgba(255, 209, 102, 0.45)",
        }}
      />
    </div>
  );
};

export type CameraShotKeyframe = {
  at: number;
  x?: number;
  y?: number;
  scale?: number;
  cut?: boolean | "hard" | "whip";
};

export type CameraShakeEvent = {
  at: number;
  duration?: number;
  intensity?: number;
};

/**
 * Mengatur multi-shot kamera dalam satu babak (pan/zoom halus, true 0-frame hard-cut, whip-pan, atau snap-cut + screen-shake).
 */
export const useMultiShotCamera = (
  shots: readonly CameraShotKeyframe[],
  shakes: readonly CameraShakeEvent[] = [],
  opts?: { breathe?: boolean },
) => {
  const { t, frame, fps } = useSec();
  if (shots.length === 0) return { cameraX: 0, cameraY: 0, cameraScale: 1, whipProgress: 0 };

  let activeIdx = 0;
  for (let i = 0; i < shots.length; i++) {
    if (t >= shots[i].at) activeIdx = i;
  }

  const cur = shots[activeIdx];
  const prev = activeIdx > 0 ? shots[activeIdx - 1] : cur;
  const next = activeIdx + 1 < shots.length ? shots[activeIdx + 1] : null;

  const curX = cur.x ?? 0;
  const curY = cur.y ?? 0;
  const curScale = cur.scale ?? 1;
  let cameraX = curX;
  let cameraY = curY;
  let cameraScale = curScale;
  let whipProgress = 0;

  if (cur.cut === "hard" && activeIdx > 0) {
    cameraX = curX;
    cameraY = curY;
    cameraScale = curScale;
  } else if (cur.cut === "whip" && activeIdx > 0) {
    const dtWhip = Math.max(0, t - cur.at);
    const s = spring({
      frame: Math.max(0, frame - Math.round(cur.at * fps)),
      fps,
      config: { damping: 17, stiffness: 520 },
    });
    cameraX = interpolate(s, [0, 1], [prev.x ?? 0, curX], clamp);
    cameraY = interpolate(s, [0, 1], [prev.y ?? 0, curY], clamp);
    cameraScale = interpolate(s, [0, 1], [prev.scale ?? 1, curScale], clamp);
    whipProgress = dtWhip < 0.24 ? Math.sin(Math.min(1, dtWhip / 0.24) * Math.PI) : 0;
  } else if (cur.cut && activeIdx > 0) {
    const s = spring({
      frame: Math.max(0, frame - Math.round(cur.at * fps)),
      fps,
      config: { damping: 22, stiffness: 360 },
    });
    cameraX = interpolate(s, [0, 1], [prev.x ?? 0, curX], clamp);
    cameraY = interpolate(s, [0, 1], [prev.y ?? 0, curY], clamp);
    cameraScale = interpolate(s, [0, 1], [prev.scale ?? 1, curScale], clamp);
  } else if (next && !next.cut && next.at > cur.at) {
    const p = interpolate(t, [cur.at, next.at], [0, 1], clamp);
    const ep = 0.5 - 0.5 * Math.cos(p * Math.PI);
    cameraX = curX + ((next.x ?? curX) - curX) * ep;
    cameraY = curY + ((next.y ?? curY) - curY) * ep;
    cameraScale = curScale + ((next.scale ?? curScale) - curScale) * ep;
  }

  if (opts?.breathe) {
    cameraX += Math.sin(t * 0.9) * 2.5;
    cameraY += Math.cos(t * 0.7) * 2.0;
  }

  for (const sh of shakes) {
    const dur = sh.duration ?? 0.28;
    const dt = t - sh.at;
    if (dt >= 0 && dt <= dur) {
      const decay = 1 - dt / dur;
      const amp = (sh.intensity ?? 10) * decay * decay;
      cameraX += Math.sin(dt * 85) * amp;
      cameraY += Math.cos(dt * 110) * amp * 0.7;
    }
  }

  return { cameraX, cameraY, cameraScale, whipProgress };
};

/**
 * Tipografi angka/kata diegetik raksasa di latar belakang panggung (pengganti kotak pil menumpuk).
 */
export const StageBigStatV5: React.FC<{
  value: string;
  label?: string;
  x?: number;
  y?: number;
  fontSize?: number;
  color?: string;
  opacity?: number;
  at?: number;
}> = ({ value, label, x = 540, y = 410, fontSize = 132, color = KV5.gold, opacity = 0.92, at = 0 }) => {
  const { frame, fps } = useSec();
  const s = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 14, stiffness: 190 },
  });
  const sc = interpolate(s, [0, 1], [0.76, 1], clamp);

  return (
    <g transform={`translate(${x}, ${y}) scale(${sc})`} opacity={opacity * interpolate(s, [0, 0.3], [0, 1], clamp)}>
      <text
        x="0"
        y="-6"
        textAnchor="middle"
        fill={color}
        fontSize={fontSize}
        fontWeight="900"
        style={{ letterSpacing: -2, filter: `drop-shadow(0 8px 28px ${color}55)` }}
      >
        {value}
      </text>
      {label && (
        <text x="0" y="38" textAnchor="middle" fill={KV5.cream} fontSize="25" fontWeight="800" letterSpacing="4" opacity="0.88">
          {label}
        </text>
      )}
    </g>
  );
};

export const BrandMarkV5: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 52,
      left: 52,
      display: "flex",
      alignItems: "center",
      gap: 12,
      background: "rgba(11, 19, 43, 0.52)",
      backdropFilter: "blur(8px)",
      borderRadius: 999,
      padding: "7px 20px 7px 9px",
      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.28)",
      zIndex: 80,
    }}
  >
    <svg width="38" height="38" viewBox="0 0 100 100" fill="none">
      <defs>
        <linearGradient id="v5BrandGrad" x1="15" y1="10" x2="85" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={KV5.coralLight} />
          <stop offset="100%" stopColor={KV5.coralDark} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="48" fill={KV5.deepNavy} />
      <path d="M46 24 C46 13 60 13 60 22 C60 28 52 30 52 36" stroke={KV5.gold} strokeWidth="6" strokeLinecap="round" />
      <circle cx="50" cy="60" r="28" fill="url(#v5BrandGrad)" />
      <ellipse cx="50" cy="70" rx="18" ry="15" fill={KV5.cream} />
      <circle cx="40" cy="53" r="5.5" fill={KV5.white} />
      <circle cx="60" cy="53" r="5.5" fill={KV5.white} />
      <circle cx="41" cy="53" r="3.4" fill={KV5.deepNavy} />
      <circle cx="61" cy="53" r="3.4" fill={KV5.deepNavy} />
      <path d="M46 61 Q50 65 54 61" stroke={KV5.deepNavy} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
    <span style={{ color: KV5.white, fontWeight: 800, fontSize: 20, letterSpacing: 1.4 }}>
      YUK KEPOO
    </span>
  </div>
);

const getKineticWordMeta = (raw: string, accent: string, warnWords?: readonly string[], goodWords?: readonly string[]) => {
  const clean = raw.replace(/[.,!?"'…]/g, "");
  const lower = clean.toLowerCase();
  if (/(\d|%|×|°)/.test(clean)) {
    return { size: 54, activeColor: KV5.gold, scaleMax: 1.14, tiltDeg: 0 };
  }
  if (
    warnWords?.some((w) => w.toLowerCase() === lower) ||
    /^(jangan|stop|bahaya|boros|nonstop|kotor|rusak|mustahil|awas|merusaknya|lelah|banjir|salah|mitos|selip|bocor|terjebak|gagal)$/i.test(clean)
  ) {
    return { size: 52, activeColor: KV5.coralLight, scaleMax: 1.12, tiltDeg: -1.5 };
  }
  if (
    goodWords?.some((w) => w.toLowerCase() === lower) ||
    /^(hemat|aman|bersih|fokus|segar|mudah|efektif|tajam|gratis|aktif|evolusi|cepat|pintar|lancar|kuat)$/i.test(clean)
  ) {
    return { size: 50, activeColor: KV5.mint, scaleMax: 1.11, tiltDeg: 0 };
  }
  return { size: 45, activeColor: accent, scaleMax: 1.08, tiltDeg: 0 };
};

export const CinematicSubtitleV5: React.FC<{
  captions: CapPage[];
  accent?: string;
  warnWords?: readonly string[];
  goodWords?: readonly string[];
  scrimMode?: "classic" | "cinema";
}> = ({
  captions,
  accent = KV5.gold,
  warnWords,
  goodWords,
  scrimMode = "classic",
}) => {
  const { t, fps, frame } = useSec();
  const isCinema = scrimMode === "cinema";
  const active = captions.find((p, i) => {
    const next = captions[i + 1];
    const hardEnd = next ? Math.min(p.end + 0.16, next.start - 0.03) : p.end + 0.3;
    return t >= p.start - 0.04 && t <= hardEnd;
  });

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: isCinema ? 280 : 520,
          background: isCinema
            ? "linear-gradient(180deg, rgba(8,13,28,0) 0%, rgba(8,13,28,0.52) 100%)"
            : "linear-gradient(180deg, rgba(8,13,28,0) 0%, rgba(8,13,28,0.68) 45%, rgba(8,13,28,0.92) 100%)",
          pointerEvents: "none",
          zIndex: 85,
        }}
      />
      {active && (
        <div
          style={{
            position: "absolute",
            left: isCinema ? 100 : 72,
            right: isCinema ? 100 : 96,
            maxWidth: isCinema ? 880 : undefined,
            margin: isCinema ? "0 auto" : undefined,
            bottom: isCinema ? 248 : 245,
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            alignItems: "baseline",
            gap: "6px 14px",
            zIndex: 92,
            transform: `translateY(${interpolate(
              spring({
                frame: Math.max(0, frame - Math.floor(active.start * fps)),
                fps,
                config: { damping: 16, stiffness: 260 },
              }),
              [0, 1],
              [12, 0],
              clamp,
            )}px)`,
          }}
        >
          {active.words.map((w, idx) => {
            const nextW = active.words[idx + 1];
            const wEnd = nextW ? Math.min(w.end + 0.05, nextW.start - 0.015) : w.end + 0.08;
            const isCurrent = t >= w.start - 0.025 && t <= wEnd;
            const meta = getKineticWordMeta(w.text, accent, warnWords, goodWords);
            const pop = isCurrent
              ? spring({
                  frame: Math.max(0, frame - Math.floor(w.start * fps)),
                  fps,
                  config: { damping: 13, stiffness: 280 },
                })
              : 0;
            const sc = isCurrent ? interpolate(pop, [0, 1], [1.02, meta.scaleMax], clamp) : 1;
            const ty = isCurrent ? interpolate(pop, [0, 1], [0, -3], clamp) : 0;
            const rot = isCurrent ? meta.tiltDeg : 0;
            const cinemaOutline =
              "0 2px 0 rgba(5,10,24,0.95), 0 -1px 0 rgba(5,10,24,0.85), 2px 0 0 rgba(5,10,24,0.85), -2px 0 0 rgba(5,10,24,0.85), 0 6px 18px rgba(0,0,0,0.75)";

            return (
              <span
                key={`${active.start}-${idx}`}
                style={{
                  display: "inline-block",
                  fontWeight: 900,
                  fontSize: meta.size,
                  lineHeight: 1.2,
                  padding: `0 ${Math.ceil((meta.scaleMax - 1) * meta.size * (0.4 + w.text.length * 0.28))}px`,
                  color: isCurrent ? meta.activeColor : isCinema ? KV5.white : "rgba(255, 255, 255, 0.84)",
                  transform: `scale(${sc}) translateY(${ty}px) rotate(${rot}deg)`,
                  textShadow: isCinema
                    ? isCurrent
                      ? `${cinemaOutline}, 0 0 18px ${meta.activeColor}66`
                      : cinemaOutline
                    : isCurrent
                      ? `0 4px 18px ${meta.activeColor}73, 0 3px 10px rgba(0, 0, 0, 0.85)`
                      : "0 3px 12px rgba(0, 0, 0, 0.85)",
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      )}
    </>
  );
};

export const SplitStageV5: React.FC<{
  top: React.ReactNode;
  bottom: React.ReactNode;
  topLabel?: string;
  bottomLabel?: string;
  at?: number;
  accent?: string;
  floorColor?: string;
}> = ({ top, bottom, topLabel, bottomLabel, at = 0, accent = KV5.cyan, floorColor = KV5.deepNavy }) => {
  const { frame, fps } = useSec();
  const s = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 16, stiffness: 200 },
  });

  return (
    <AbsoluteFill style={{ background: floorColor }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 694, overflow: "hidden" }}>
        {top}
        {topLabel && (
          <div
            style={{
              position: "absolute",
              top: 138,
              right: 52,
              background: "rgba(11, 19, 43, 0.72)",
              color: KV5.white,
              fontWeight: 800,
              fontSize: 24,
              letterSpacing: 1.5,
              padding: "9px 22px",
              borderRadius: 999,
              border: `1.5px solid rgba(255,255,255,0.22)`,
              boxShadow: "0 8px 20px rgba(0,0,0,0.28)",
              zIndex: 20,
            }}
          >
            {topLabel}
          </div>
        )}
      </div>

      <div
        style={{
          position: "absolute",
          top: 694,
          left: 0,
          right: 0,
          height: 6,
          background: `linear-gradient(90deg, transparent 0%, ${accent} 50%, transparent 100%)`,
          boxShadow: `0 0 18px ${accent}`,
          transform: `scaleX(${interpolate(s, [0, 1], [0, 1], clamp)})`,
          zIndex: 25,
        }}
      />

      <div style={{ position: "absolute", top: 700, left: 0, right: 0, height: 700, overflow: "hidden" }}>
        {bottom}
        {bottomLabel && (
          <div
            style={{
              position: "absolute",
              top: 24,
              right: 52,
              background: "rgba(11, 19, 43, 0.72)",
              color: accent,
              fontWeight: 800,
              fontSize: 24,
              letterSpacing: 1.5,
              padding: "9px 22px",
              borderRadius: 999,
              border: `1.5px solid ${accent}66`,
              boxShadow: "0 8px 20px rgba(0,0,0,0.28)",
              zIndex: 20,
            }}
          >
            {bottomLabel}
          </div>
        )}
      </div>

      <div
        style={{
          position: "absolute",
          top: 1400,
          left: 0,
          right: 0,
          bottom: 0,
          background: floorColor,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * Layar Data Infografis Penuh v5.1 dengan 4 varian visualisasi (bars, iconGrid, radial, scaleCompare).
 */
export const DataImpactV5: React.FC<{
  at: number;
  eyebrow: string;
  from: number;
  to: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  barLeftLabel?: string;
  barRightLabel?: string;
  barTopPct?: number;
  barBottomPct?: number;
  barAnimateTop?: boolean;
  variant?: "bars" | "iconGrid" | "radial" | "scaleCompare";
  analogy: string;
  source: string;
  theme?: V5Theme;
}> = ({
  at,
  eyebrow,
  from,
  to,
  prefix = "",
  suffix = "",
  decimals = 0,
  barLeftLabel = "SEBELUM",
  barRightLabel = "SESUDAH",
  barTopPct = 86,
  barBottomPct = 48,
  barAnimateTop = false,
  variant = "bars",
  analogy,
  source,
  theme = V5_THEMES.indigo,
}) => {
  const { frame, fps, t } = useSec();
  const s = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 15, stiffness: 185 },
  });
  const countProg = interpolate(t, [at + 0.1, at + 1.15], [0, 1], clamp);
  const currentVal = from + (to - from) * countProg;
  const formatted = decimals > 0 ? currentVal.toFixed(decimals) : Math.round(currentVal).toLocaleString("id-ID");

  const activeIcons = Math.round((barTopPct / 100) * 50 * countProg);
  const radialCirc = 2 * Math.PI * 124;
  const radialDash = radialCirc * (1 - (barTopPct / 100) * countProg);

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 34%, ${theme.bgMid} 0%, ${theme.bgTop} 58%, ${theme.floor} 100%)`,
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <g opacity={0.14}>
          {[260, 480, 700, 920, 1140, 1340].map((gy) => (
            <line key={gy} x1="60" y1={gy} x2="1020" y2={gy} stroke={theme.accent} strokeWidth="2" />
          ))}
          {[180, 360, 540, 720, 900].map((gx) => (
            <line key={gx} x1={gx} y1="180" x2={gx} y2="1360" stroke={theme.accent} strokeWidth="2" />
          ))}
        </g>
        <AmbientParticles opacity={0.6} variant={theme.particleVariant ?? "sparkles"} theme={theme} />
      </svg>

      <div
        style={{
          position: "absolute",
          top: 195,
          left: 68,
          right: 68,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: interpolate(s, [0, 0.3], [0, 1], clamp),
        }}
      >
        <div
          style={{
            color: theme.accent,
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          {eyebrow}
        </div>

        {variant === "radial" ? (
          <div style={{ position: "relative", width: 290, height: 290, marginTop: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="290" height="290" style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
              <circle cx="145" cy="145" r="124" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="22" />
              <circle
                cx="145"
                cy="145"
                r="124"
                fill="none"
                stroke={theme.highlight}
                strokeWidth="22"
                strokeLinecap="round"
                strokeDasharray={radialCirc}
                strokeDashoffset={radialDash}
              />
            </svg>
            <div style={{ fontSize: 78, fontWeight: 900, color: theme.highlight, fontVariantNumeric: "tabular-nums" }}>
              {prefix}{formatted}{suffix}
            </div>
          </div>
        ) : (
          <div
            style={{
              marginTop: 18,
              fontSize: 122,
              fontWeight: 900,
              lineHeight: 1.0,
              color: theme.highlight,
              fontVariantNumeric: "tabular-nums",
              textShadow: `0 0 42px ${theme.highlight}55`,
              transform: `scale(${interpolate(s, [0, 1], [0.82, 1])})`,
            }}
          >
            {prefix}
            {formatted}
            {suffix}
          </div>
        )}

        {variant === "bars" && (
          <div
            style={{
              marginTop: 26,
              width: "100%",
              maxWidth: 840,
              background: "rgba(255,255,255,0.06)",
              borderRadius: 24,
              padding: "18px 24px",
              border: "1.5px solid rgba(255,255,255,0.12)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 21, fontWeight: 800, color: KV5.cream, marginBottom: 12 }}>
              <span>{barLeftLabel}</span>
              <span style={{ color: theme.subAccent }}>{barRightLabel}</span>
            </div>
            <div style={{ height: 18, borderRadius: 999, background: "rgba(0,0,0,0.35)", overflow: "hidden", marginBottom: 12 }}>
              <div
                style={{
                  width: `${barAnimateTop ? interpolate(countProg, [0, 1], [barBottomPct, barTopPct], clamp) : barTopPct}%`,
                  height: "100%",
                  background: KV5.coral,
                  borderRadius: 999,
                }}
              />
            </div>
            <div style={{ height: 22, borderRadius: 999, background: "rgba(0,0,0,0.35)", overflow: "hidden" }}>
              <div
                style={{
                  width: `${barAnimateTop ? barBottomPct : interpolate(countProg, [0, 1], [barTopPct, barBottomPct], clamp)}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${theme.accent}, ${theme.subAccent})`,
                  borderRadius: 999,
                }}
              />
            </div>
          </div>
        )}

        {variant === "iconGrid" && (
          <div
            style={{
              marginTop: 26,
              width: "100%",
              maxWidth: 840,
              background: "rgba(255,255,255,0.06)",
              borderRadius: 24,
              padding: "20px 26px",
              border: "1.5px solid rgba(255,255,255,0.12)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, color: KV5.cream, marginBottom: 14 }}>
              <span style={{ color: theme.highlight }}>{barLeftLabel}</span>
              <span style={{ color: "rgba(255,255,255,0.65)" }}>{barRightLabel}</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 10 }}>
              {Array.from({ length: 50 }, (_, idx) => {
                const lit = idx < activeIcons;
                return (
                  <div
                    key={idx}
                    style={{
                      height: 26,
                      borderRadius: 8,
                      background: lit ? theme.highlight : "rgba(255,255,255,0.14)",
                      boxShadow: lit ? `0 0 12px ${theme.highlight}66` : "none",
                      transform: lit ? "scale(1.04)" : "scale(0.94)",
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {variant === "scaleCompare" && (
          <div
            style={{
              marginTop: 24,
              width: "100%",
              maxWidth: 840,
              background: "rgba(255,255,255,0.06)",
              borderRadius: 24,
              padding: "22px 26px",
              border: "1.5px solid rgba(255,255,255,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-around",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 60 + barTopPct * 0.95 * countProg,
                  height: 60 + barTopPct * 0.95 * countProg,
                  borderRadius: 999,
                  background: `radial-gradient(circle at 35% 35%, ${theme.highlight}, ${KV5.coralDark})`,
                  boxShadow: `0 0 28px ${theme.highlight}55`,
                }}
              />
              <span style={{ fontSize: 20, fontWeight: 800, color: theme.highlight }}>{barLeftLabel}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: "rgba(255,255,255,0.45)" }}>VS</div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 44 + barBottomPct * 0.95 * countProg,
                  height: 44 + barBottomPct * 0.95 * countProg,
                  borderRadius: 999,
                  background: `radial-gradient(circle at 35% 35%, ${theme.subAccent}, ${theme.accent})`,
                }}
              />
              <span style={{ fontSize: 20, fontWeight: 800, color: theme.subAccent }}>{barRightLabel}</span>
            </div>
          </div>
        )}

        <div
          style={{
            marginTop: 28,
            width: "100%",
            maxWidth: 840,
            background: "rgba(11, 19, 43, 0.62)",
            border: `1.5px solid ${theme.accent}44`,
            borderRadius: 28,
            padding: "24px 30px",
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.38)",
            textAlign: "left",
          }}
        >
          <div style={{ fontSize: 27, fontWeight: 700, color: KV5.cream, lineHeight: 1.38 }}>{analogy}</div>
          <div
            style={{
              marginTop: 14,
              display: "inline-block",
              background: "rgba(255,255,255,0.09)",
              color: theme.accent,
              fontSize: 19,
              fontWeight: 700,
              padding: "6px 14px",
              borderRadius: 999,
            }}
          >
            Sumber: {source}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const QuestionPillV5: React.FC<{
  at: number;
  text: string;
  accent?: string;
}> = ({ at, text, accent = KV5.gold }) => {
  const { frame, fps } = useSec();
  if (frame < at * fps) return null;
  const s = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 14, stiffness: 220 } });

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 96,
        bottom: 410,
        display: "flex",
        justifyContent: "center",
        opacity: interpolate(s, [0, 0.35], [0, 1], clamp),
        transform: `scale(${interpolate(s, [0, 1], [0.84, 1], clamp)})`,
        zIndex: 88,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          background: "rgba(11, 19, 43, 0.78)",
          color: KV5.white,
          fontWeight: 800,
          fontSize: 26,
          padding: "11px 26px",
          borderRadius: 999,
          border: `2px solid ${accent}`,
          boxShadow: `0 0 24px ${accent}44, 0 8px 22px rgba(0,0,0,0.4)`,
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M3 5 C3 3.3 4.3 2 6 2 H18 C19.7 2 21 3.3 21 5 V14 C21 15.7 19.7 17 18 17 H9 L5 21 V17 H6 C4.3 17 3 15.7 3 14 Z"
            fill={accent}
          />
          <circle cx="8.5" cy="9.5" r="1.4" fill={KV5.deepNavy} />
          <circle cx="12" cy="9.5" r="1.4" fill={KV5.deepNavy} />
          <circle cx="15.5" cy="9.5" r="1.4" fill={KV5.deepNavy} />
        </svg>
        <span>{text}</span>
      </div>
    </div>
  );
};

/**
 * Panggung ilustrasi layar penuh v6 (`Kurzgesagt-Cinema`):
 * memadukan gambar full-bleed 9:16 + gerak kamera + scrim kontras + partikel + overlay animasi SVG.
 */
export const CinematicSceneV6: React.FC<{
  src: string;
  cameraX?: number;
  cameraY?: number;
  cameraScale?: number;
  focalOrigin?: string;
  particles?: ParticleVariant;
  theme?: V5Theme;
  vignetteOpacity?: number;
  children?: React.ReactNode;
}> = ({
  src,
  cameraX = 0,
  cameraY = 0,
  cameraScale = 1,
  focalOrigin = "50% 45%",
  particles,
  theme = V5_THEMES.sunset,
  vignetteOpacity = 0.45,
  children,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const particleKind = particles ?? theme.particleVariant ?? "sparkles";

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: theme.bgTop }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${cameraX}px, ${cameraY}px) scale(${cameraScale})`,
          transformOrigin: focalOrigin,
        }}
      >
        <Img
          src={src}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      </div>

      {/* Scrim atas & bawah agar HUD BrandMarkV5 & subtitle tetap kontras di atas ilustrasi */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `linear-gradient(180deg, rgba(8,13,28,${0.48 * vignetteOpacity}) 0%, rgba(8,13,28,0) 24%, rgba(8,13,28,0) 64%, rgba(8,13,28,${0.86 * vignetteOpacity + 0.36}) 100%)`,
        }}
      />

      {/* Partikel atmosfer + overlay animatif di atas ilustrasi */}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <AmbientParticles opacity={0.62} variant={particleKind} theme={theme} />
      </svg>

      {children}
    </AbsoluteFill>
  );
};

/**
 * Transisi Makro -> Mikro (`ZoomDiveTransitionV6`): adegan baru melesat masuk dari titik fokus + kilatan cahaya.
 */
export const ZoomDiveTransitionV6: React.FC<{
  at: number;
  duration?: number;
  origin?: string;
  glowColor?: string;
  children: React.ReactNode;
}> = ({ at, duration = 0.48, origin = "50% 48%", glowColor = KV5.cyan, children }) => {
  const { frame, fps } = useSec();
  const s = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 18, stiffness: 165 },
    durationInFrames: Math.max(10, Math.round(duration * fps)),
  });
  const scale = interpolate(s, [0, 1], [0.68, 1], clamp);
  const opacity = interpolate(s, [0, 0.35], [0, 1], clamp);
  const flashOp = interpolate(s, [0, 0.35, 1], [0, 0.42, 0], clamp);

  return (
    <AbsoluteFill style={{ opacity, transform: `scale(${scale})`, transformOrigin: origin }}>
      {children}
      {flashOp > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: `radial-gradient(circle at ${origin}, ${glowColor} 0%, transparent 62%)`,
            opacity: flashOp,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Anotasi diegetik tanpa kotak presentasi berat: titik jangkar bercahaya + garis penunjuk + angka tebal langsung di objek.
 */
export const DiegeticCalloutV6: React.FC<{
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  value: string;
  label?: string;
  color?: string;
  at?: number;
  until?: number;
  align?: "left" | "right";
}> = ({ x, y, dx = 90, dy = -85, value, label, color = KV5.gold, at = 0, until, align = "left" }) => {
  const { frame, fps, t } = useSec();
  if (t < at || (until !== undefined && t > until)) return null;
  const s = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 15, stiffness: 210 },
  });
  const fadeOut = until !== undefined ? interpolate(t, [until - 0.25, until], [1, 0], clamp) : 1;
  const tx = x + dx;
  const ty = y + dy;
  const pulse = 1 + Math.sin(t * 6) * 0.14;
  const isRight = align === "right";

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 45, opacity: interpolate(s, [0, 0.35], [0, 1], clamp) * fadeOut }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <line
          x1={x}
          y1={y}
          x2={interpolate(s, [0, 1], [x, tx], clamp)}
          y2={interpolate(s, [0, 1], [y, ty], clamp)}
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx={x} cy={y} r={18 * pulse} fill={color} opacity="0.28" />
        <circle cx={x} cy={y} r="8" fill={KV5.white} stroke={color} strokeWidth="4" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: isRight ? undefined : tx + 14,
          right: isRight ? 1080 - tx + 14 : undefined,
          top: ty - 34,
          textAlign: isRight ? "right" : "left",
          transform: `scale(${interpolate(s, [0, 1], [0.82, 1], clamp)})`,
          transformOrigin: isRight ? "right center" : "left center",
          textShadow: "0 2px 12px rgba(5, 10, 24, 0.98), 0 0 24px rgba(5, 10, 24, 0.92), 0 0 6px rgba(5, 10, 24, 0.95)",
        }}
      >
        <div style={{ fontSize: 48, fontWeight: 900, lineHeight: 1.0, color }}>{value}</div>
        {label && (
          <div style={{ marginTop: 4, fontSize: 20, fontWeight: 800, letterSpacing: 1.8, color: KV5.cream }}>
            {label}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Label penunjuk tipis ala Kurzgesagt (titik jangkar + garis halus + teks tanpa kotak pil).
 */
export const ThinLabelV8: React.FC<{
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  text: string;
  at: number;
  until?: number;
  color?: string;
  align?: "left" | "right";
}> = ({ x, y, dx = 70, dy = -70, text, at, until, color = KV5.cream, align = "left" }) => {
  const { frame, fps, t } = useSec();
  if (t < at || (until !== undefined && t > until)) return null;
  const s = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 15, stiffness: 210 },
  });
  const fadeOut = until !== undefined ? interpolate(t, [until - 0.25, until], [1, 0], clamp) : 1;
  const tx = x + dx;
  const ty = y + dy;
  const isRight = align === "right";

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 45, opacity: interpolate(s, [0, 0.35], [0, 1], clamp) * fadeOut }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <line
          x1={x}
          y1={y}
          x2={interpolate(s, [0, 1], [x, tx], clamp)}
          y2={interpolate(s, [0, 1], [y, ty], clamp)}
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx={x} cy={y} r="12" fill={color} opacity="0.35" />
        <circle cx={x} cy={y} r="6" fill={color} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: isRight ? undefined : tx + 10,
          right: isRight ? 1080 - tx + 10 : undefined,
          top: ty - 18,
          textAlign: isRight ? "right" : "left",
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: 0.5,
          color: KV5.white,
          textShadow: "0 2px 10px rgba(5,10,24,0.98), 0 0 20px rgba(5,10,24,0.9)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/**
 * Transisi Lensa Pembesar Hidup (`LiveLensDiveV6`) v6.2:
 * Membuka lingkaran lensa hidup tepat di titik objek selama `previewDuration`,
 * lalu membesarkannya hingga memenuhi 100% layar menuju adegan mikro.
 */
export const LiveLensDiveV6: React.FC<{
  at: number;
  previewDuration?: number;
  diveDuration?: number;
  originX?: number;
  originY?: number;
  glowColor?: string;
  children: React.ReactNode;
}> = ({
  at,
  previewDuration = 0.75,
  diveDuration = 0.48,
  originX = 540,
  originY = 960,
  glowColor = KV5.cyan,
  children,
}) => {
  const { frame, fps, t } = useSec();
  const previewStart = Math.max(0, at - previewDuration);
  if (t < previewStart) return null;

  const openS = spring({
    frame: Math.max(0, frame - Math.round(previewStart * fps)),
    fps,
    config: { damping: 14, stiffness: 200 },
  });
  const diveS = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 18, stiffness: 150 },
    durationInFrames: Math.max(10, Math.round(diveDuration * fps)),
  });

  const radius =
    t < at
      ? interpolate(openS, [0, 1], [16, 155], clamp)
      : interpolate(diveS, [0, 1], [155, 2250], clamp);
  const ringOpacity = t < at ? interpolate(openS, [0, 0.25], [0, 1], clamp) : interpolate(diveS, [0, 0.85], [1, 0], clamp);

  return (
    <>
      <AbsoluteFill style={{ clipPath: `circle(${radius}px at ${originX}px ${originY}px)` }}>
        {children}
      </AbsoluteFill>
      {ringOpacity > 0.02 && (
        <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 62 }} opacity={ringOpacity}>
          <circle cx={originX} cy={originY} r={radius + 6} fill="none" stroke={glowColor} strokeWidth="9" opacity="0.45" />
          <circle cx={originX} cy={originY} r={radius} fill="none" stroke={KV5.white} strokeWidth="5" />
        </svg>
      )}
    </>
  );
};

/**
 * Lapisan gradasi atmosfer halus untuk menggeser mood cahaya adegan saat twist / resolusi.
 */
export const MoodGradeOverlayV6: React.FC<{ color: string; opacity: number }> = ({ color, opacity }) => {
  if (opacity <= 0.01) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: `radial-gradient(circle at 50% 42%, ${color} 0%, transparent 78%)`,
        mixBlendMode: "screen",
        opacity,
      }}
    />
  );
};

/**
 * Panggung Simulasi Vektor Hidup v7 (`LivingStageV7`):
 * menggantikan PNG statis untuk adegan mekanisme sains — 100% latar atmosfer + parallax 3 lapis + objek vektor teranimasi penuh.
 */
export const LivingStageV7: React.FC<{
  theme?: V5Theme;
  particles?: ParticleVariant;
  cameraX?: number;
  cameraY?: number;
  cameraScale?: number;
  focalOrigin?: string;
  vignetteOpacity?: number;
  scrimMode?: "classic" | "cinema";
  farBlur?: number;
  farLayer?: React.ReactNode;
  nearLayer?: React.ReactNode;
  overlay?: React.ReactNode;
  children: React.ReactNode;
}> = ({
  theme = V5_THEMES.clinical,
  particles,
  cameraX = 0,
  cameraY = 0,
  cameraScale = 1,
  focalOrigin = "50% 45%",
  vignetteOpacity = 0.42,
  scrimMode = "classic",
  farBlur = 0,
  farLayer,
  nearLayer,
  overlay,
  children,
}) => {
  const particleKind = particles ?? theme.particleVariant ?? "sparkles";
  const bottomScrimAlpha = scrimMode === "cinema" ? 0.26 * vignetteOpacity + 0.12 : 0.86 * vignetteOpacity + 0.36;

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        background: `radial-gradient(circle at 50% 38%, ${theme.bgMid} 0%, ${theme.bgTop} 66%, ${theme.floor} 100%)`,
      }}
    >
      {farLayer && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${cameraX * 0.35}px, ${cameraY * 0.35}px) scale(${1 + (cameraScale - 1) * 0.35})`,
            transformOrigin: focalOrigin,
            filter: farBlur ? `blur(${farBlur}px)` : undefined,
            pointerEvents: "none",
          }}
        >
          {farLayer}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${cameraX}px, ${cameraY}px) scale(${cameraScale})`,
          transformOrigin: focalOrigin,
        }}
      >
        {children}
      </div>

      {nearLayer && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${cameraX * 1.35}px, ${cameraY * 1.35}px) scale(${1 + (cameraScale - 1) * 1.35})`,
            transformOrigin: focalOrigin,
            pointerEvents: "none",
          }}
        >
          {nearLayer}
        </div>
      )}

      {/* Scrim atas & bawah agar HUD & subtitle selalu terbaca di atas simulasi vektor */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `linear-gradient(180deg, rgba(8,13,28,${0.48 * vignetteOpacity}) 0%, rgba(8,13,28,0) 22%, rgba(8,13,28,0) 68%, rgba(8,13,28,${bottomScrimAlpha}) 100%)`,
        }}
      />

      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <AmbientParticles opacity={0.58} variant={particleKind} theme={theme} />
      </svg>

      {overlay}
    </AbsoluteFill>
  );
};

/**
 * Lapisan Gerak Elemen Alami v7 (`AmbientMotionLayerV7`):
 * memastikan komponen sekunder seperti sinar cahaya, uap/udara, dan arus air selalu bergerak hidup.
 */
export const AmbientMotionLayerV7: React.FC<{
  kinds: ReadonlyArray<"rays" | "steam" | "air" | "water">;
  color?: string;
  opacity?: number;
}> = ({ kinds, color = KV5.cyan, opacity = 1 }) => {
  const { t } = useSec();
  const has = (k: "rays" | "steam" | "air" | "water") => kinds.includes(k);

  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} opacity={opacity}>
      {has("rays") &&
        [0, 1, 2, 3].map((i) => {
          const sway = Math.sin(t * (0.75 + i * 0.14) + i * 1.4) * 48;
          const xTop = 140 + i * 260 + sway * 0.4;
          const xBot = xTop + 170 + sway;
          const beamOp = 0.06 + 0.045 * Math.sin(t * 1.3 + i * 1.1);
          return (
            <polygon
              key={`ray-${i}`}
              points={`${xTop - 55},0 ${xTop + 65},0 ${xBot + 150},1380 ${xBot - 110},1380`}
              fill={color}
              opacity={beamOp}
            />
          );
        })}

      {has("steam") &&
        [0, 1, 2, 3].map((i) => {
          const p = (t * 0.24 + i * 0.25) % 1;
          const bx = 260 + i * 175 + Math.sin(t * 1.4 + i) * 26;
          const by = 1120 - p * 680;
          const drift = Math.sin(t * 2.1 + i * 1.8) * 32;
          return (
            <path
              key={`steam-${i}`}
              d={`M${bx} ${by + 95} Q${bx + drift} ${by + 45} ${bx - drift * 0.6} ${by} T${bx + drift * 0.4} ${by - 95}`}
              stroke={KV5.cream}
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
              opacity={Math.sin(p * Math.PI) * 0.16}
            />
          );
        })}

      {has("air") &&
        [0, 1, 2, 3, 4].map((i) => {
          const p = (t * (0.42 + i * 0.07) + i * 0.21) % 1;
          const ax = -220 + p * 1440;
          const ay = 260 + i * 210 + Math.sin(t * 1.8 + i) * 18;
          return (
            <path
              key={`air-${i}`}
              d={`M${ax} ${ay} Q${ax + 95} ${ay - 22} ${ax + 195} ${ay} T${ax + 340} ${ay + 6}`}
              stroke={color}
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              opacity={Math.sin(p * Math.PI) * 0.28}
            />
          );
        })}

      {has("water") &&
        [0, 1, 2, 3].map((i) => {
          const drift = Math.sin(t * (1.25 + i * 0.18) + i * 1.5) * 75;
          const y = 320 + i * 230 + Math.cos(t * 0.9 + i) * 14;
          const bubP = (t * 0.38 + i * 0.27) % 1;
          return (
            <g key={`water-${i}`}>
              <path
                d={`M${80 + drift} ${y} Q320 ${y - 24} 560 ${y} T${1020 + drift * 0.6} ${y}`}
                stroke={color}
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
                opacity="0.2"
              />
              <circle
                cx={180 + i * 220 + Math.sin(t * 2 + i) * 20}
                cy={1260 - bubP * 880}
                r={5 + (i % 3) * 3}
                fill="none"
                stroke={KV5.white}
                strokeWidth="2.5"
                opacity={Math.sin(bubP * Math.PI) * 0.45}
              />
            </g>
          );
        })}
    </svg>
  );
};

/**
 * Judul pembuka singkat ramah-mute (tampil ~2.4 detik pertama di zona aman atas lalu memudar halus).
 */
export const HookTitleBurstV7: React.FC<{
  title: string;
  eyebrow?: string;
  duration?: number;
  accent?: string;
}> = ({ title, eyebrow, duration = 2.4, accent = KV5.gold }) => {
  const { frame, fps, t } = useSec();
  if (t > duration + 0.35) return null;
  const inS = spring({ frame, fps, config: { damping: 14, stiffness: 220 } });
  const fadeOut = interpolate(t, [Math.max(0.4, duration - 0.35), duration], [1, 0], clamp);
  const op = interpolate(inS, [0, 0.25], [0, 1], clamp) * fadeOut;

  return (
    <div
      style={{
        position: "absolute",
        top: 196,
        left: 72,
        right: 72,
        textAlign: "center",
        pointerEvents: "none",
        opacity: op,
        transform: `scale(${interpolate(inS, [0, 1], [0.88, 1], clamp)}) translateY(${interpolate(inS, [0, 1], [14, 0], clamp)}px)`,
        zIndex: 86,
      }}
    >
      {eyebrow && (
        <div
          style={{
            display: "inline-block",
            background: "rgba(11, 19, 43, 0.78)",
            border: `1.5px solid ${accent}88`,
            color: accent,
            fontWeight: 800,
            fontSize: 20,
            letterSpacing: 2.2,
            padding: "6px 18px",
            borderRadius: 999,
            marginBottom: 8,
          }}
        >
          {eyebrow}
        </div>
      )}
      <div
        style={{
          fontWeight: 900,
          fontSize: 44,
          lineHeight: 1.12,
          color: KV5.white,
          textShadow: "0 4px 18px rgba(5,10,24,0.92)",
        }}
      >
        {title}
      </div>
    </div>
  );
};

/**
 * Balon reaksi komik diegetik v9 (`ReactionBubbleV9`) yang tersinkron dengan suara reaksi pendek karakter.
 */
export const ReactionBubbleV9: React.FC<{
  x: number;
  y: number;
  text: string;
  at: number;
  until: number;
  accent?: string;
  tailSide?: "left" | "right";
}> = ({ x, y, text, at, until, accent = KV5.gold, tailSide = "left" }) => {
  const { frame, fps, t } = useSec();
  if (t < at || t > until) return null;
  const s = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 12, stiffness: 280 },
  });
  const fadeOut = interpolate(t, [Math.max(at, until - 0.16), until], [1, 0], clamp);
  const sc = interpolate(s, [0, 1], [0.55, 1], clamp);
  const tilt = tailSide === "left" ? -3 : 3;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -100%) scale(${sc}) rotate(${tilt}deg)`,
        transformOrigin: tailSide === "left" ? "25% 100%" : "75% 100%",
        opacity: interpolate(s, [0, 0.25], [0, 1], clamp) * fadeOut,
        pointerEvents: "none",
        zIndex: 90,
      }}
    >
      <div
        style={{
          position: "relative",
          background: KV5.white,
          color: KV5.deepNavy,
          border: `4px solid ${accent}`,
          borderRadius: 28,
          padding: "10px 22px",
          fontWeight: 900,
          fontSize: 32,
          lineHeight: 1.05,
          whiteSpace: "nowrap",
          boxShadow: `0 10px 28px rgba(5,10,24,0.48), 0 0 20px ${accent}55`,
        }}
      >
        {text}
        <div
          style={{
            position: "absolute",
            bottom: -14,
            left: tailSide === "left" ? 26 : undefined,
            right: tailSide === "right" ? 26 : undefined,
            width: 20,
            height: 20,
            background: KV5.white,
            borderRight: `4px solid ${accent}`,
            borderBottom: `4px solid ${accent}`,
            transform: "rotate(45deg)",
          }}
        />
      </div>
    </div>
  );
};

/**
 * Sorotan spotlight radial v9 (`SpotlightOverlayV9`) untuk memfokuskan perhatian pada mekanisme twist/reveal.
 */
export const SpotlightOverlayV9: React.FC<{
  x: number;
  y: number;
  radius?: number;
  opacity?: number;
  at: number;
  until: number;
}> = ({ x, y, radius = 260, opacity = 0.62, at, until }) => {
  const { t } = useSec();
  if (t < at || t > until) return null;
  const fadeIn = interpolate(t, [at, at + 0.25], [0, 1], clamp);
  const fadeOut = interpolate(t, [Math.max(at, until - 0.25), until], [1, 0], clamp);
  const op = fadeIn * fadeOut * opacity;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        zIndex: 35,
        opacity: op,
        background: `radial-gradient(circle at ${x}px ${y}px, rgba(5,10,24,0) 0px, rgba(5,10,24,0) ${Math.round(radius * 0.72)}px, rgba(5,10,24,0.92) ${Math.round(radius * 1.45)}px)`,
      }}
    />
  );
};
