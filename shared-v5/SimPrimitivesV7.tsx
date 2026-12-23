import React, { useId } from "react";
import { interpolate, spring } from "remotion";
import { clamp, KV5, useSec } from "./KurzgesagtUI";

/**
 * Aliran partikel mengikuti kurva Bezier kuadratik (`P0 -> P1 -> P2`) — untuk darah, sinyal saraf, arus udara/panas.
 */
export const BezierFlowV7: React.FC<{
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  count?: number;
  speed?: number;
  radius?: number;
  color?: string;
  trail?: boolean;
}> = ({ x1, y1, cx, cy, x2, y2, count = 4, speed = 0.65, radius = 7, color = KV5.cyan, trail = true }) => {
  const { t } = useSec();

  return (
    <g>
      {trail && (
        <path
          d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`}
          fill="none"
          stroke={color}
          strokeWidth={Math.max(3, radius * 0.65)}
          strokeDasharray="10 10"
          opacity="0.45"
        />
      )}
      {Array.from({ length: count }).map((_, i) => {
        const u = (t * speed + i / count) % 1;
        const m = 1 - u;
        const px = m * m * x1 + 2 * m * u * cx + u * u * x2;
        const py = m * m * y1 + 2 * m * u * cy + u * u * y2;
        const op = Math.sin(u * Math.PI);
        return (
          <g key={i} opacity={op}>
            <circle cx={px} cy={py} r={radius * 1.6} fill={color} opacity="0.28" />
            <circle cx={px} cy={py} r={radius} fill={KV5.white} />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Permukaan berlapis 2-tone yang dapat melesak, mengembang, atau bergelombang dinamis.
 */
export const DeformSurfaceV7: React.FC<{
  xStart?: number;
  xEnd?: number;
  baseY?: number;
  archHeight?: number;
  amp: number;
  freq?: number;
  pullDown?: number;
  bands: ReadonlyArray<{ dyTop: number; dyBot: number; fill: string; opacity?: number }>;
  rimColor?: string;
}> = ({
  xStart = -30,
  xEnd = 1110,
  baseY = 675,
  archHeight = 56,
  amp,
  freq = 10,
  pullDown = 0,
  bands,
  rimColor = KV5.cyan,
}) => {
  const samples = 44;
  const topPts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const x = xStart + (xEnd - xStart) * u;
    const env = Math.sin(u * Math.PI);
    const y = baseY - env * archHeight + pullDown * env + Math.sin(u * Math.PI * freq) * amp * Math.pow(env, 0.85);
    topPts.push({ x, y });
  }

  const bandPath = (dyTop: number, dyBot: number) => {
    const f = topPts.map((p) => `${p.x.toFixed(1)},${(p.y + dyTop).toFixed(1)}`).join(" ");
    const b = [...topPts].reverse().map((p) => `${p.x.toFixed(1)},${(p.y + dyBot).toFixed(1)}`).join(" ");
    return `M${f} L${b} Z`;
  };
  const rimPath = topPts.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  return (
    <g>
      {bands.map((b, idx) => (
        <path key={idx} d={bandPath(b.dyTop, b.dyBot)} fill={b.fill} opacity={b.opacity ?? 1} />
      ))}
      <path d={rimPath} fill="none" stroke={rimColor} strokeWidth="6" opacity="0.82" />
    </g>
  );
};

/**
 * Wadah cairan berombak dengan sinar kaustik & gelembung bergerak aktif.
 */
export const LiquidSurfaceV7: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
  level?: number;
  fill?: string;
  surfaceColor?: string;
  bubbles?: number;
  rays?: boolean;
}> = ({
  x,
  y,
  width,
  height,
  rx = 36,
  level = 0.28,
  fill = "rgba(20, 145, 195, 0.34)",
  surfaceColor = KV5.cyan,
  bubbles = 5,
  rays = true,
}) => {
  const { t } = useSec();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const sy = y + height * level + Math.sin(t * 2.4) * 7;

  return (
    <g>
      <defs>
        <clipPath id={`liq-${uid}`}>
          <rect x={x} y={y} width={width} height={height} rx={rx} />
        </clipPath>
      </defs>
      <rect x={x} y={y} width={width} height={height} rx={rx} fill="rgba(10, 22, 54, 0.72)" stroke={`${surfaceColor}88`} strokeWidth="5" />
      <g clipPath={`url(#liq-${uid})`}>
        <path
          d={`M${x - 10} ${sy} Q${x + width * 0.25} ${sy - 18} ${x + width * 0.5} ${sy} T${x + width + 10} ${sy} L${x + width + 10} ${y + height + 10} L${x - 10} ${y + height + 10} Z`}
          fill={fill}
        />
        <path
          d={`M${x - 10} ${sy} Q${x + width * 0.25} ${sy - 18} ${x + width * 0.5} ${sy} T${x + width + 10} ${sy}`}
          fill="none"
          stroke={surfaceColor}
          strokeWidth="5.5"
          opacity="0.88"
        />
        {rays &&
          [0, 1, 2].map((r) => {
            const sway = Math.sin(t * 1.4 + r) * 26;
            const bx = x + width * (0.2 + r * 0.28) + sway;
            return <polygon key={r} points={`${bx - 28},${sy} ${bx + 28},${sy} ${bx + 80},${y + height} ${bx - 40},${y + height}`} fill={surfaceColor} opacity="0.09" />;
          })}
        {Array.from({ length: bubbles }).map((_, i) => {
          const bp = (t * 0.44 + i / Math.max(1, bubbles)) % 1;
          return (
            <circle
              key={i}
              cx={x + (width / (bubbles + 1)) * (i + 1) + Math.sin(t * 2.3 + i) * 12}
              cy={y + height - 20 - bp * (height * (1 - level) - 25)}
              r={5 + (i % 3) * 3}
              fill="none"
              stroke={KV5.white}
              strokeWidth="2.5"
              opacity={Math.sin(bp * Math.PI) * 0.58}
            />
          );
        })}
      </g>
    </g>
  );
};

/**
 * Lencana penghitung angka animatif untuk pembuktian eksperimen / data lab.
 */
export const AnimatedCounterV7: React.FC<{
  from: number;
  to: number;
  at: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  color?: string;
  x: number;
  y: number;
  label?: string;
}> = ({ from, to, at, duration = 0.85, prefix = "", suffix = "", decimals = 0, color = KV5.gold, x, y, label }) => {
  const { t, frame, fps } = useSec();
  if (t < at - 0.15) return null;
  const s = spring({ frame: Math.max(0, frame - Math.round(at * fps)), fps, config: { damping: 14, stiffness: 200 } });
  const prog = interpolate(t, [at, at + duration], [0, 1], clamp);
  const val = (from + (to - from) * prog).toFixed(decimals);

  return (
    <g transform={`translate(${x}, ${y}) scale(${interpolate(s, [0, 1], [0.84, 1], clamp)})`} opacity={interpolate(s, [0, 0.25], [0, 1], clamp)}>
      <rect x="-135" y="-36" width="270" height={label ? 84 : 66} rx="32" fill="rgba(10, 22, 54, 0.92)" stroke={color} strokeWidth="4" />
      <text x="0" y="6" textAnchor="middle" fill={color} fontSize="32" fontWeight="900">
        {prefix}
        {val}
        {suffix}
      </text>
      {label && (
        <text x="0" y="34" textAnchor="middle" fill={KV5.cream} fontSize="16" fontWeight="800">
          {label}
        </text>
      )}
    </g>
  );
};

/**
 * Menghitung sudut pitch/tilt fisika 12 prinsip animasi:
 * ancang-ancang balik 0.06s (-0.2 * peakDeg) -> lonjakan impuls (peakDeg) -> osilasi teredam kembali ke 0°.
 */
export function computeImpulsePitchV9(t: number, triggerAt: number, peakDeg: number, settleSec = 0.65): number {
  const lead = 0.06;
  const dt = t - triggerAt;
  if (dt < -lead || dt > settleSec) return 0;
  if (dt < 0) {
    const p = (dt + lead) / lead;
    return -0.2 * peakDeg * Math.sin(p * Math.PI * 0.5);
  }
  const u = dt / Math.max(0.1, settleSec);
  const decay = Math.exp(-5.2 * u);
  const rise = Math.min(1, dt / 0.045);
  return peakDeg * rise * decay * Math.cos(u * Math.PI * 2.5);
}

/**
 * Cincin gelombang kejut lineless ganda + 8 garis burst radial untuk momen benturan / rem mendadak.
 */
export const ImpactShockwaveV9: React.FC<{
  x: number;
  y: number;
  at: number;
  duration?: number;
  maxRadius?: number;
  color?: string;
}> = ({ x, y, at, duration = 0.55, maxRadius = 150, color = "#ff4d5a" }) => {
  const { t } = useSec();
  const dt = t - at;
  if (dt < 0 || dt > duration) return null;
  const p = dt / duration;
  const ease = 1 - Math.pow(1 - p, 2.4);
  const r1 = 18 + ease * maxRadius;
  const r2 = 10 + ease * maxRadius * 0.68;
  const op = (1 - p) * 0.92;

  return (
    <g transform={`translate(${x}, ${y})`} opacity={op}>
      <circle cx="0" cy="0" r={r1} fill="none" stroke={color} strokeWidth={Math.max(2, 9 * (1 - p))} />
      <circle cx="0" cy="0" r={r2} fill="none" stroke={KV5.white} strokeWidth={Math.max(1.5, 5 * (1 - p))} opacity="0.7" />
      {Array.from({ length: 8 }, (_, i) => {
        const ang = (i / 8) * Math.PI * 2;
        const inner = r2 * 0.85;
        const outer = r1 * 1.12;
        return (
          <line
            key={i}
            x1={Math.cos(ang) * inner}
            y1={Math.sin(ang) * inner}
            x2={Math.cos(ang) * outer}
            y2={Math.sin(ang) * outer}
            stroke={color}
            strokeWidth={Math.max(2, 5 * (1 - p))}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/**
 * Kepulan asap lineless mengembang & memudar organik untuk rem ban mendadak atau tumbukan fisik.
 */
export const SmokePuffBurstV9: React.FC<{
  x: number;
  y: number;
  at: number;
  duration?: number;
  dirX?: number;
  color?: string;
}> = ({ x, y, at, duration = 0.72, dirX = -1, color = "#e2e8f0" }) => {
  const { t } = useSec();
  const dt = t - at;
  if (dt < 0 || dt > duration) return null;
  const p = dt / duration;
  const puffs = [
    { ox: 0, oy: 0, vx: 65, vy: -24, r0: 10, r1: 30, delay: 0 },
    { ox: -12 * dirX, oy: -6, vx: 90, vy: -42, r0: 8, r1: 26, delay: 0.05 },
    { ox: 8 * dirX, oy: 4, vx: 48, vy: -14, r0: 12, r1: 34, delay: 0.08 },
    { ox: -18 * dirX, oy: 2, vx: 110, vy: -32, r0: 7, r1: 22, delay: 0.12 },
    { ox: -6 * dirX, oy: -10, vx: 72, vy: -52, r0: 6, r1: 20, delay: 0.16 },
  ];

  return (
    <g transform={`translate(${x}, ${y})`}>
      {puffs.map((pf, idx) => {
        const localP = Math.max(0, Math.min(1, (p - pf.delay) / Math.max(0.2, 1 - pf.delay)));
        if (localP <= 0 || localP >= 1) return null;
        const ease = 1 - Math.pow(1 - localP, 2);
        const cx = pf.ox + pf.vx * ease * dirX;
        const cy = pf.oy + pf.vy * ease;
        const r = pf.r0 + (pf.r1 - pf.r0) * ease;
        const op = Math.sin(localP * Math.PI) * 0.72;
        return <circle key={idx} cx={cx} cy={cy} r={r} fill={color} opacity={op} />;
      })}
    </g>
  );
};

/**
 * Garis kecepatan vektor bersih (SpeedLinesV9) untuk transisi whip-pan & arus kecepatan tinggi.
 */
export const SpeedLinesV9: React.FC<{
  at: number;
  until: number;
  angleDeg?: number;
  color?: string;
  opacity?: number;
}> = ({ at, until, angleDeg = 0, color = KV5.white, opacity = 0.35 }) => {
  const { t } = useSec();
  if (t < at || t > until) return null;
  const fadeIn = interpolate(t, [at, at + 0.12], [0, 1], clamp);
  const fadeOut = interpolate(t, [Math.max(at, until - 0.16), until], [1, 0], clamp);
  const lines = [
    { y: 260, len: 240, speed: 1500, w: 4 },
    { y: 440, len: 320, speed: 1950, w: 6 },
    { y: 690, len: 190, speed: 1700, w: 3.5 },
    { y: 920, len: 290, speed: 2100, w: 5 },
    { y: 1180, len: 250, speed: 1650, w: 4.5 },
    { y: 1380, len: 310, speed: 1850, w: 5 },
    { y: 1620, len: 210, speed: 1600, w: 4 },
  ];

  return (
    <g transform={`rotate(${angleDeg} 540 960)`} opacity={opacity * fadeIn * fadeOut}>
      {lines.map((ln, i) => {
        const shift = ((t - at) * ln.speed + i * 310) % 1600;
        const x = 1280 - shift;
        return (
          <line
            key={i}
            x1={x}
            y1={ln.y}
            x2={x + ln.len}
            y2={ln.y}
            stroke={color}
            strokeWidth={ln.w}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/**
 * Pita angin aerodinamis berlapis tanpa titik-titik kaku (`WindRibbonV10`):
 * menggantikan `BezierFlowV7` untuk aliran angin/udara yang organik dan meliuk.
 */
export const WindRibbonV10: React.FC<{
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  color?: string;
  ribbons?: number;
  speed?: number;
  width?: number;
  swirlEnd?: boolean;
  opacity?: number;
}> = ({
  x1,
  y1,
  cx,
  cy,
  x2,
  y2,
  color = KV5.cyan,
  ribbons = 3,
  speed = 1,
  width = 8,
  swirlEnd = true,
  opacity = 1,
}) => {
  const { t } = useSec();

  return (
    <g opacity={opacity}>
      {Array.from({ length: ribbons }, (_, i) => {
        const offset = (i - (ribbons - 1) * 0.5) * 28;
        const wave = Math.sin(t * 4.2 * speed + i * 1.6) * 16;
        const pathD = `M${x1} ${y1 + offset * 0.8} Q${cx} ${cy + offset * 1.15 + wave} ${x2} ${y2 + offset * 0.65}`;
        const dashOff = -((t * 340 * speed + i * 85) % 240);
        const coreOff = -((t * 420 * speed + i * 110) % 220);

        return (
          <g key={i}>
            {/* Selubung pita halus */}
            <path
              d={pathD}
              fill="none"
              stroke={color}
              strokeWidth={width * 2.1}
              strokeLinecap="round"
              strokeDasharray="130 110"
              strokeDashoffset={dashOff}
              opacity="0.18"
            />
            {/* Inti aliran udara melesat */}
            <path
              d={pathD}
              fill="none"
              stroke={color}
              strokeWidth={width}
              strokeLinecap="round"
              strokeDasharray="85 135"
              strokeDashoffset={coreOff}
              opacity="0.78"
            />
            {/* Kilau tipis paling depan */}
            <path
              d={pathD}
              fill="none"
              stroke={KV5.white}
              strokeWidth={Math.max(2, width * 0.35)}
              strokeLinecap="round"
              strokeDasharray="36 184"
              strokeDashoffset={coreOff - 12}
              opacity="0.62"
            />
          </g>
        );
      })}
      {swirlEnd && (
        <g transform={`translate(${x2}, ${y2}) rotate(${Math.sin(t * 5 * speed) * 18})`} opacity="0.58">
          <path
            d="M-12 -6 C8 -22 26 -2 12 12 C2 20 -10 10 -2 2"
            fill="none"
            stroke={color}
            strokeWidth={Math.max(3, width * 0.55)}
            strokeLinecap="round"
          />
        </g>
      )}
    </g>
  );
};

/**
 * Jam digital diegetik berprogresi cepat (`DiegeticClockV10`) untuk menggambarkan berlalunya waktu ("semalaman").
 */
export const DiegeticClockV10: React.FC<{
  x: number;
  y: number;
  startMinutes: number;
  endMinutes: number;
  at: number;
  until: number;
  scale?: number;
  accent?: string;
}> = ({ x, y, startMinutes, endMinutes, at, until, scale = 1, accent = KV5.cyan }) => {
  const { t } = useSec();
  const prog = interpolate(t, [at, until], [0, 1], clamp);
  const totalMin = Math.round(startMinutes + (endMinutes - startMinutes) * prog);
  const wrapped = ((totalMin % 1440) + 1440) % 1440;
  const hh = String(Math.floor(wrapped / 60)).padStart(2, "0");
  const mm = String(wrapped % 60).padStart(2, "0");
  const colonOn = Math.floor(t * 3) % 2 === 0;
  const isDawn = wrapped >= 300 && wrapped < 1080;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Bodi jam meja / HUD 3-lapis */}
      <rect x="-86" y="-40" width="172" height="80" rx="18" fill="#0b1a24" stroke="#2c5369" strokeWidth="4" />
      <rect x="-76" y="-30" width="152" height="60" rx="12" fill="#061018" />
      {/* Ikon bulan malam -> matahari subuh */}
      {isDawn ? (
        <g transform="translate(-52, 0)">
          <circle cx="0" cy="0" r="11" fill={KV5.gold} />
          <circle cx="0" cy="0" r="16" fill={KV5.gold} opacity="0.22" />
        </g>
      ) : (
        <g transform="translate(-52, 0)">
          <path d="M3 -11 A11 11 0 1 0 11 6 A8 8 0 1 1 3 -11 Z" fill={accent} />
        </g>
      )}
      <text
        x="14"
        y="12"
        textAnchor="middle"
        fill={isDawn ? KV5.gold : accent}
        fontSize="34"
        fontWeight="900"
        fontFamily="Poppins, sans-serif"
      >
        {hh}
        <tspan opacity={colonOn ? 1 : 0.28}>:</tspan>
        {mm}
      </text>
    </g>
  );
};

/**
 * Balon pikiran awan bergelombang (`ThoughtMythBubbleV10`) dengan animasi meledak saat `bustAt`.
 */
export const ThoughtMythBubbleV10: React.FC<{
  x: number;
  y: number;
  rx?: number;
  ry?: number;
  tailFromX: number;
  tailFromY: number;
  at: number;
  bustAt?: number;
  until: number;
  borderColor?: string;
  children: React.ReactNode;
}> = ({
  x,
  y,
  rx = 300,
  ry = 215,
  tailFromX,
  tailFromY,
  at,
  bustAt,
  until,
  borderColor = KV5.cyan,
  children,
}) => {
  const { frame, fps, t } = useSec();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (t < at || t > until) return null;

  const s = spring({
    frame: Math.max(0, frame - Math.round(at * fps)),
    fps,
    config: { damping: 13, stiffness: 210 },
  });
  const fadeOut = interpolate(t, [Math.max(at, until - 0.25), until], [1, 0], clamp);
  const busted = bustAt !== undefined && t >= bustAt;
  const bustDt = busted ? t - bustAt : -1;
  const shakeX = busted && bustDt < 0.24 ? Math.sin(bustDt * 90) * 10 * (1 - bustDt / 0.24) : 0;

  const cloudPath = `M${-rx * 0.72} ${-ry * 0.25}
    C${-rx * 0.95} ${-ry * 0.85} ${-rx * 0.25} ${-ry * 1.15} ${rx * 0.05} ${-ry * 0.88}
    C${rx * 0.35} ${-ry * 1.16} ${rx * 0.96} ${-ry * 0.82} ${rx * 0.82} ${-ry * 0.22}
    C${rx * 1.12} ${ry * 0.18} ${rx * 0.88} ${ry * 0.88} ${rx * 0.32} ${ry * 0.86}
    C${0} ${ry * 1.08} ${-rx * 0.52} ${ry * 1.02} ${-rx * 0.74} ${ry * 0.72}
    C${-rx * 1.08} ${ry * 0.52} ${-rx * 1.05} ${-ry * 0.02} ${-rx * 0.72} ${-ry * 0.25} Z`;

  return (
    <g opacity={interpolate(s, [0, 0.25], [0, 1], clamp) * fadeOut}>
      {/* Ekor gelembung pikiran */}
      {[0.25, 0.52, 0.76].map((u, idx) => {
        const dx = tailFromX + (x - tailFromX) * u * 0.72;
        const dy = tailFromY + (y + ry * 0.75 - tailFromY) * u;
        return (
          <circle
            key={idx}
            cx={dx}
            cy={dy}
            r={12 + idx * 9}
            fill="#0b1f2e"
            stroke={borderColor}
            strokeWidth="4"
          />
        );
      })}

      {/* Awan utama */}
      <g transform={`translate(${x + shakeX}, ${y}) scale(${interpolate(s, [0, 1], [0.55, 1], clamp)})`}>
        <defs>
          <clipPath id={`tmb-${uid}`}>
            <path d={cloudPath} />
          </clipPath>
        </defs>
        <path d={cloudPath} fill="#081b29" stroke={borderColor} strokeWidth="7" />
        <g clipPath={`url(#tmb-${uid})`}>{children}</g>

        {/* Percikan pecah mitos saat bustAt */}
        {busted && bustDt < 0.55 && (
          <g opacity={1 - bustDt / 0.55}>
            {Array.from({ length: 10 }, (_, k) => {
              const ang = (k / 10) * Math.PI * 2;
              const dist = 160 + bustDt * 420;
              return (
                <line
                  key={k}
                  x1={Math.cos(ang) * (dist - 36)}
                  y1={Math.sin(ang) * (dist - 36)}
                  x2={Math.cos(ang) * dist}
                  y2={Math.sin(ang) * dist}
                  stroke={borderColor}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        )}
      </g>
    </g>
  );
};
