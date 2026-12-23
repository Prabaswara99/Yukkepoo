import React, { useId } from "react";
import { interpolate, spring } from "remotion";
import { KV5, clamp, useSec } from "./KurzgesagtUI";

type KepooMood = "curious" | "shocked" | "happy" | "thinking" | "worried" | "proud";
type KepooAction = "idle" | "pointLeft" | "pointUp" | "wave" | "shiver" | "bounce" | "panic" | "wipeSweat";
export type KepooCostume = "none" | "scientist" | "detective" | "office" | "chef" | "sleepy" | "merchant" | "diver";
export type KepooVariant = "kepoo" | "cyan" | "mint" | "gold" | "violet";
export type KepooShape = "round" | "tall" | "chubby" | "mini" | "bean";
export type KepooAccessory = "none" | "tuft" | "bow" | "headband" | "glassesRound" | "mustache";
export type KepooHandItem = "none" | "fan" | "remote" | "coffee" | "rubberDuck" | "magnifyingGlass" | "steeringWheel" | "iceCream";

const KEPOO_PALETTES: Record<KepooVariant, { light: string; mid: string; dark: string; cheek: string }> = {
  kepoo: { light: KV5.coralLight, mid: KV5.coral, dark: KV5.coralDark, cheek: "#ff9e85" },
  cyan: { light: "#67e8f9", mid: "#06b6d4", dark: "#0e7490", cheek: "#a5f3fc" },
  mint: { light: "#86efac", mid: "#22c55e", dark: "#15803d", cheek: "#bbf7d0" },
  gold: { light: "#fde047", mid: "#eab308", dark: "#a16207", cheek: "#fef08a" },
  violet: { light: "#c4b5fd", mid: "#8b5cf6", dark: "#5b21b6", cheek: "#ddd6fe" },
};

const KepooHandItemProp: React.FC<{ item: KepooHandItem; t: number; panic?: boolean }> = ({ item, t, panic = false }) => {
  if (item === "none") return null;
  if (item === "fan") {
    const flap = Math.sin(t * 20) * 28;
    return (
      <g transform={`translate(-14, -4) rotate(${flap - 18} 0 18)`}>
        <path d="M0 18 L-30 -24 A38 38 0 0 1 30 -24 Z" fill={KV5.gold} />
        <path d="M0 18 L-20 -26 M0 18 L0 -30 M0 18 L20 -26" stroke={KV5.coralDark} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="-4" y="14" width="8" height="14" rx="4" fill="#78350f" />
      </g>
    );
  }
  if (item === "remote") {
    const ir = (t * 2.4) % 1;
    return (
      <g transform="translate(-14, 0) rotate(-14)">
        <rect x="-11" y="-22" width="22" height="42" rx="6" fill={KV5.cream} />
        <rect x="-7" y="-16" width="14" height="15" rx="3" fill={KV5.deepNavy} />
        <circle cx="0" cy="8" r="4" fill={KV5.cyan} />
        <path
          d={`M${-8 - ir * 5} ${-28 - ir * 9} Q0 ${-36 - ir * 9} ${8 + ir * 5} ${-28 - ir * 9}`}
          stroke={KV5.cyan}
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
          opacity={1 - ir}
        />
      </g>
    );
  }
  if (item === "rubberDuck") {
    return (
      <g transform="translate(-14, 0) rotate(-8)">
        <ellipse cx="0" cy="8" rx="17" ry="12" fill={KV5.gold} />
        <circle cx="-6" cy="-6" r="10" fill={KV5.gold} />
        <polygon points="-15,-6 -24,-4 -15,-1" fill={KV5.coral} />
        <circle cx="-9" cy="-8" r="2" fill={KV5.deepNavy} />
      </g>
    );
  }
  if (item === "magnifyingGlass") {
    return (
      <g transform="translate(-14, -6) rotate(-24)">
        <line x1="0" y1="14" x2="0" y2="34" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
        <circle cx="0" cy="0" r="15" fill="rgba(56, 232, 255, 0.28)" stroke={KV5.gold} strokeWidth="4.5" />
      </g>
    );
  }
  if (item === "steeringWheel") {
    const steer = panic ? Math.sin(t * 28) * 14 : Math.sin(t * 2.2) * 5;
    return (
      <g transform={`translate(56, 22) rotate(${steer})`}>
        <circle cx="0" cy="0" r="28" fill="none" stroke="#1e293b" strokeWidth="9" />
        <circle cx="0" cy="0" r="28" fill="none" stroke="#475569" strokeWidth="3.5" strokeDasharray="24 44" />
        <line x1="-24" y1="0" x2="24" y2="0" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
        <line x1="0" y1="0" x2="0" y2="25" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
        <circle cx="0" cy="0" r="8" fill={KV5.coral} />
      </g>
    );
  }
  if (item === "iceCream") {
    const droop = Math.sin(t * 3.5) * 2.5;
    return (
      <g transform="translate(-14, -6) rotate(-10)">
        <polygon points="-10,0 10,0 0,28" fill="#eab308" />
        <polygon points="-7,4 7,4 0,24" fill="#ca8a04" opacity="0.55" />
        <circle cx="0" cy="-6" r="11" fill="#f472b6" />
        <path d={`M-9 -4 Q-4 ${4 + droop} 0 -1 Q6 ${6 + droop} 10 -3`} fill="#f472b6" />
        <circle cx="-4" cy="-10" r="3" fill="#fbcfe8" />
      </g>
    );
  }
  const tilt = panic ? -34 + Math.sin(t * 26) * 8 : 0;
  const splash = (t * 3.2) % 1;
  return (
    <g transform={`translate(-14, 0) rotate(${tilt})`}>
      <path d="M-11 -12 H11 L8 14 H-8 Z" fill={KV5.cream} />
      <rect x="-13" y="-16" width="26" height="6" rx="3" fill={KV5.coral} />
      {panic && (
        <g opacity={1 - splash * 0.7}>
          <circle cx={-12 - splash * 18} cy={-22 - splash * 22} r="4.5" fill="#78350f" />
          <circle cx={-4 - splash * 26} cy={-28 - splash * 16} r="3.2" fill="#92400e" />
          <ellipse cx={-18 - splash * 12} cy={-16 - splash * 26} rx="3.5" ry="5.5" fill="#78350f" />
        </g>
      )}
    </g>
  );
};

const KepooCostumeTop: React.FC<{ costume: KepooCostume; flipX: boolean }> = ({ costume, flipX }) => {
  if (costume === "none") return null;
  const f = flipX ? -1 : 1;
  if (costume === "detective") {
    return (
      <g transform={`scale(${f}, 1) translate(-34, -56) rotate(-18)`}>
        <ellipse cx="0" cy="8" rx="34" ry="8" fill="#78350f" />
        <path d="M-22 6 C-20 -20 20 -20 22 6 Z" fill="#92400e" />
        <rect x="-22" y="-1" width="44" height="6" rx="3" fill={KV5.gold} />
      </g>
    );
  }
  if (costume === "chef") {
    return (
      <g transform={`scale(${f}, 1) translate(-32, -58) rotate(-14)`}>
        <circle cx="-12" cy="-14" r="14" fill={KV5.white} />
        <circle cx="8" cy="-18" r="15" fill={KV5.white} />
        <circle cx="22" cy="-10" r="12" fill={KV5.white} />
        <rect x="-22" y="-6" width="44" height="14" rx="4" fill="#e2e8f0" />
      </g>
    );
  }
  if (costume === "sleepy") {
    return (
      <g transform={`scale(${f}, 1) translate(-32, -52) rotate(-22)`}>
        <path d="M-22 8 C-16 -24 14 -32 34 -18 C16 -14 14 2 22 8 Z" fill="#3b82f6" />
        <rect x="-25" y="4" width="50" height="9" rx="4.5" fill={KV5.cream} />
        <circle cx="36" cy="-18" r="7" fill={KV5.gold} />
      </g>
    );
  }
  if (costume === "merchant") {
    return (
      <g transform={`scale(${f}, 1) translate(0, -54)`}>
        <path d="M-36 0 C-36 -18 36 -18 36 0 Z" fill="#16a34a" />
        <ellipse cx="-16" cy="2" rx="30" ry="7" fill="#4ade80" opacity="0.85" />
      </g>
    );
  }
  if (costume === "diver") {
    return (
      <g transform={`scale(${f}, 1) translate(0, -48)`}>
        <rect x="-42" y="-10" width="84" height="12" rx="6" fill={KV5.deepNavy} />
        <rect x="-32" y="-16" width="28" height="22" rx="9" fill="rgba(56, 232, 255, 0.72)" stroke={KV5.gold} strokeWidth="4" />
        <rect x="4" y="-16" width="28" height="22" rx="9" fill="rgba(56, 232, 255, 0.72)" stroke={KV5.gold} strokeWidth="4" />
        <line x1="-24" y1="-10" x2="-14" y2="-10" stroke={KV5.white} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <line x1="12" y1="-10" x2="22" y2="-10" stroke={KV5.white} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      </g>
    );
  }
  return null;
};

const KepooAccessoryLayer: React.FC<{ accessory: KepooAccessory; palDark: string }> = ({ accessory, palDark }) => {
  if (accessory === "none") return null;
  if (accessory === "tuft") {
    return (
      <g transform="translate(0, -68)">
        <path d="M-12 6 C-20 -18 -2 -26 2 -4 C8 -28 24 -20 14 6 Z" fill={palDark} />
      </g>
    );
  }
  if (accessory === "bow") {
    return (
      <g transform="translate(-32, -60) rotate(-18)">
        <polygon points="-16,-8 0,0 -16,8" fill={KV5.coral} />
        <polygon points="16,-8 0,0 16,8" fill={KV5.coralLight} />
        <circle cx="0" cy="0" r="5" fill={KV5.gold} />
      </g>
    );
  }
  if (accessory === "headband") {
    return <rect x="-56" y="-44" width="112" height="12" rx="6" fill={KV5.coral} />;
  }
  if (accessory === "glassesRound") {
    return (
      <g stroke={KV5.deepNavy} strokeWidth="3.2" fill="rgba(56, 232, 255, 0.16)">
        <circle cx="-24" cy="-14" r="16" />
        <circle cx="24" cy="-14" r="16" />
        <line x1="-8" y1="-14" x2="8" y2="-14" />
      </g>
    );
  }
  return <path d="M-20 4 Q-10 -4 0 2 Q10 -4 20 4 Q10 9 0 6 Q-10 9 -20 4 Z" fill={KV5.deepNavy} />;
};

const KepooCostumeFront: React.FC<{ costume: KepooCostume; handItem?: KepooHandItem; lookDx: number; lookDy: number }> = ({
  costume,
  handItem = "none",
  lookDx,
  lookDy,
}) => {
  if (costume === "scientist") {
    return (
      <g>
        {/* Jas lab kerah + dasi mikro */}
        <path d="M-46 44 L-12 72 L-22 30 Z" fill={KV5.white} />
        <path d="M46 44 L12 72 L22 30 Z" fill={KV5.white} />
        <polygon points="-5,28 5,28 7,52 0,60 -7,52" fill={KV5.cyanDeep} />
        {/* Kacamata bundar + pantulan kaca */}
        <circle cx={-24 + lookDx * 0.4} cy={-14 + lookDy * 0.4} r="17" fill="rgba(56, 232, 255, 0.15)" stroke={KV5.gold} strokeWidth="3.5" />
        <circle cx={24 + lookDx * 0.4} cy={-14 + lookDy * 0.4} r="17" fill="rgba(56, 232, 255, 0.15)" stroke={KV5.gold} strokeWidth="3.5" />
        <line x1="-30" y1="-21" x2="-22" y2="-21" stroke={KV5.white} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        <line x1="18" y1="-21" x2="26" y2="-21" stroke={KV5.white} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        <line x1="-7" y1="-14" x2="7" y2="-14" stroke={KV5.gold} strokeWidth="3.5" />
      </g>
    );
  }
  if (costume === "office") {
    return (
      <g>
        <polygon points="-5,24 5,24 8,54 0,64 -8,54" fill={KV5.coralDark} />
        <rect x="-41" y="-27" width="34" height="24" rx="6" fill="none" stroke={KV5.deepNavy} strokeWidth="3.2" />
        <rect x="7" y="-27" width="34" height="24" rx="6" fill="none" stroke={KV5.deepNavy} strokeWidth="3.2" />
        <line x1="-7" y1="-16" x2="7" y2="-16" stroke={KV5.deepNavy} strokeWidth="3.2" />
      </g>
    );
  }
  if (costume === "merchant") {
    return (
      <g transform="translate(0, 28)">
        <polygon points="-14,-8 0,0 -14,8" fill={KV5.gold} />
        <polygon points="14,-8 0,0 14,8" fill={KV5.goldDeep} />
        <circle cx="0" cy="0" r="5" fill={KV5.coral} />
      </g>
    );
  }
  if (costume === "chef") {
    return (
      <g transform="translate(0, 26)">
        <path d="M-24 -4 Q0 8 24 -4 L18 8 Q0 16 -18 8 Z" fill={KV5.coral} />
      </g>
    );
  }
  if (costume === "detective") {
    if (handItem === "magnifyingGlass") return null;
    return (
      <g transform="translate(-58, 22) rotate(-25)">
        <line x1="0" y1="14" x2="0" y2="34" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
        <circle cx="0" cy="0" r="15" fill="rgba(56, 232, 255, 0.25)" stroke={KV5.gold} strokeWidth="4.5" />
      </g>
    );
  }
  return null;
};

const renderBrows = (mood: KepooMood, yBase: number, xOffset: number, strokeWidth = 4.5) => {
  if (mood === "shocked") {
    return (
      <g>
        <path d={`M${-xOffset - 10} ${yBase - 8} Q${-xOffset} ${yBase - 14} ${-xOffset + 10} ${yBase - 8}`} stroke={KV5.deepNavy} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
        <path d={`M${xOffset - 10} ${yBase - 8} Q${xOffset} ${yBase - 14} ${xOffset + 10} ${yBase - 8}`} stroke={KV5.deepNavy} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (mood === "worried") {
    return (
      <g>
        <path d={`M${-xOffset - 10} ${yBase + 2} L${-xOffset + 10} ${yBase - 5}`} stroke={KV5.deepNavy} strokeWidth={strokeWidth} strokeLinecap="round" />
        <path d={`M${xOffset - 10} ${yBase - 5} L${xOffset + 10} ${yBase + 2}`} stroke={KV5.deepNavy} strokeWidth={strokeWidth} strokeLinecap="round" />
      </g>
    );
  }
  if (mood === "thinking") {
    return (
      <g>
        <path d={`M${-xOffset - 10} ${yBase - 2} L${-xOffset + 10} ${yBase - 2}`} stroke={KV5.deepNavy} strokeWidth={strokeWidth} strokeLinecap="round" />
        <path d={`M${xOffset - 10} ${yBase - 7} Q${xOffset} ${yBase - 12} ${xOffset + 10} ${yBase - 6}`} stroke={KV5.deepNavy} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (mood === "happy" || mood === "proud") {
    return (
      <g>
        <path d={`M${-xOffset - 10} ${yBase - 2} Q${-xOffset} ${yBase - 9} ${-xOffset + 10} ${yBase - 2}`} stroke={KV5.deepNavy} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
        <path d={`M${xOffset - 10} ${yBase - 2} Q${xOffset} ${yBase - 9} ${xOffset + 10} ${yBase - 2}`} stroke={KV5.deepNavy} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
      </g>
    );
  }
  // curious: satu alis agak naik
  return (
    <g>
      <path d={`M${-xOffset - 9} ${yBase - 2} Q${-xOffset} ${yBase - 6} ${-xOffset + 9} ${yBase - 2}`} stroke={KV5.deepNavy} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
      <path d={`M${xOffset - 9} ${yBase - 6} Q${xOffset} ${yBase - 11} ${xOffset + 9} ${yBase - 5}`} stroke={KV5.deepNavy} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
    </g>
  );
};

/**
 * Maskot resmi "Si Kepoo" v5.1:
 * Alis ekspresif, lirikan mata `lookAt`, lip-sync berbasis `mouthOpen` (0..1),
 * secondary motion jambul & tangan, serta squash & stretch saat masuk (`enterAt`).
 */
export const SiKepooMascot: React.FC<{
  x: number;
  y: number;
  scale?: number;
  mood?: KepooMood;
  speaking?: boolean;
  mouthOpen?: number;
  lookAt?: { dx: number; dy: number };
  action?: KepooAction;
  costume?: KepooCostume;
  variant?: KepooVariant;
  bodyShape?: KepooShape;
  accessory?: KepooAccessory;
  showCrest?: boolean;
  sweating?: boolean;
  handItem?: KepooHandItem;
  enterAt?: number;
  phaseOffset?: number;
  moodAt?: number;
  moveTo?: { x: number; y: number; at: number; duration?: number; hop?: number };
  rimColor?: string;
  flipX?: boolean;
  poseLock?: boolean;
  leanDeg?: number;
  turnX?: number;
  lookTarget?: { x: number; y: number };
}> = ({
  x,
  y,
  scale = 1,
  mood = "curious",
  speaking = false,
  mouthOpen,
  lookAt,
  action = "idle",
  costume = "none",
  variant = "kepoo",
  bodyShape = "round",
  accessory = "none",
  showCrest,
  sweating = false,
  handItem = "none",
  enterAt,
  phaseOffset,
  moodAt,
  moveTo,
  rimColor,
  flipX = false,
  poseLock = false,
  leanDeg = 0,
  turnX = 0,
  lookTarget,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t, frame, fps } = useSec();
  const pal = KEPOO_PALETTES[variant];
  const hasCrest = showCrest ?? variant === "kepoo";
  const shapeScale = bodyShape === "mini" ? 0.78 : 1;
  const weightFactor = bodyShape === "chubby" ? 0.72 : 1;
  const phase = phaseOffset ?? ((Math.abs(x) * 0.019 + Math.abs(y) * 0.013) % 6.28);

  let enterScaleX = 1;
  let enterScaleY = 1;
  let enterOpacity = 1;
  let enterOffsetY = 0;
  if (enterAt !== undefined) {
    const s = spring({
      frame: Math.max(0, frame - Math.round(enterAt * fps)),
      fps,
      config: { damping: 11, stiffness: 210 },
    });
    enterOpacity = interpolate(s, [0, 0.25], [0, 1], clamp);
    enterOffsetY = interpolate(s, [0, 1], [65, 0], clamp);
    // Squash & stretch kenyal saat mendarat
    const squash = Math.sin(Math.min(1, s) * Math.PI) * 0.16;
    enterScaleX = interpolate(s, [0, 1], [0.72, 1], clamp) + squash;
    enterScaleY = interpolate(s, [0, 1], [1.22, 1], clamp) - squash * 0.85;
  }

  let curX = x;
  let curY = y;
  let hopArc = 0;
  if (moveTo) {
    const moveDur = moveTo.duration ?? 0.55;
    const rawP = Math.max(0, Math.min(1, (t - moveTo.at) / Math.max(0.05, moveDur)));
    const easeP = 0.5 - 0.5 * Math.cos(rawP * Math.PI);
    curX = x + (moveTo.x - x) * easeP;
    curY = y + (moveTo.y - y) * easeP;
    hopArc = -Math.sin(rawP * Math.PI) * (moveTo.hop ?? 24);
  }

  let moodPop = 1;
  let moodSquash = 0;
  let moodShiftBlink = false;
  if (moodAt !== undefined && t >= moodAt) {
    const dtMood = t - moodAt;
    const ms = spring({
      frame: Math.max(0, frame - Math.round(moodAt * fps)),
      fps,
      config: { damping: 12, stiffness: 240 },
    });
    moodPop = 1 + Math.sin(Math.min(1, ms) * Math.PI) * 0.07;
    if (dtMood < 0.09) {
      moodShiftBlink = true;
      moodSquash = Math.sin((dtMood / 0.09) * Math.PI) * 0.08;
    }
  }

  const shiverX = !poseLock && action === "shiver" ? Math.sin(t * 42 + phase) * 3.5 : 0;
  const bounceY = !poseLock && action === "bounce" ? -Math.abs(Math.sin(t * 6.5 + phase)) * 18 * weightFactor : 0;
  const bounceSquash = Math.abs(bounceY) * 0.004;
  const hover = poseLock ? 0 : Math.sin(t * 3.4 + phase) * 7 * weightFactor + bounceY + hopArc;
  const tilt = (poseLock ? 0 : Math.sin(t * 2.1 + phase) * 2.5) + (flipX ? -leanDeg : leanDeg);
  // Secondary motion dengan phase lag 0.45 rad pada jambul
  const crestLagTilt = poseLock ? 0 : Math.sin(t * 3.8 + phase - 0.45) * 6;
  const crestPulse = poseLock ? 0.85 : 0.55 + 0.45 * Math.sin(t * 4.5 + phase);
  const isBlinking = poseLock ? false : (t + 0.6 + phase) % 3.2 > 3.08 || moodShiftBlink;

  const activeMouth = mouthOpen !== undefined ? mouthOpen > 0.06 : speaking;
  const mouthRy =
    mouthOpen !== undefined
      ? 2 + mouthOpen * 9.5
      : speaking
        ? 4 + Math.abs(Math.sin(t * 22)) * 5
        : 0;

  const computedLook = lookAt
    ? lookAt
    : lookTarget
      ? {
          dx: Math.max(-5.5, Math.min(5.5, (lookTarget.x - curX) / 55)),
          dy: Math.max(-4, Math.min(4, (lookTarget.y - curY) / 70)),
        }
      : { dx: 0, dy: 0 };
  const rawDx = Math.max(-5.5, Math.min(5.5, computedLook.dx));
  const lookDx = flipX ? -rawDx : rawDx;
  const lookDy = Math.max(-4, Math.min(4, computedLook.dy));

  const clampedTurn = Math.max(-1, Math.min(1, turnX));
  const localTurn = flipX ? -clampedTurn : clampedTurn;
  const faceShiftX = localTurn * 13;
  const bellyShiftX = localTurn * 8;
  const crestShiftX = -localTurn * 4;
  const catchlightMult = poseLock ? 1.18 : 1;

  const leftArmAngle =
    action === "panic"
      ? 55
      : action === "wipeSweat"
        ? 68 + Math.sin(t * 10) * 14
        : action === "pointLeft"
          ? 28
          : action === "wave"
            ? -38 + Math.sin(t * 14) * 24
            : -24 + Math.sin(t * 3.4 - 0.6) * 6;
  const rightArmAngle =
    action === "panic"
      ? -55
      : action === "pointUp"
        ? -52
        : action === "wave"
          ? -18
          : 24 - Math.sin(t * 3.4 - 0.6) * 6;
  const leftArmX = action === "wave" || action === "panic" || action === "wipeSweat" ? -78 : -72;
  const leftArmY = action === "panic" || action === "wipeSweat" ? -28 : action === "wave" ? -10 : 12;
  const rightArmX = action === "pointUp" || action === "panic" ? 78 : 72;
  const rightArmY = action === "panic" ? -28 : action === "pointUp" ? -18 : 12;

  return (
    <g
      opacity={enterOpacity}
      transform={`translate(${curX + shiverX}, ${curY + hover + enterOffsetY}) rotate(${tilt} 0 65) scale(${(flipX ? -scale : scale) * enterScaleX * (1 - bounceSquash * 0.45 + moodSquash) * moodPop * shapeScale}, ${scale * enterScaleY * (1 + bounceSquash - moodSquash) * moodPop * shapeScale})`}
    >
      <defs>
        <linearGradient id={`kBody-${uid}`} x1="-70" y1="-80" x2="80" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={pal.light} />
          <stop offset="65%" stopColor={pal.mid} />
          <stop offset="100%" stopColor={pal.dark} />
        </linearGradient>
        <linearGradient id={`kBelly-${uid}`} x1="0" y1="-10" x2="0" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={KV5.cream} />
          <stop offset="100%" stopColor={KV5.creamShade} />
        </linearGradient>
        <linearGradient id={`kCrest-${uid}`} x1="-15" y1="-155" x2="20" y2="-85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff1a8" />
          <stop offset="100%" stopColor={KV5.goldDeep} />
        </linearGradient>
      </defs>

      <ellipse
        cx="0"
        cy={bodyShape === "tall" ? 116 - hover * 0.3 : 108 - hover * 0.3}
        rx={(bodyShape === "chubby" ? 66 : 58) - Math.max(0, -bounceY) * 0.4}
        ry="12"
        fill="rgba(5, 10, 24, 0.36)"
      />

      {/* Jambul Tanda Tanya `?` Menyala (tampil bila hasCrest aktif) */}
      {hasCrest && (
        <g transform={`translate(${crestShiftX}, ${bodyShape === "tall" ? -14 : 0}) scale(${flipX ? -1 : 1}, 1) rotate(${crestLagTilt} 0 -78)`}>
          <circle cx="4" cy="-126" r={38 + crestPulse * 8} fill={KV5.gold} opacity={0.14 * crestPulse} />
          <circle cx="4" cy="-126" r={24 + crestPulse * 4} fill={KV5.gold} opacity={0.22 * crestPulse} />
          <path
            d="M-10 -128 C-10 -150 24 -150 24 -130 C24 -116 4 -112 4 -98 L4 -82"
            stroke={`url(#kCrest-${uid})`}
            strokeWidth="13"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="4" cy="-126" r="6" fill={KV5.white} opacity={0.45 * crestPulse} />
        </g>
      )}

      <ellipse cx="-26" cy={bodyShape === "tall" ? 88 : 78} rx="18" ry="11" fill={pal.dark} />
      <ellipse cx="26" cy={bodyShape === "tall" ? 88 : 78} rx="18" ry="11" fill={pal.dark} />

      <ellipse cx={leftArmX} cy={leftArmY} rx="18" ry="12" transform={`rotate(${leftArmAngle} ${leftArmX} ${leftArmY})`} fill={pal.mid} />
      <ellipse cx={rightArmX} cy={rightArmY} rx="18" ry="12" transform={`rotate(${rightArmAngle} ${rightArmX} ${rightArmY})`} fill={pal.dark} />

      {bodyShape === "tall" ? (
        <rect x="-58" y="-84" width="116" height="172" rx="58" fill={`url(#kBody-${uid})`} />
      ) : bodyShape === "chubby" ? (
        <path
          d="M-74 18 C-78 -42 -48 -72 0 -72 C48 -72 78 -42 74 18 C72 64 46 80 0 80 C-46 80 -72 64 -74 18 Z"
          fill={`url(#kBody-${uid})`}
        />
      ) : bodyShape === "bean" ? (
        <ellipse cx="0" cy="4" rx="66" ry="78" fill={`url(#kBody-${uid})`} />
      ) : (
        <circle cx="0" cy="4" r="74" fill={`url(#kBody-${uid})`} />
      )}

      {/* Bayangan sabit bawah agar karakter menyatu dengan kedalaman latar */}
      <path
        d={
          bodyShape === "tall"
            ? "M-52 38 A58 58 0 0 0 52 38 A64 42 0 0 1 -52 38 Z"
            : "M-66 36 A74 74 0 0 0 66 36 A74 52 0 0 1 -66 36 Z"
        }
        fill="rgba(11, 19, 43, 0.22)"
      />

      {rimColor && (
        <path d="M-54 -48 A74 74 0 0 1 56 -44 A70 68 0 0 0 -54 -48 Z" fill={rimColor} opacity="0.55" />
      )}
      <ellipse cx="-28" cy="-42" rx="26" ry="14" transform="rotate(-25 -28 -42)" fill="rgba(255,255,255,0.22)" />

      <ellipse cx={bellyShiftX} cy="30" rx={bodyShape === "tall" ? 40 : bodyShape === "chubby" ? 54 : 48} ry="42" fill={`url(#kBelly-${uid})`} />

      <g transform={`translate(${faceShiftX}, 0)`}>
        <KepooAccessoryLayer accessory={accessory} palDark={pal.dark} />
        <KepooCostumeTop costume={costume} flipX={flipX} />

        {renderBrows(mood, -33, 24, 4.2)}

        {isBlinking ? (
          <g>
            <path d="M-36 -14 Q-24 -6 -12 -14" stroke={KV5.deepNavy} strokeWidth="5.5" strokeLinecap="round" fill="none" />
            <path d="M12 -14 Q24 -6 36 -14" stroke={KV5.deepNavy} strokeWidth="5.5" strokeLinecap="round" fill="none" />
          </g>
        ) : (
          <g>
            <circle cx="-24" cy="-14" r="14" fill={KV5.white} />
            <circle cx="24" cy="-14" r="14" fill={KV5.white} />
            <circle cx={-23 + lookDx} cy={-14 + lookDy} r="9" fill={KV5.deepNavy} />
            <circle cx={25 + lookDx} cy={-14 + lookDy} r="9" fill={KV5.deepNavy} />
            <circle cx={-26 + lookDx} cy={-18 + lookDy} r={3.4 * catchlightMult} fill={KV5.white} />
            <circle cx={22 + lookDx} cy={-18 + lookDy} r={3.4 * catchlightMult} fill={KV5.white} />
            <circle cx={-20 + lookDx} cy={-10 + lookDy} r={1.5 * catchlightMult} fill={KV5.white} opacity="0.8" />
            <circle cx={28 + lookDx} cy={-10 + lookDy} r={1.5 * catchlightMult} fill={KV5.white} opacity="0.8" />
          </g>
        )}

        <ellipse cx="-42" cy="2" rx="9" ry="5" fill={pal.cheek} opacity="0.55" />
        <ellipse cx="42" cy="2" rx="9" ry="5" fill={pal.cheek} opacity="0.55" />

        {sweating && (
          <g>
            {[
              { sx: -48, sy: -38, off: 0 },
              { sx: 50, sy: -30, off: 14 },
            ].map((dr, idx) => {
              const drop = (t * 28 + dr.off) % 30;
              const op = Math.sin((drop / 30) * Math.PI);
              return (
                <path
                  key={idx}
                  d={`M${dr.sx} ${dr.sy + drop - 10} C${dr.sx - 6} ${dr.sy + drop} ${dr.sx - 5} ${dr.sy + drop + 7} ${dr.sx} ${dr.sy + drop + 7} C${dr.sx + 5} ${dr.sy + drop + 7} ${dr.sx + 6} ${dr.sy + drop} ${dr.sx} ${dr.sy + drop - 10} Z`}
                  fill={KV5.cyan}
                  opacity={op * 0.92}
                />
              );
            })}
          </g>
        )}

        {activeMouth ? (
          <g>
            <ellipse cx="0" cy="7" rx="8" ry={mouthRy} fill={KV5.deepNavy} />
            {mouthRy > 5 && <ellipse cx="0" cy={7 + mouthRy * 0.45} rx="4.5" ry={mouthRy * 0.35} fill={KV5.coralLight} />}
          </g>
        ) : mood === "shocked" ? (
          <ellipse cx="0" cy="7" rx="7" ry="9" fill={KV5.deepNavy} />
        ) : mood === "happy" || mood === "proud" ? (
          <path d="M-11 4 Q0 15 11 4" stroke={KV5.deepNavy} strokeWidth="4.5" strokeLinecap="round" fill="none" />
        ) : mood === "worried" ? (
          <path d="M-8 9 Q0 4 8 9" stroke={KV5.deepNavy} strokeWidth="4" strokeLinecap="round" fill="none" />
        ) : mood === "thinking" ? (
          <line x1="-6" y1="7" x2="7" y2="5" stroke={KV5.deepNavy} strokeWidth="4" strokeLinecap="round" />
        ) : (
          <path d="M-7 5 Q0 10 7 5" stroke={KV5.deepNavy} strokeWidth="4" strokeLinecap="round" fill="none" />
        )}
      </g>

      <g transform={`translate(${leftArmX}, ${leftArmY}) rotate(${leftArmAngle * 0.55})`}>
        <KepooHandItemProp item={handItem} t={t} panic={action === "panic"} />
      </g>
      <g transform={`translate(${faceShiftX}, 0)`}>
        <KepooCostumeFront costume={costume} handItem={handItem} lookDx={lookDx} lookDy={lookDy} />
      </g>
    </g>
  );
};

export const BedroomPropsV5: React.FC = () => (
  <g opacity={0.5}>
    <g transform="translate(195, 790)">
      <circle cx="0" cy="0" r="54" fill="#182447" />
      <circle cx="0" cy="0" r="44" fill="#22325e" />
      <line x1="0" y1="0" x2="0" y2="-24" stroke={KV5.cream} strokeWidth="5" strokeLinecap="round" />
      <line x1="0" y1="0" x2="18" y2="8" stroke={KV5.gold} strokeWidth="4" strokeLinecap="round" />
      <circle cx="0" cy="0" r="4.5" fill={KV5.gold} />
    </g>

    <g transform="translate(875, 1380)">
      <rect x="-78" y="-115" width="156" height="115" rx="16" fill="#1a274b" />
      <rect x="-62" y="-92" width="124" height="36" rx="8" fill="#233461" />
      <circle cx="0" cy="-74" r="5" fill={KV5.gold} />
      <path d="M-24 -170 H24 L18 -115 H-18 Z" fill={KV5.coralDark} />
      <ellipse cx="-16" cy="-198" rx="14" ry="30" transform="rotate(-24 -16 -198)" fill="#2d7a6e" />
      <ellipse cx="16" cy="-196" rx="14" ry="28" transform="rotate(22 16 -196)" fill="#389888" />
      <ellipse cx="0" cy="-214" rx="12" ry="34" fill="#46b8a4" />
    </g>
  </g>
);

export const SKIN_TONES_V5 = {
  light: { base: "#fbd4b4", shade: "#f0b990" },
  warmTan: { base: "#eab68c", shade: "#d4986a" },
  sawoMatang: { base: "#c98b5b", shade: "#ad7042" },
  deep: { base: "#8d5524", shade: "#6f4018" },
} as const;

export type HumanHairStyle = "short" | "parted" | "hijab" | "curly" | "bob" | "spiky" | "wavy" | "headband";
export type HumanOutfitStyle = "tee" | "labCoat" | "blazer" | "hoodie" | "sales" | "apron" | "sweater" | "shirt" | "sport";
export type HumanPose = "stand" | "point" | "think" | "shrug" | "panic" | "celebrate" | "walk" | "seated";
export type HumanHandPropKind =
  | "none"
  | "phone"
  | "money"
  | "coffee"
  | "magnifyingGlass"
  | "remote"
  | "clipboard"
  | "megaphone"
  | "bag";

export type CharacterPresetSpec = {
  skin: keyof typeof SKIN_TONES_V5;
  bodyWidth: number;
  hairStyle: HumanHairStyle;
  hairColor: string;
  outfitStyle: HumanOutfitStyle;
  outfitColor: string;
  outfitShade: string;
  bottomStyle: "pants" | "skirt";
  pantsColor: string;
  glasses: "none" | "round" | "square";
  facialHair: "none" | "mustache" | "beard";
  tiredBags?: boolean;
};

export const CHARACTER_PRESETS_V5 = {
  ilmuwan: {
    skin: "warmTan",
    bodyWidth: 0.98,
    hairStyle: "wavy",
    hairColor: "#334155",
    outfitStyle: "labCoat",
    outfitColor: "#f8fafc",
    outfitShade: "#cbd5e1",
    bottomStyle: "pants",
    pantsColor: "#334155",
    glasses: "round",
    facialHair: "none",
  },
  kantoran: {
    skin: "light",
    bodyWidth: 0.94,
    hairStyle: "bob",
    hairColor: "#1e293b",
    outfitStyle: "blazer",
    outfitColor: "#2563eb",
    outfitShade: "#1d4ed8",
    bottomStyle: "pants",
    pantsColor: "#1e293b",
    glasses: "none",
    facialHair: "none",
  },
  anakKos: {
    skin: "sawoMatang",
    bodyWidth: 0.98,
    hairStyle: "spiky",
    hairColor: "#0f172a",
    outfitStyle: "hoodie",
    outfitColor: "#fb923c",
    outfitShade: "#ea580c",
    bottomStyle: "pants",
    pantsColor: "#334155",
    glasses: "none",
    facialHair: "none",
    tiredBags: true,
  },
  sales: {
    skin: "warmTan",
    bodyWidth: 1.12,
    hairStyle: "parted",
    hairColor: "#1e293b",
    outfitStyle: "sales",
    outfitColor: "#0f766e",
    outfitShade: "#115e59",
    bottomStyle: "pants",
    pantsColor: "#1e293b",
    glasses: "none",
    facialHair: "mustache",
  },
  ibuWarung: {
    skin: "sawoMatang",
    bodyWidth: 1.06,
    hairStyle: "hijab",
    hairColor: "#1e293b",
    outfitStyle: "apron",
    outfitColor: "#f59e0b",
    outfitShade: "#d97706",
    bottomStyle: "skirt",
    pantsColor: "#7c2d12",
    glasses: "none",
    facialHair: "none",
  },
  mahasiswa: {
    skin: "light",
    bodyWidth: 0.94,
    hairStyle: "hijab",
    hairColor: "#1e293b",
    outfitStyle: "sweater",
    outfitColor: "#a855f7",
    outfitShade: "#7e22ce",
    bottomStyle: "skirt",
    pantsColor: "#312e81",
    glasses: "square",
    facialHair: "none",
  },
  bapak: {
    skin: "deep",
    bodyWidth: 1.08,
    hairStyle: "short",
    hairColor: "#1e293b",
    outfitStyle: "shirt",
    outfitColor: "#0ea5e9",
    outfitShade: "#0284c7",
    bottomStyle: "pants",
    pantsColor: "#78716c",
    glasses: "square",
    facialHair: "beard",
  },
  atlet: {
    skin: "sawoMatang",
    bodyWidth: 0.94,
    hairStyle: "headband",
    hairColor: "#0f172a",
    outfitStyle: "sport",
    outfitColor: "#22c55e",
    outfitShade: "#16a34a",
    bottomStyle: "pants",
    pantsColor: "#1e293b",
    glasses: "none",
    facialHair: "none",
  },
} satisfies Record<string, CharacterPresetSpec>;

export type CharacterPresetName = keyof typeof CHARACTER_PRESETS_V5;

const HumanHandProp: React.FC<{
  kind: HumanHandPropKind;
  remotePressed?: boolean;
  remoteTemp?: number;
  irWave: number;
}> = ({ kind, remotePressed = false, remoteTemp = 16, irWave }) => {
  if (kind === "none") return null;
  if (kind === "phone") {
    return (
      <g transform="translate(76, -66) rotate(12)">
        <rect x="-18" y="-32" width="36" height="64" rx="8" fill="#1e293b" />
        <rect x="-13" y="-25" width="26" height="50" rx="5" fill={KV5.cyanDeep} />
        <rect x="-8" y="-16" width="16" height="6" rx="3" fill={KV5.cream} opacity="0.8" />
        <circle cx="0" cy="8" r="6" fill={KV5.gold} opacity="0.85" />
      </g>
    );
  }
  if (kind === "coffee") {
    return (
      <g transform="translate(76, -54)">
        <path d="M-16 -18 H16 L12 18 H-12 Z" fill={KV5.cream} />
        <rect x="-18" y="-24" width="36" height="8" rx="4" fill={KV5.coral} />
        <path d="M-6 -32 Q-10 -44 -4 -52" stroke="rgba(255,255,255,0.45)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="M6 -30 Q2 -42 8 -50" stroke="rgba(255,255,255,0.45)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (kind === "money") {
    return (
      <g transform="translate(78, -58) rotate(-14)">
        <rect x="-24" y="-14" width="48" height="28" rx="5" fill={KV5.mint} />
        <circle cx="0" cy="0" r="8" fill="#166534" opacity="0.45" />
      </g>
    );
  }
  if (kind === "magnifyingGlass") {
    return (
      <g transform="translate(78, -72) rotate(18)">
        <line x1="0" y1="18" x2="0" y2="42" stroke={KV5.coralDark} strokeWidth="9" strokeLinecap="round" />
        <circle cx="0" cy="0" r="22" fill="rgba(56, 232, 255, 0.28)" stroke={KV5.cream} strokeWidth="6" />
      </g>
    );
  }
  if (kind === "clipboard") {
    return (
      <g transform="translate(78, -54) rotate(8)">
        <rect x="-20" y="-26" width="40" height="52" rx="6" fill="#b45309" />
        <rect x="-15" y="-19" width="30" height="40" rx="3" fill={KV5.white} />
        <rect x="-8" y="-29" width="16" height="8" rx="3" fill="#94a3b8" />
        <line x1="-10" y1="-8" x2="10" y2="-8" stroke={KV5.cyanDeep} strokeWidth="3" strokeLinecap="round" />
        <line x1="-10" y1="2" x2="8" y2="2" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
        <line x1="-10" y1="12" x2="5" y2="12" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  if (kind === "megaphone") {
    return (
      <g transform="translate(82, -54) rotate(-10)">
        <polygon points="-14,-8 22,-22 22,14 -14,2" fill={KV5.coral} />
        <rect x="-20" y="-7" width="10" height="10" rx="3" fill={KV5.deepNavy} />
        <rect x="-12" y="2" width="7" height="14" rx="3" fill={KV5.deepNavy} />
      </g>
    );
  }
  if (kind === "bag") {
    return (
      <g transform="translate(78, -22)">
        <path d="M-10 -22 C-10 -34 10 -34 10 -22" stroke={KV5.gold} strokeWidth="4" fill="none" />
        <rect x="-18" y="-22" width="36" height="40" rx="6" fill={KV5.coral} />
        <rect x="-18" y="-22" width="36" height="10" rx="4" fill={KV5.coralDark} />
      </g>
    );
  }
  // remote
  return (
    <g transform="translate(74, -64) rotate(10)">
      <rect x="-15" y="-28" width="30" height="56" rx="8" fill={KV5.cream} />
      <rect x="-10" y="-21" width="20" height="22" rx="4" fill={KV5.deepNavy} />
      <text x="0" y="-6" textAnchor="middle" fill={remoteTemp >= 24 ? KV5.mint : KV5.cyan} fontSize="11" fontWeight="900">{remoteTemp}°</text>
      <circle cx="0" cy="11" r={remotePressed ? 5 : 4} fill={remotePressed ? KV5.goldDeep : KV5.coral} />
      {remotePressed ? (
        <g>
          <path
            d={`M${-10 - irWave * 6} ${-36 - irWave * 10} Q0 ${-46 - irWave * 10} ${10 + irWave * 6} ${-36 - irWave * 10}`}
            stroke={KV5.cyan}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            opacity={1 - irWave}
          />
          <path d="M-8 -36 Q0 -44 8 -36" stroke={KV5.cyan} strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.9" />
        </g>
      ) : (
        <path d="M-8 -36 Q0 -44 8 -36" stroke={KV5.cyan} strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.5" />
      )}
    </g>
  );
};

/**
 * Tokoh Manusia Lineless v5.3: mendukung 8 preset Nusantara (`CHARACTER_PRESETS_V5`),
 * variasi warna kulit, proporsi tubuh, 8 gaya rambut, 9 pakaian/profesi, kacamata, kumis/jenggot, & 8 pose aktif.
 */
export const LinelessHumanV5: React.FC<{
  x: number;
  y: number;
  scale?: number;
  preset?: CharacterPresetName;
  mood?: "curious" | "shocked" | "happy" | "thinking" | "worried";
  speaking?: boolean;
  skin?: keyof typeof SKIN_TONES_V5;
  bodyWidth?: number;
  outfitStyle?: HumanOutfitStyle;
  outfitColor?: string;
  outfitShade?: string;
  bottomStyle?: "pants" | "skirt";
  pantsColor?: string;
  hairStyle?: HumanHairStyle;
  hairColor?: string;
  glasses?: "none" | "round" | "square";
  facialHair?: "none" | "mustache" | "beard";
  tiredBags?: boolean;
  pose?: HumanPose;
  handProp?: HumanHandPropKind;
  lookAt?: { dx: number; dy: number };
  rimColor?: string;
  flipX?: boolean;
  remotePressed?: boolean;
  remoteTemp?: number;
}> = ({
  x,
  y,
  scale = 1,
  preset,
  mood = "curious",
  speaking = false,
  skin,
  bodyWidth,
  outfitStyle,
  outfitColor,
  outfitShade,
  bottomStyle,
  pantsColor,
  hairStyle,
  hairColor,
  glasses,
  facialHair,
  tiredBags,
  pose = "stand",
  handProp,
  lookAt,
  rimColor,
  flipX = false,
  remotePressed,
  remoteTemp,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t } = useSec();

  const pSpec: CharacterPresetSpec | undefined = preset ? CHARACTER_PRESETS_V5[preset] : undefined;
  const rSkin = SKIN_TONES_V5[skin ?? pSpec?.skin ?? "light"];
  const rBodyW = bodyWidth ?? pSpec?.bodyWidth ?? 1;
  const rHair = hairStyle ?? pSpec?.hairStyle ?? "short";
  const rHairCol = hairColor ?? pSpec?.hairColor ?? "#1e293b";
  const rOutfitStyle = outfitStyle ?? pSpec?.outfitStyle ?? "tee";
  const rOutfitCol = outfitColor ?? pSpec?.outfitColor ?? KV5.gold;
  const rOutfitShade = outfitShade ?? pSpec?.outfitShade ?? KV5.goldDeep;
  const rBottom = bottomStyle ?? pSpec?.bottomStyle ?? "pants";
  const rPantsCol = pantsColor ?? pSpec?.pantsColor ?? "#3a4f7a";
  const rGlasses = glasses ?? pSpec?.glasses ?? "none";
  const rFacial = facialHair ?? pSpec?.facialHair ?? "none";
  const rTired = tiredBags ?? pSpec?.tiredBags ?? false;

  const walkBob = pose === "walk" ? Math.abs(Math.sin(t * 7)) * 7 : 0;
  const walkSwing = pose === "walk" ? Math.sin(t * 7) * 18 : 0;
  const breathe = Math.sin(t * 3.2) * 3 - walkBob;
  const isBlinking = (t + 1.4) % 3.4 > 3.28;
  const mouthRy = speaking ? 4 + Math.abs(Math.sin(t * 23)) * 5 : 0;
  const irWave = (t * 2.2) % 1;
  const resolvedProp: HumanHandPropKind =
    handProp ?? (remotePressed !== undefined || remoteTemp !== undefined ? "remote" : "none");

  const rawDx = lookAt ? Math.max(-3.5, Math.min(3.5, lookAt.dx)) : 0;
  const lookDx = flipX ? -rawDx : rawDx;
  const lookDy = lookAt ? Math.max(-2.5, Math.min(2.5, lookAt.dy)) : 0;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <defs>
        <clipPath id={`humanClip-${uid}`}>
          <path d="M-44 -10 C-44 -34 44 -34 44 -10 L38 96 C38 106 -38 106 -38 96 Z" />
        </clipPath>
      </defs>

      <ellipse cx="0" cy={pose === "seated" ? 132 : 220} rx={64 * rBodyW} ry="14" fill="rgba(5, 10, 24, 0.35)" />

      {/* Bagian Bawah: Celana / Rok / Seated / Walk */}
      {pose === "seated" ? (
        <g>
          <rect x="-40" y="88" width="84" height="32" rx="14" fill={rPantsCol} />
          <rect x="18" y="96" width="26" height="86" rx="13" fill={rPantsCol} />
          <ellipse cx="32" cy="184" rx="20" ry="10" fill="#1b2640" />
        </g>
      ) : rBottom === "skirt" ? (
        <g>
          <path d="M-36 86 H36 L52 198 H-52 Z" fill={rPantsCol} />
          <ellipse cx="-20" cy="208" rx="18" ry="10" fill="#1b2640" />
          <ellipse cx="20" cy="208" rx="18" ry="10" fill="#141c30" />
        </g>
      ) : (
        <g>
          <g transform={`rotate(${walkSwing} -20 92)`}>
            <rect x="-34" y="88" width="28" height="118" rx="14" fill={rPantsCol} />
            <ellipse cx="-20" cy="208" rx="20" ry="10" fill="#1b2640" />
          </g>
          <g transform={`rotate(${-walkSwing} 20 92)`}>
            <rect x="6" y="88" width="28" height="118" rx="14" fill={rPantsCol} opacity="0.88" />
            <ellipse cx="20" cy="208" rx="20" ry="10" fill="#141c30" />
          </g>
        </g>
      )}

      {/* Bodi Atas sesuai bodyWidth & outfitStyle */}
      <g transform={`scale(${rBodyW}, 1)`}>
        <g clipPath={`url(#humanClip-${uid})`}>
          <rect x="-48" y="-38" width="96" height="148" fill={rOutfitCol} />
          <path d="M18 -34 C38 -10 34 64 12 108 L48 108 L48 -34 Z" fill={rOutfitShade} opacity="0.88" />
          <ellipse cx="0" cy="-26" rx="20" ry="10" fill={KV5.cream} opacity="0.9" />

          {rOutfitStyle === "labCoat" && (
            <g>
              <rect x="-12" y="-26" width="24" height="136" fill={KV5.cyanDeep} opacity="0.85" />
              <polygon points="-14,-30 0,-6 -18,22" fill="#e2e8f0" />
              <polygon points="14,-30 0,-6 18,22" fill="#e2e8f0" />
              <rect x="14" y="28" width="20" height="14" rx="3" fill={KV5.gold} />
            </g>
          )}
          {(rOutfitStyle === "blazer" || rOutfitStyle === "sales") && (
            <g>
              <polygon points="-16,-34 16,-34 0,26" fill={KV5.white} />
              {rOutfitStyle === "sales" ? (
                <g transform="translate(0, -14)">
                  <polygon points="-12,-6 0,0 -12,6" fill={KV5.coral} />
                  <polygon points="12,-6 0,0 12,6" fill={KV5.coralDark} />
                </g>
              ) : (
                <polygon points="-4,-24 4,-24 6,28 0,38 -6,28" fill={KV5.coral} />
              )}
            </g>
          )}
          {rOutfitStyle === "hoodie" && (
            <g>
              <ellipse cx="0" cy="-20" rx="28" ry="14" fill={rOutfitShade} />
              <line x1="-10" y1="-12" x2="-12" y2="18" stroke={KV5.cream} strokeWidth="4" strokeLinecap="round" />
              <line x1="10" y1="-12" x2="12" y2="18" stroke={KV5.cream} strokeWidth="4" strokeLinecap="round" />
              <rect x="-26" y="46" width="52" height="34" rx="10" fill={rOutfitShade} />
            </g>
          )}
          {rOutfitStyle === "apron" && (
            <g>
              <rect x="-26" y="4" width="52" height="102" rx="10" fill={KV5.cream} />
              <rect x="-18" y="-26" width="8" height="36" fill={KV5.creamShade} />
              <rect x="10" y="-26" width="8" height="36" fill={KV5.creamShade} />
            </g>
          )}
          {rOutfitStyle === "shirt" && (
            <g>
              <line x1="0" y1="-18" x2="0" y2="104" stroke={rOutfitShade} strokeWidth="4" />
              <circle cx="0" cy="8" r="3" fill={KV5.cream} />
              <circle cx="0" cy="34" r="3" fill={KV5.cream} />
              <circle cx="0" cy="60" r="3" fill={KV5.cream} />
            </g>
          )}
          {rOutfitStyle === "sport" && (
            <g>
              <rect x="-46" y="20" width="92" height="14" fill={KV5.gold} opacity="0.9" />
            </g>
          )}
        </g>
      </g>

      {/* Lengan kiri */}
      {pose === "panic" || pose === "celebrate" ? (
        <g>
          <path
            d={pose === "panic" ? "M-38 -8 C-66 -28 -58 -68 -36 -82" : "M-38 -8 C-66 -32 -70 -72 -58 -98"}
            stroke={rOutfitCol}
            strokeWidth="21"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={pose === "panic" ? -34 : -58} cy={pose === "panic" ? -84 : -100} r="11" fill={rSkin.base} />
        </g>
      ) : pose === "shrug" ? (
        <g>
          <path d="M-38 -8 C-62 -2 -74 -18 -72 -36" stroke={rOutfitCol} strokeWidth="21" strokeLinecap="round" fill="none" />
          <circle cx="-72" cy="-38" r="11" fill={rSkin.base} />
        </g>
      ) : (
        <g>
          <path
            d={`M${-38 * rBodyW} -8 C${-56 * rBodyW} 26 ${-54 * rBodyW - walkSwing * 0.4} 68 ${-40 * rBodyW - walkSwing * 0.6} 84`}
            stroke={rOutfitCol}
            strokeWidth="21"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={-40 * rBodyW - walkSwing * 0.6} cy="86" r="11" fill={rSkin.base} />
        </g>
      )}

      {/* Lengan kanan + properti tangan */}
      {pose === "panic" || pose === "celebrate" ? (
        <g>
          <path
            d={pose === "panic" ? "M38 -8 C66 -28 58 -68 36 -82" : "M38 -8 C66 -32 70 -72 58 -98"}
            stroke={rOutfitShade}
            strokeWidth="21"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={pose === "panic" ? 34 : 58} cy={pose === "panic" ? -84 : -100} r="11" fill={rSkin.shade} />
        </g>
      ) : pose === "think" && resolvedProp === "none" ? (
        <g>
          <path d="M36 -8 C58 14 48 -24 22 -44" stroke={rOutfitShade} strokeWidth="21" strokeLinecap="round" fill="none" />
          <circle cx="20" cy="-46" r="11" fill={rSkin.shade} />
        </g>
      ) : pose === "point" && resolvedProp === "none" ? (
        <g>
          <path d="M36 -8 C68 -16 86 -26 98 -32" stroke={rOutfitShade} strokeWidth="21" strokeLinecap="round" fill="none" />
          <circle cx="100" cy="-32" r="11" fill={rSkin.shade} />
        </g>
      ) : (
        <g>
          <path d={`M${36 * rBodyW} -8 C${62 * rBodyW} 12 70 -10 74 -34`} stroke={rOutfitShade} strokeWidth="21" strokeLinecap="round" fill="none" />
          <circle cx="74" cy="-36" r="11" fill={rSkin.shade} />
          <HumanHandProp kind={resolvedProp} remotePressed={remotePressed} remoteTemp={remoteTemp} irWave={irWave} />
        </g>
      )}

      {/* Leher & Kepala */}
      <rect x="-11" y="-42" width="22" height="24" rx="8" fill={rSkin.shade} />
      {rHair === "hijab" && (
        <path d="M-46 -78 C-50 -132 50 -132 46 -78 L52 -24 C32 -12 -32 -12 -52 -24 Z" fill={rOutfitShade} />
      )}
      {rHair === "bob" && (
        <path d="M-46 -74 C-48 -132 48 -132 46 -74 L48 -42 C32 -36 -32 -36 -48 -42 Z" fill={rHairCol} />
      )}

      <circle cx="0" cy="-76" r="40" fill={rSkin.base} />
      <path d="M0 -116 A40 40 0 0 1 0 -36 A34 40 0 0 0 0 -116 Z" fill={rSkin.shade} />
      {rimColor && (
        <path d="M-28 -105 A40 40 0 0 1 30 -102 A36 34 0 0 0 -28 -105 Z" fill={rimColor} opacity="0.52" />
      )}

      {/* Gaya Rambut (8 varian) */}
      {rHair === "short" && (
        <g>
          <path d="M-42 -80 C-44 -126 38 -134 42 -82 C26 -98 -18 -96 -42 -80 Z" fill={rHairCol} />
          <path d="M-24 -110 Q0 -118 22 -106" stroke="rgba(255,255,255,0.16)" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      )}
      {rHair === "parted" && (
        <path d="M-44 -76 C-46 -130 46 -130 44 -76 C28 -102 6 -104 -8 -90 C-18 -100 -34 -94 -44 -76 Z" fill={rHairCol} />
      )}
      {rHair === "bob" && (
        <path d="M-44 -82 C-42 -126 42 -126 44 -82 C20 -98 -20 -98 -44 -82 Z" fill={rHairCol} />
      )}
      {rHair === "spiky" && (
        <path
          d="M-42 -84 L-36 -118 L-16 -106 L0 -132 L16 -106 L36 -118 L42 -84 C20 -96 -20 -96 -42 -84 Z"
          fill={rHairCol}
        />
      )}
      {rHair === "wavy" && (
        <path
          d="M-43 -80 C-46 -130 46 -130 43 -80 C28 -104 12 -86 0 -98 C-14 -88 -28 -104 -43 -80 Z"
          fill={rHairCol}
        />
      )}
      {rHair === "headband" && (
        <g>
          <path d="M-42 -82 C-44 -126 38 -134 42 -82 C26 -98 -18 -96 -42 -82 Z" fill={rHairCol} />
          <rect x="-41" y="-98" width="82" height="10" rx="5" fill={KV5.coral} />
        </g>
      )}
      {rHair === "curly" && (
        <g fill={rHairCol}>
          <circle cx="-28" cy="-102" r="18" />
          <circle cx="0" cy="-114" r="20" />
          <circle cx="28" cy="-102" r="18" />
          <circle cx="-38" cy="-84" r="13" />
          <circle cx="38" cy="-84" r="13" />
        </g>
      )}

      {renderBrows(mood, -87, 15, 3.2)}

      {rTired && (
        <g opacity="0.45">
          <path d="M-21 -65 Q-14 -61 -7 -65" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M7 -65 Q14 -61 21 -65" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </g>
      )}

      {isBlinking ? (
        <g>
          <line x1="-22" y1="-74" x2="-8" y2="-74" stroke={KV5.deepNavy} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="8" y1="-74" x2="22" y2="-74" stroke={KV5.deepNavy} strokeWidth="4.5" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx={-14 + lookDx} cy={-74 + lookDy} r="5.5" fill={KV5.deepNavy} />
          <circle cx={14 + lookDx} cy={-74 + lookDy} r="5.5" fill={KV5.deepNavy} />
          <circle cx={-16 + lookDx} cy={-76 + lookDy} r="2" fill={KV5.white} />
          <circle cx={12 + lookDx} cy={-76 + lookDy} r="2" fill={KV5.white} />
        </g>
      )}

      {/* Kacamata opsional */}
      {rGlasses === "round" && (
        <g stroke={KV5.deepNavy} strokeWidth="2.8" fill="none">
          <circle cx="-14" cy="-74" r="11" />
          <circle cx="14" cy="-74" r="11" />
          <line x1="-3" y1="-74" x2="3" y2="-74" />
        </g>
      )}
      {rGlasses === "square" && (
        <g stroke={KV5.deepNavy} strokeWidth="2.8" fill="none">
          <rect x="-25" y="-83" width="21" height="17" rx="4" />
          <rect x="4" y="-83" width="21" height="17" rx="4" />
          <line x1="-4" y1="-75" x2="4" y2="-75" />
        </g>
      )}

      {/* Kumis / Jenggot */}
      {rFacial === "beard" && (
        <path d="M-28 -58 C-26 -32 26 -32 28 -58 C18 -46 -18 -46 -28 -58 Z" fill={rHairCol} opacity="0.88" />
      )}
      {rFacial === "mustache" && (
        <path d="M-16 -59 Q-8 -65 0 -61 Q8 -65 16 -59 Q8 -56 0 -58 Q-8 -56 -16 -59 Z" fill={rHairCol} />
      )}

      {speaking ? (
        <ellipse cx="0" cy="-54" rx="7" ry={mouthRy} fill={KV5.deepNavy} />
      ) : mood === "shocked" ? (
        <ellipse cx="0" cy="-54" rx="6.5" ry="8" fill={KV5.deepNavy} />
      ) : mood === "happy" ? (
        <path d="M-12 -56 Q0 -44 12 -56" stroke={KV5.deepNavy} strokeWidth="4.5" strokeLinecap="round" fill="none" />
      ) : mood === "worried" ? (
        <path d="M-9 -52 Q0 -57 9 -52" stroke={KV5.deepNavy} strokeWidth="4" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M-9 -56 Q0 -50 9 -56" stroke={KV5.deepNavy} strokeWidth="4" strokeLinecap="round" fill="none" />
      )}
    </g>
  );
};

export const LinelessAcWall25D: React.FC<{
  x: number;
  y: number;
  scale?: number;
  temp?: number;
  flashAt?: number;
  ledColor?: string;
}> = ({ x, y, scale = 1, temp = 16, flashAt, ledColor = KV5.cyan }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t } = useSec();
  const wave = (t * 85) % 52;
  const switched = flashAt === undefined || t >= flashAt;
  const shownTemp = switched ? temp : 25;
  const pulseAge = flashAt !== undefined ? t - flashAt : -1;
  const flashRing = pulseAge >= 0 && pulseAge < 0.6 ? 1 - pulseAge / 0.6 : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={`acShell-${uid}`} x1="0" y1="-55" x2="0" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="72%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
      </defs>
      <rect x="-200" y="-36" width="420" height="130" rx="28" fill="rgba(5, 10, 24, 0.35)" />
      <rect x="-210" y="-50" width="420" height="124" rx="24" fill={`url(#acShell-${uid})`} />
      <rect x="-188" y="34" width="376" height="14" rx="7" fill="#94a3b8" />

      <circle cx="145" cy="-6" r={46 + flashRing * 34} fill={ledColor} opacity={0.14 + flashRing * 0.28} />
      <rect x="102" y="-28" width="86" height="44" rx="12" fill={KV5.deepNavy} />
      <text x="145" y="2" textAnchor="middle" fill={switched ? ledColor : KV5.mint} fontSize="25" fontWeight="900">
        {shownTemp}°C
      </text>

      {[-115, -40, 35, 110].map((ox, i) => (
        <path
          key={ox}
          d={`M${ox} ${82 + ((wave + i * 13) % 44)} Q${ox + (i % 2 === 0 ? -16 : 16)} ${132 + ((wave + i * 13) % 44)} ${ox} ${182 + ((wave + i * 13) % 44)}`}
          stroke={ledColor}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
          opacity={0.72 - (((wave + i * 13) % 44) / 52) * 0.52}
        />
      ))}
    </g>
  );
};

export const XrayCompressorCutaway: React.FC<{
  x: number;
  y: number;
  scale?: number;
  overheatAt?: number;
}> = ({ x, y, scale = 1, overheatAt = 0 }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { frame, fps, t } = useSec();
  const heatRamp = interpolate(t, [overheatAt - 0.3, overheatAt + 0.5], [0.35, 1], clamp);
  const fanRot = (t * (540 + 260 * heatRamp)) % 360;
  const heatPulse = (0.65 + 0.35 * Math.sin(t * 5)) * heatRamp;
  const badgeActive = t >= overheatAt;
  const badgeSpring = badgeActive
    ? spring({ frame: Math.max(0, frame - Math.round(overheatAt * fps)), fps, config: { damping: 12, stiffness: 220 } })
    : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={`xrayGlass-${uid}`} x1="-260" y1="-200" x2="260" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(56, 232, 255, 0.16)" />
          <stop offset="100%" stopColor="rgba(28, 37, 65, 0.72)" />
        </linearGradient>
        <linearGradient id={`coilGlow-${uid}`} x1="0" y1="-130" x2="0" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={KV5.gold} />
          <stop offset="100%" stopColor={KV5.coral} />
        </linearGradient>
      </defs>

      <ellipse cx="0" cy="0" rx="340" ry="260" fill={KV5.cyan} opacity="0.07" />
      <ellipse cx="110" cy="0" rx="190" ry="180" fill={KV5.coral} opacity={0.16 * heatPulse} />

      <rect x="-290" y="-195" width="580" height="390" rx="42" fill={`url(#xrayGlass-${uid})`} />
      <rect x="-290" y="-195" width="580" height="390" rx="42" fill="none" stroke="rgba(56, 232, 255, 0.35)" strokeWidth="4" />

      <circle cx="-125" cy="0" r="126" fill="rgba(11, 19, 43, 0.75)" />
      <circle cx="-125" cy="0" r="112" fill="none" stroke="rgba(56, 232, 255, 0.25)" strokeWidth="6" strokeDasharray="32 18" />
      <g transform={`translate(-125, 0) rotate(${fanRot})`}>
        {[0, 90, 180, 270].map((deg) => (
          <path
            key={deg}
            d="M0 0 C28 -22 78 -22 96 6 C78 34 28 28 0 0 Z"
            fill={KV5.cyan}
            opacity="0.88"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="24" fill={KV5.cream} />
      </g>

      <g transform="translate(135, 0)">
        <rect x="-95" y="-135" width="190" height="270" rx="24" fill="rgba(11, 19, 43, 0.55)" />
        {[-95, -48, 0, 48, 95].map((py, idx) => (
          <g key={py}>
            <rect x="-72" y={py - 12} width="144" height="24" rx="12" fill={`url(#coilGlow-${uid})`} opacity={0.55 + 0.45 * heatPulse} />
            <circle
              cx={-60 + ((t * (110 + 55 * heatRamp) + idx * 37) % 120)}
              cy={py}
              r="7"
              fill={KV5.cream}
              opacity="0.9"
            />
          </g>
        ))}
      </g>

      <path d="M-125 -148 H135" stroke="rgba(56, 232, 255, 0.35)" strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d="M-125 148 H135" stroke="rgba(255, 107, 74, 0.35)" strokeWidth="14" strokeLinecap="round" fill="none" />
      {[0, 0.33, 0.66].map((off) => {
        const pTop = (t * 0.9 + off) % 1;
        const pBot = (t * 0.9 + off + 0.5) % 1;
        return (
          <g key={off}>
            <circle cx={135 - pTop * 260} cy="-148" r="8" fill={KV5.cyan} />
            <circle cx={-125 + pBot * 260} cy="148" r="8" fill={KV5.coral} />
          </g>
        );
      })}

      {badgeActive && (
        <g transform={`translate(225, -145) scale(${interpolate(badgeSpring, [0, 1], [0.4, 1], clamp)})`} opacity={badgeSpring}>
          <circle cx="0" cy="0" r="46" fill={KV5.deepNavy} />
          <circle cx="0" cy="0" r="36" fill="none" stroke={KV5.coral} strokeWidth="9" />
          <text x="0" y="6" textAnchor="middle" fill={KV5.white} fontSize="20" fontWeight="900">100%</text>
        </g>
      )}
    </g>
  );
};

/**
 * Matahari berlapis ala Kurzgesagt: inti bercahaya, kromosfer, dan 12 lidah korona berputar halus.
 */
export const RadiantSunV5: React.FC<{
  x: number;
  y: number;
  scale?: number;
  intensity?: number;
}> = ({ x, y, scale = 1, intensity = 1 }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t } = useSec();
  const rot = (t * 14) % 360;
  const pulse = 1 + Math.sin(t * 2.8) * 0.04;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * pulse})`}>
      <defs>
        <radialGradient id={`sunCore-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff9d6" />
          <stop offset="58%" stopColor={KV5.gold} />
          <stop offset="100%" stopColor={KV5.coralLight} />
        </radialGradient>
      </defs>
      <circle cx="0" cy="0" r={155 * (0.85 + 0.15 * intensity)} fill={KV5.gold} opacity={0.14 * intensity} />
      <g transform={`rotate(${rot})`}>
        {Array.from({ length: 12 }, (_, i) => {
          const ang = i * 30;
          const len = i % 2 === 0 ? 116 : 102;
          return (
            <ellipse
              key={i}
              cx="0"
              cy={-len}
              rx="14"
              ry="24"
              fill={i % 2 === 0 ? KV5.gold : KV5.coralLight}
              opacity={0.78}
              transform={`rotate(${ang})`}
            />
          );
        })}
      </g>
      <circle cx="0" cy="0" r="88" fill={KV5.coralLight} opacity={0.45} />
      <circle cx="0" cy="0" r="76" fill={`url(#sunCore-${uid})`} />
      <ellipse cx="-24" cy="-28" rx="22" ry="12" transform="rotate(-25 -24 -28)" fill="rgba(255,255,255,0.45)" />
    </g>
  );
};

/**
 * Penampang otak lineless dengan lekukan gyri & 5 percikan sinapsis listrik animatif.
 */
export const SynapseBrainV5: React.FC<{
  x: number;
  y: number;
  scale?: number;
  activity?: number;
}> = ({ x, y, scale = 1, activity = 0.8 }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t } = useSec();
  const nodes = [
    { cx: -52, cy: -22 },
    { cx: -12, cy: -42 },
    { cx: 38, cy: -26 },
    { cx: 54, cy: 14 },
    { cx: -14, cy: 16 },
  ];

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={`brainBody-${uid}`} x1="-90" y1="-70" x2="90" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff9a85" />
          <stop offset="60%" stopColor={KV5.coral} />
          <stop offset="100%" stopColor={KV5.coralDark} />
        </linearGradient>
      </defs>
      <ellipse cx="0" cy="0" rx="145" ry="118" fill={KV5.cyan} opacity={0.14 * activity} />
      <path
        d="M-96 8 C-104 -44 -58 -76 -8 -74 C38 -84 96 -52 102 2 C108 48 64 68 22 58 C2 64 -26 62 -46 52 C-78 58 -94 34 -96 8 Z"
        fill={`url(#brainBody-${uid})`}
      />
      {/* Batang otak */}
      <path d="M-12 52 C-14 78 -4 94 12 94 C24 94 26 76 22 54 Z" fill={KV5.coralDark} />
      {/* Lekukan gyri melengkung lineless */}
      <g stroke={KV5.coralDark} strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.55">
        <path d="M-64 -24 Q-36 -46 -12 -24" />
        <path d="M-18 -48 Q16 -62 46 -34" />
        <path d="M-58 18 Q-24 40 16 18" />
        <path d="M24 -4 Q58 -16 74 16" />
      </g>
      {/* Jalur & kilatan sinapsis listrik */}
      {activity > 0.05 && (
        <g>
          <path
            d="M-52 -22 L-12 -42 L38 -26 L54 14 L-14 16 Z"
            stroke={KV5.cyan}
            strokeWidth="3.5"
            strokeDasharray="10 8"
            fill="none"
            opacity={0.45 * activity}
          />
          {nodes.map((n, i) => {
            const glow = Math.max(0, Math.sin(t * 7 + i * 1.4));
            return (
              <g key={i}>
                <circle cx={n.cx} cy={n.cy} r={14 * glow * activity} fill={KV5.cyan} opacity={0.35} />
                <circle cx={n.cx} cy={n.cy} r={5.5} fill={glow > 0.45 ? KV5.white : KV5.gold} opacity={0.5 + 0.5 * activity} />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/**
 * Visual Easter Egg (micro-comedy): Kucing oranye lineless — tidur mendengkur (`zZz`) atau bangun keren pakai kacamata hitam!
 */
export const SleepyCatGagV5: React.FC<{
  x: number;
  y: number;
  scale?: number;
  awake?: boolean;
}> = ({ x, y, scale = 1, awake = false }) => {
  const { t } = useSec();
  const zFloat = (t * 24) % 36;
  const tailWag = Math.sin(t * (awake ? 5.5 : 2.2)) * 10;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="36" rx="46" ry="9" fill="rgba(5, 10, 24, 0.35)" />
      {/* Ekor */}
      <path
        d={`M32 22 Q${56 + tailWag} 10 ${52 + tailWag * 0.6} -12`}
        stroke="#f59e0b"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      {/* Badan */}
      <ellipse cx="0" cy="12" rx="38" ry="26" fill="#fb923c" />
      <ellipse cx="0" cy="18" rx="22" ry="16" fill={KV5.cream} />

      {/* Kepala */}
      <g transform={`translate(${awake ? -8 : -16}, ${awake ? -24 : -4})`}>
        <polygon points="-24,-10 -18,-36 -2,-16" fill="#f97316" />
        <polygon points="24,-10 18,-36 2,-16" fill="#f97316" />
        <circle cx="0" cy="0" r="24" fill="#fb923c" />
        <ellipse cx="0" cy="7" rx="14" ry="10" fill={KV5.cream} />
        {awake ? (
          <g>
            {/* Kacamata hitam mini */}
            <rect x="-20" y="-8" width="17" height="11" rx="3" fill={KV5.deepNavy} />
            <rect x="3" y="-8" width="17" height="11" rx="3" fill={KV5.deepNavy} />
            <line x1="-3" y1="-4" x2="3" y2="-4" stroke={KV5.deepNavy} strokeWidth="3" />
            <line x1="-16" y1="-5" x2="-9" y2="-5" stroke="rgba(255,255,255,0.55)" strokeWidth="2" strokeLinecap="round" />
            <line x1="7" y1="-5" x2="14" y2="-5" stroke="rgba(255,255,255,0.55)" strokeWidth="2" strokeLinecap="round" />
            <path d="M-5 8 Q0 12 5 8" stroke={KV5.deepNavy} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        ) : (
          <g>
            <path d="M-13 -2 Q-9 2 -5 -2" stroke={KV5.deepNavy} strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M5 -2 Q9 2 13 -2" stroke={KV5.deepNavy} strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <text x="26" y={-14 - zFloat * 0.6} fill={KV5.gold} fontSize="15" fontWeight="900" opacity={1 - zFloat / 36}>
              zZz
            </text>
          </g>
        )}
      </g>
    </g>
  );
};

/**
 * Kerumunan siluet tokoh lineless di latar tengah agar adegan sosial/kota/pasar terasa hidup.
 */
export const CrowdSilhouettesV5: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  count?: number;
  color?: string;
  opacity?: number;
}> = ({ x = 540, y = 1230, scale = 1, count = 5, color = "#0b132b", opacity = 0.28 }) => {
  const { t } = useSec();
  const slots = [
    { dx: -260, h: 1.0, r: 22 },
    { dx: -135, h: 0.92, r: 20 },
    { dx: 0, h: 1.05, r: 23 },
    { dx: 135, h: 0.95, r: 21 },
    { dx: 260, h: 1.02, r: 22 },
  ].slice(0, Math.max(1, Math.min(5, count)));

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} opacity={opacity}>
      {slots.map((s, idx) => {
        const bob = Math.sin(t * 2.4 + idx * 1.3) * 3;
        return (
          <g key={idx} transform={`translate(${s.dx}, ${bob}) scale(${s.h})`}>
            <circle cx="0" cy="-70" r={s.r} fill={color} />
            <path d="M-26 -38 C-26 -54 26 -54 26 -38 L22 72 H-22 Z" fill={color} />
          </g>
        );
      })}
    </g>
  );
};
